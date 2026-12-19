import { existsSync } from 'node:fs';
import { join } from 'node:path';
import {
  duckingVolume,
  importVoiceFolder,
  matchVoiceLevels,
  planDialogue,
} from '@celesta.studio/character';
import type { DialogueLine, DialoguePlan } from '@celesta.studio/character';
import type { Volume } from '@celesta.studio/react';
import { prepareNarration, timingFromVoicevox } from '@celesta-plugin/voicevox';
import type { NarratedLine, NarrationLine } from '@celesta-plugin/voicevox';

import { SCRIPT } from './script.ts';
import type { SceneId } from './script.ts';
import { FPS } from './theme.ts';

export interface VoiceCues {
  /** S3 で英文への下線アニメーションを開始するフレーム */
  actualUnderlineStart: number;
  /** S3 で "actual" に到達して停止するフレーム */
  actualStopFrame: number;
  /** S3 の強調後に解説へ移るフレーム */
  actualResumeFrame: number;
}

export interface LineSpeechWindow {
  /** セリフ先頭からの実発話開始フレーム */
  startFrame: number;
  /** セリフ先頭からの実発話終了フレーム（末尾無音パディングを除く） */
  endFrame: number;
}

export interface VoiceBundle {
  plan: DialoguePlan<DialogueLine>;
  bgmVolume: Volume;
  /** 外部 BGM ファイルが見つかった場合の相対パス（例: "./assets/quiet-harbor-notebook-2.mp3"） */
  externalBgm: string | null;
  cues: VoiceCues;
  /** 各セリフ ID ごとの VOICEVOX 実発話区間（字幕同期用） */
  speechWindows: Map<string, LineSpeechWindow>;
}

const EXTERNAL_BGM_CANDIDATES = [
  'bgm.mp3',
  // 'bgm.wav',
  // 'bgm.m4a',
  // 'quiet-harbor-notebook-2.mp3',
  // 'warm-rain-corridor-2-2.mp3',
  // 'quiet-harbor-notebook-2-2.mp3',
  // 'morning-lane-drive-2.mp3',
  'blue-station-horizon.mp3',
  // 'silver-window-memory-2-2.mp3',
] as const;

function detectExternalBgm(): string | null {
  const dirs = [
    join(process.cwd(), 'assets'),
    join(import.meta.dirname, 'assets'),
    join(import.meta.dirname, '..', 'assets'),
  ];
  for (const dir of dirs) {
    for (const name of EXTERNAL_BGM_CANDIDATES) {
      if (existsSync(join(dir, name))) {
        console.error(`[bug-etymology] Using external BGM: ./assets/${name}`);
        return `./assets/${name}`;
      }
    }
  }
  console.error('[bug-etymology] No external BGM found in assets/; falling back to @celesta-plugin/score.');
  return null;
}

let cachedBundle: VoiceBundle | null = null;

/**
 * 音声合成（または将来のゆっくり音声フォルダ読み込み）を実行し、
 * 全セリフのフレーム配置・音量均一化・BGMダッキング・実発話区間を確定する。
 */
export async function prepareVoices(): Promise<VoiceBundle> {
  const voiceDir = process.env.CELESTA_VOICE_DIR
    ?? (existsSync(join(import.meta.dirname, '..', 'voices', 'yukkuri'))
      ? join(import.meta.dirname, '..', 'voices', 'yukkuri')
      : null);

  let rawLines: DialogueLine[];
  const speechWindows = new Map<string, LineSpeechWindow>();

  if (voiceDir) {
    rawLines = await importVoiceFolder({
      directory: voiceDir,
      speaker: 'metan',
      encoding: 'utf-8',
    });
  } else {
    const baseUrl = process.env.VOICEVOX_URL ?? 'http://127.0.0.1:50021';
    const narrationInput: NarrationLine[] = SCRIPT.map((line) => ({
      id: line.id,
      scene: line.scene,
      speaker: line.speaker,
      text: line.text,
      spokenText: line.spokenText,
      gap: line.gap,
    }));

    try {
      const narrated: NarratedLine[] = await prepareNarration(narrationInput, {
        speakers: {
          // 解説役：四国めたん（ノーマル）
          metan: {
            baseUrl,
            styleId: 2,
            query: { speedScale: 1.28, pitchScale: 0.0, intonationScale: 1.10 },
          },
          // 聞き手役：ずんだもん（ノーマル、キレのある高速テンポ）
          zunda: {
            baseUrl,
            styleId: 3,
            query: { speedScale: 1.34, pitchScale: 0.02, intonationScale: 1.15 },
          },
        },
        cacheDir: './.celesta/voices',
      });

      // VOICEVOX の AudioQuery から実発話区間を抽出し、長めセリフの字幕遅れを防ぐ
      for (const item of narrated) {
        if (item.id && item.narration?.query) {
          const timing = timingFromVoicevox(item.narration.query);
          speechWindows.set(item.id, {
            startFrame: Math.max(0, Math.floor(timing.speech.start * FPS)),
            endFrame: Math.max(1, Math.ceil(timing.speech.end * FPS)),
          });
        }
      }

      rawLines = narrated;
    } catch (error) {
      throw new Error(
        `VOICEVOX Engine (${baseUrl}) での音声合成に失敗しました。` +
        `VOICEVOX を起動してから再実行するか、CELESTA_VOICE_DIR で既存 WAV フォルダを指定してください。\n` +
        `詳細: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  const matched = await matchVoiceLevels(rawLines, {
    targetRmsDbfs: -19,
    peakCeilingDbfs: -1,
    maxBoostDb: 12,
    maxCutDb: 12,
  });

  const plan = await planDialogue(matched.lines, {
    fps: FPS,
    gap: 0.1,
    sceneLeadIn: 0.16,
  });

  const s3_01 = plan.range('s3_01');
  const s3_02 = plan.range('s3_02');
  const s3_04 = plan.range('s3_04');

  const actualUnderlineStart = s3_01.from + Math.round(FPS * 0.25);
  const actualStopFrame = s3_02.from + Math.round(s3_02.durationInFrames * 0.56);
  const actualResumeFrame = s3_04.from + Math.round(FPS * 0.45);

  const externalBgm = detectExternalBgm();

  // マスタリング済み外部 BGM は音圧が高いため控えめに、score 合成 BGM は標準音量でダッキング
  const bgmVolume = externalBgm
    ? duckingVolume(
      plan,
      { volume: 0.40, to: 0.22, attack: 0.14, release: 0.35 },
      { levels: matched.report },
    )
    : duckingVolume(
      plan,
      { volume: 1.0, to: 0.62, attack: 0.12, release: 0.32 },
      { levels: matched.report },
    );

  cachedBundle = {
    plan,
    bgmVolume,
    externalBgm,
    cues: {
      actualUnderlineStart,
      actualStopFrame,
      actualResumeFrame,
    },
    speechWindows,
  };

  return cachedBundle;
}

export function getVoiceBundle(): VoiceBundle {
  if (!cachedBundle) {
    throw new Error('prepareVoices() must be awaited inside prepare() before rendering.');
  }
  return cachedBundle;
}

export function sceneRange(plan: DialoguePlan<DialogueLine>, id: SceneId) {
  return plan.scene(id);
}
