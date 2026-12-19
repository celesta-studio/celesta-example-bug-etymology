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
 * 将来ゆっくり魔理沙・霊夢に差し替える場合：
 *   1. `voices/yukkuri/` に `<id>.wav` と `<id>.txt`（または `manifest.json`）を配置、または
 *   2. 環境変数 `CELESTA_VOICE_DIR` にフォルダパスを指定。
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
      speaker: 'marisa',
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
          // 魔理沙役（仮）：ずんだもん（ノーマル）
          marisa: {
            baseUrl,
            styleId: 3,
            query: { speedScale: 1.28, pitchScale: -0.02, intonationScale: 1.06 },
          },
          // 霊夢役（仮）：四国めたん（ノーマル）
          reimu: {
            baseUrl,
            styleId: 2,
            query: { speedScale: 1.25, pitchScale: 0.0, intonationScale: 1.06 },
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
    gap: 0.24,
    sceneLeadIn: 0.35,
  });

  // S3 見せ場（"actual" 停止・無音ブレイク）の正確なフレームを算出
  const s3_01 = plan.range('s3_01');
  const s3_02 = plan.range('s3_02');
  const s3_04 = plan.range('s3_04');

  const actualUnderlineStart = s3_01.from + Math.round(FPS * 0.4);
  // 「バグが見つかった、本物の事例の第1号」の「本物の」あたり〜言い終わりでピタッと止める
  const actualStopFrame = s3_02.from + Math.round(s3_02.durationInFrames * 0.58);
  // 霊夢「……『本物の』？」を無音で際立たせ、魔理沙「そう。わざわざ〜」の直後に戻す
  const actualResumeFrame = s3_04.from + Math.round(FPS * 0.6);

  const bgmVolume = duckingVolume(
    plan,
    { volume: 0.68, to: 0.34, attack: 0.12, release: 0.35 },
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
