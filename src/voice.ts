import { existsSync } from 'node:fs';
import { join } from 'node:path';
import {
  duckingVolume,
  importVoiceFolder,
  matchVoiceLevels,
  planDialogue,
} from '@celesta.studio/character';
import type { DialogueLine, DialoguePlan, SpeechTiming } from '@celesta.studio/character';
import { frameKeyframes, type AnimatedNumber } from '@celesta.studio/react';
import { prepareNarration, timingFromVoicevox } from '@celesta-plugin/voicevox';
import type { NarratedLine, NarrationLine } from '@celesta-plugin/voicevox';

import { SCRIPT, displayChunks } from './script.ts';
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

export interface VoiceBundle {
  plan: DialoguePlan<DialogueLine>;
  bgmVolume: AnimatedNumber;
  /** 外部 BGM ファイルが見つかった場合の相対パス */
  externalBgm: string | null;
  cues: VoiceCues;
  /** 各セリフ ID ごとのチャンク開始フレーム配列（VOICEVOX 実測ポーズ・モーラ同期済み） */
  chunkStarts: Map<string, number[]>;
}

const EXTERNAL_BGM_CANDIDATES = [
  'Aha!.mp3',
  'bgm.mp3',
  'bgm.wav',
  'bgm.m4a',
  'quiet-harbor-notebook-2.mp3',
  'warm-rain-corridor-2-2.mp3',
  'quiet-harbor-notebook-2-2.mp3',
  'morning-lane-drive-2.mp3',
  'blue-station-horizon.mp3',
  'silver-window-memory-2-2.mp3',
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

/** 漢字・数字・かなの読みモーラ数に近い重み */
function estimateMoraWeight(chunk: string): number {
  let w = 0;
  for (const ch of chunk) {
    if (/[「」『』、。！？…\s]/.test(ch)) continue;
    if (/[0-9０-９]/.test(ch)) w += 2.2;
    else if (/[\u4E00-\u9FFF]/.test(ch)) w += 2.0;
    else if (/[A-Za-z]/.test(ch)) w += 1.1;
    else if (/[ぁぃぅぇぉゃゅょァィゥェォャュョっッー]/.test(ch)) w += 0.65;
    else w += 1.0;
  }
  return Math.max(1.5, w);
}

/**
 * VOICEVOX の実測 `SpeechTiming`（ポーズとモーラ開始時刻）を使って、
 * チャンクごとの正確な開始フレーム（セリフ先頭からの相対フレーム）を算出する。
 *
 * 1) 句読点（。、！？）で終わるチャンク群を「ポーズ区切りグループ」にまとめる
 * 2) VOICEVOX の実測 `accentPhrases` のポーズ境界とグループ数が一致すれば、
 *    各グループの開始を実測の次アクセント句の `start` 時刻へピタッと合わせる
 * 3) グループ内の複数チャンクは、そのグループ内の実測 `moras` 配列をモーラ重み比で割り、
 *    実際の `moras[k].start` 時刻へスナップする
 */
function computeChunkStartsFromTiming(chunks: readonly string[], timing: SpeechTiming): number[] {
  if (chunks.length <= 1) return [0];

  // VOICEVOX のアクセント句をポーズでグループ分割する
  const phraseGroups: Array<{ start: number; moras: typeof timing.moras[number][] }> = [];
  let curMoras: typeof timing.moras[number][] = [];
  let curStart: number | null = null;

  for (const ap of timing.accentPhrases) {
    if (ap.moras.length > 0) {
      if (curStart === null) curStart = ap.moras[0].start;
      curMoras.push(...ap.moras);
    }
    if (ap.pause) {
      if (curStart !== null && curMoras.length > 0) {
        phraseGroups.push({ start: curStart, moras: curMoras });
      }
      curMoras = [];
      curStart = null;
    }
  }
  if (curStart !== null && curMoras.length > 0) {
    phraseGroups.push({ start: curStart, moras: curMoras });
  }

  // chunks も末尾の句読点（。、！？…）でグループ分けする
  const chunkGroups: number[][] = [];
  let curGroup: number[] = [];
  for (let i = 0; i < chunks.length; i++) {
    curGroup.push(i);
    if (/[。、！？…][」』]?$/.test(chunks[i]) && i < chunks.length - 1) {
      chunkGroups.push(curGroup);
      curGroup = [];
    }
  }
  if (curGroup.length > 0) chunkGroups.push(curGroup);

  const starts = new Array<number>(chunks.length).fill(0);

  if (phraseGroups.length === chunkGroups.length && phraseGroups.length > 0) {
    // ポーズ境界が完全一致！グループごとに実測モーラ時刻へスナップ
    for (let g = 0; g < chunkGroups.length; g++) {
      const idxs = chunkGroups[g];
      const pg = phraseGroups[g];
      const weights = idxs.map((ci) => estimateMoraWeight(chunks[ci]));
      const totalW = weights.reduce((a, b) => a + b, 0);
      let accW = 0;
      for (let k = 0; k < idxs.length; k++) {
        const ci = idxs[k];
        if (k === 0) {
          // グループ先頭は実測アクセント句開始（1フレーム先行）
          starts[ci] = ci === 0 ? 0 : Math.max(0, Math.round(pg.start * FPS) - 1);
        } else {
          const moraIdx = Math.min(
            pg.moras.length - 1,
            Math.max(1, Math.round((accW / totalW) * pg.moras.length)),
          );
          starts[ci] = Math.max(0, Math.round(pg.moras[moraIdx].start * FPS) - 1);
        }
        accW += weights[k];
      }
    }
    return starts;
  }

  // ポーズ数が異なる場合は全モーラ列から実測モーラ時刻へスナップ
  const allMoras = timing.moras;
  if (allMoras.length > 0) {
    const weights = chunks.map(estimateMoraWeight);
    const totalW = weights.reduce((a, b) => a + b, 0);
    let accW = 0;
    for (let i = 0; i < chunks.length; i++) {
      if (i === 0) {
        starts[i] = 0;
      } else {
        const moraIdx = Math.min(
          allMoras.length - 1,
          Math.max(1, Math.round((accW / totalW) * allMoras.length)),
        );
        starts[i] = Math.max(0, Math.round(allMoras[moraIdx].start * FPS) - 1);
      }
      accW += weights[i];
    }
  }
  return starts;
}

let cachedBundle: VoiceBundle | null = null;

export async function prepareVoices(): Promise<VoiceBundle> {
  const voiceDir = process.env.CELESTA_VOICE_DIR
    ?? (existsSync(join(import.meta.dirname, '..', 'voices', 'yukkuri'))
      ? join(import.meta.dirname, '..', 'voices', 'yukkuri')
      : null);

  let rawLines: DialogueLine[];
  const chunkStarts = new Map<string, number[]>();
  let actualOffset: number | undefined;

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
          metan: {
            baseUrl,
            styleId: 2,
            query: { speedScale: 1.28, pitchScale: 0.0, intonationScale: 1.10 },
          },
          zunda: {
            baseUrl,
            styleId: 3,
            query: { speedScale: 1.34, pitchScale: 0.02, intonationScale: 1.15 },
          },
        },
        cacheDir: './.celesta/voices',
      });

      const scriptById = new Map(SCRIPT.map((l) => [l.id, l]));
      for (const item of narrated) {
        if (item.id && item.narration?.query) {
          const scriptLine = scriptById.get(item.id);
          if (scriptLine) {
            const chunks = displayChunks(scriptLine);
            const timing = timingFromVoicevox(item.narration.query);
            if (item.id === 's3_02') {
              // 字幕は引用全体を表示し、カメラだけ「見つかった、」の休止明けに合わせる。
              const pause = timing.pauses[0];
              if (pause) actualOffset = Math.round(pause.end * FPS);
            }
            chunkStarts.set(item.id, computeChunkStartsFromTiming(chunks, timing));
          }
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
  const actualStopFrame = s3_02.from + (actualOffset ?? Math.round(s3_02.durationInFrames * 0.4));
  const actualResumeFrame = s3_04.from;

  const externalBgm = detectExternalBgm();

  // to は絶対音量ではなく通常時に対する倍率。曲の再生位置は進めたまま「本物の？」で一拍抜く。
  const bed = externalBgm ? 0.58 : 1;
  const duck = 0.62;
  const envelope = duckingVolume(plan, {
    volume: bed, to: duck, attack: 0.12, release: 0.32,
  }, { levels: matched.report });
  const keys = typeof envelope === 'number' ? [] : envelope.keyframes.map(k => ({
    frame: k.time.value * FPS / k.time.timescale, value: k.value, easing: k.easing ?? undefined,
  }));
  const cut = plan.range('s3_03').from;
  const bgmVolume = frameKeyframes([
    ...keys.filter(k => k.frame < cut - 8),
    { frame: cut - 8, value: bed * duck },
    { frame: cut - 4, value: 0 },
    { frame: actualResumeFrame, value: 0 },
    { frame: actualResumeFrame + 9, value: bed * duck },
    ...keys.filter(k => k.frame > actualResumeFrame + 9),
  ], { fps: FPS });

  cachedBundle = {
    plan,
    bgmVolume,
    externalBgm,
    cues: {
      actualUnderlineStart,
      actualStopFrame,
      actualResumeFrame,
    },
    chunkStarts,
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

// 字幕とカットを同じ発話位置から駆動する。外部 WAV では字幕と同じ等分割を使う。
export function cue(voice: VoiceBundle, id: string, part = 0) {
  const range = voice.plan.range(id);
  if (!part) return range.from;
  const start = voice.chunkStarts.get(id)?.[part];
  const line = SCRIPT.find(l => l.id === id)!;
  return range.from + (start ?? Math.ceil(range.durationInFrames * part / displayChunks(line).length));
}

// 同一字幕の中で二度強調する箇所。表示と効果音の両方で同じ位置を使う。
export function withinChunk(voice: VoiceBundle, id: string, part: number, ratio: number) {
  const start = cue(voice, id, part);
  return start + Math.round((cue(voice, id, part + 1) - start) * ratio);
}
