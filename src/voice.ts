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
import { prepareNarration } from '@celesta-plugin/voicevox';
import type { NarrationLine } from '@celesta-plugin/voicevox';

import { SCRIPT } from './script.ts';
import type { SceneId } from './script.ts';
import { FPS } from './theme.ts';

export interface VoiceCues {
  /** S3 で英文への下線アニメーションを開始するフレーム */
  actualUnderlineStart: number;
  /** S3 で "actual" に到達して停止し、BGM をカットするフレーム */
  actualStopFrame: number;
  /** S3 の無音ブレイク後に BGM を再開するフレーム */
  actualResumeFrame: number;
}

export interface VoiceBundle {
  plan: DialoguePlan<DialogueLine>;
  bgmVolume: Volume;
  cues: VoiceCues;
}

let cachedBundle: VoiceBundle | null = null;

/**
 * 音声合成（または将来のゆっくり音声フォルダ読み込み）を実行し、
 * 全セリフのフレーム配置・音量均一化・BGMダッキングを確定する。
 *
 * 解説：四国めたん（styleId: 2, speedScale: 1.26）
 * 聞き手：ずんだもん（styleId: 3, speedScale: 1.22）
 */
export async function prepareVoices(): Promise<VoiceBundle> {
  const voiceDir = process.env.CELESTA_VOICE_DIR
    ?? (existsSync(join(import.meta.dirname, '..', 'voices', 'yukkuri'))
      ? join(import.meta.dirname, '..', 'voices', 'yukkuri')
      : null);

  let rawLines: DialogueLine[];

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
      rawLines = await prepareNarration(narrationInput, {
        speakers: {
          // 解説役：四国めたん（ノーマル）
          metan: {
            baseUrl,
            styleId: 2,
            query: { speedScale: 1.26, pitchScale: 0.0, intonationScale: 1.08 },
          },
          // 聞き手役：ずんだもん（ノーマル、1.1〜1.25 の気持ちよいテンポ）
          zunda: {
            baseUrl,
            styleId: 3,
            query: { speedScale: 1.22, pitchScale: 0.01, intonationScale: 1.12 },
          },
        },
        cacheDir: './.celesta/voices',
      });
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

  // S3 見せ場（"actual" 停止・無音ブレイク）の正確なフレームを算出
  const s3_01 = plan.range('s3_01');
  const s3_02 = plan.range('s3_02');
  const s3_04 = plan.range('s3_04');

  const actualUnderlineStart = s3_01.from + Math.round(FPS * 0.25);
  const actualStopFrame = s3_02.from + Math.round(s3_02.durationInFrames * 0.56);
  const actualResumeFrame = s3_04.from + Math.round(FPS * 0.45);

  const bgmVolume = duckingVolume(
    plan,
    { volume: 0.68, to: 0.34, attack: 0.1, release: 0.28 },
    { levels: matched.report },
  );

  cachedBundle = {
    plan,
    bgmVolume,
    cues: {
      actualUnderlineStart,
      actualStopFrame,
      actualResumeFrame,
    },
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
