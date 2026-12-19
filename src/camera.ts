import { Easings, interpolate } from '@celesta.studio/react';
import { FPS, WORLD, logbookPoint, relayPoint } from './theme.ts';
import type { VoiceBundle } from './voice.ts';

export interface CameraState {
  x: number;
  y: number;
  zoom: number;
  rotation: number;
  shake: number;
  sepiaOpacity: number;
  vignetteOpacity: number;
}

interface Keyframe {
  frame: number;
  x: number;
  y: number;
  zoom: number;
  rotation?: number;
  sepia?: number;
  vignette?: number;
  easing?: (t: number) => number;
  /** この区間を SE 付きのスナップとして扱う（省略時は easeOutExpo の区間） */
  snap?: boolean;
}

function evalTrack(frame: number, keys: Keyframe[]): CameraState {
  if (frame <= keys[0].frame) {
    const k = keys[0];
    return {
      x: k.x,
      y: k.y,
      zoom: k.zoom,
      rotation: k.rotation ?? 0,
      shake: 0,
      sepiaOpacity: k.sepia ?? 0,
      vignetteOpacity: k.vignette ?? 0.25,
    };
  }
  const last = keys[keys.length - 1];
  if (frame >= last.frame) {
    return {
      x: last.x,
      y: last.y,
      zoom: last.zoom,
      rotation: last.rotation ?? 0,
      shake: 0,
      sepiaOpacity: last.sepia ?? 0,
      vignetteOpacity: last.vignette ?? 0.25,
    };
  }

  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (frame >= a.frame && frame <= b.frame) {
      const span = Math.max(1, b.frame - a.frame);
      const rawT = (frame - a.frame) / span;
      const ease = b.easing ?? Easings.easeInOutCubic;
      const t = ease(Math.max(0, Math.min(1, rawT)));
      const lerp = (u: number, v: number) => u + (v - u) * t;
      return {
        x: lerp(a.x, b.x),
        y: lerp(a.y, b.y),
        zoom: lerp(a.zoom, b.zoom),
        rotation: lerp(a.rotation ?? 0, b.rotation ?? 0),
        shake: 0,
        sepiaOpacity: lerp(a.sepia ?? 0, b.sepia ?? 0),
        vignetteOpacity: lerp(a.vignette ?? 0.25, b.vignette ?? 0.25),
      };
    }
  }

  return {
    x: last.x,
    y: last.y,
    zoom: last.zoom,
    rotation: last.rotation ?? 0,
    shake: 0,
    sepiaOpacity: last.sepia ?? 0,
    vignetteOpacity: last.vignette ?? 0.25,
  };
}

/**
 * 全6シーンのカメラ軌道（キーフレーム列）。
 * - 「寄る → なめる → 次へスナップ」を基本単位にして、長いセリフの間も止まらないようにする
 * - easeOutExpo の区間は「スナップパン」として扱い、SE（whoosh）とモーションブラーを付ける
 */
export function cameraKeys(voice: VoiceBundle): Keyframe[] {
  const { plan, cues } = voice;

  const s1 = plan.scene('s1');
  const s2 = plan.scene('s2');
  const s3 = plan.scene('s3');
  const s4 = plan.scene('s4');
  const s5 = plan.scene('s5');
  const s6 = plan.scene('s6');

  const s1_02 = plan.range('s1_02');
  const s1_03 = plan.range('s1_03');
  const s2_02 = plan.range('s2_02');
  const s2_04 = plan.range('s2_04');
  const s3_05 = plan.range('s3_05');
  const s3_06 = plan.range('s3_06');
  const s3_07 = plan.range('s3_07');
  const s4_02 = plan.range('s4_02');
  const s4_03 = plan.range('s4_03');
  const s4_05 = plan.range('s4_05');
  const s4_06 = plan.range('s4_06');
  const s5_02 = plan.range('s5_02');
  const s5_03 = plan.range('s5_03');
  const s5_04 = plan.range('s5_04');
  const s6_03 = plan.range('s6_03');

  const logCenter = { x: WORLD.logbook.centerX, y: WORLD.logbook.centerY + 110 };
  const logMoth = logbookPoint(WORLD.logbook.mothNorm.x, WORLD.logbook.mothNorm.y);
  const logSentence = logbookPoint(WORLD.logbook.sentenceCenterNorm.x, WORLD.logbook.sentenceCenterNorm.y);
  const logActual = logbookPoint(WORLD.logbook.actualNorm.x, WORLD.logbook.actualNorm.y);
  const logBugWord = logbookPoint(0.542, 0.742);
  const relayMoth = relayPoint(WORLD.relay.mothNorm.x, WORLD.relay.mothNorm.y);
  const nameplate = WORLD.logbook.nameplate;
  const smithsonianNote = { x: WORLD.logbook.centerX + 40, y: WORLD.logbook.centerY + WORLD.logbook.height / 2 - 140 };

  const l1877 = WORLD.edison.letter1877;
  const l1878m = WORLD.edison.letter1878Mar;
  const l1878n = WORLD.edison.letter1878Nov;

  // 手紙1通ぶんの「見出しへスナップ → 本文の引用へなめ下ろす」
  const letterKeys = (
    l: { x: number; y: number },
    landFrame: number,
    glideEnd: number,
    holdEnd: number,
    rot: number,
    sepia: number,
    landEasing: (t: number) => number = Easings.easeOutExpo,
  ): Keyframe[] => [
    { frame: landFrame, x: l.x - 24, y: l.y - 60, zoom: 2.42, rotation: rot, sepia, vignette: 0.34, easing: landEasing, snap: true },
    { frame: glideEnd, x: l.x + 6, y: l.y + 92, zoom: 2.06, rotation: rot * 0.3, sepia, vignette: 0.30, easing: Easings.easeInOutSine },
    { frame: holdEnd, x: l.x + 14, y: l.y + 98, zoom: 2.24, rotation: -rot * 0.2, sepia, vignette: 0.32, easing: Easings.linear },
  ];

  return [
    // S1: 勢いのあるドリーイン → ずんだもんの「虫が〜」で蛾へ寄る → 「違うって書いてある」で一文へ横すべり
    { frame: s1.from, x: logCenter.x, y: logCenter.y + 90, zoom: 0.86, rotation: -2.2, sepia: 0, vignette: 0.34 },
    { frame: s1.from + FPS * 1.6, x: logCenter.x - 40, y: logCenter.y, zoom: 1.30, rotation: 0.8, sepia: 0, vignette: 0.24, easing: Easings.easeOutExpo },
    { frame: s1_02.from + 16, x: logMoth.x + 40, y: logMoth.y + 120, zoom: 1.92, rotation: -1.4, sepia: 0, vignette: 0.30, easing: Easings.easeInOutCubic },
    { frame: s1_03.from, x: logMoth.x + 60, y: logMoth.y + 112, zoom: 2.06, rotation: -0.4, sepia: 0, vignette: 0.30, easing: Easings.linear },
    { frame: s1_03.from + 22, x: logSentence.x - 60, y: logSentence.y + 110, zoom: 1.78, rotation: 1.0, sepia: 0, vignette: 0.28, easing: Easings.easeOutExpo },
    { frame: s2.from - 4, x: logSentence.x + 60, y: logSentence.y + 104, zoom: 1.92, rotation: 0.2, sepia: 0, vignette: 0.28, easing: Easings.easeInOutSine },

    // S2: 右へスナップパン → リレー盤を左から右へなめる → 隙間の蛾へマクロ大拡大 → 日誌へ戻る
    { frame: s2.from + 36, x: WORLD.relay.centerX - 300, y: WORLD.relay.centerY + 150, zoom: 1.08, rotation: -1.6, sepia: 0, vignette: 0.26, easing: Easings.easeInOutCubic, snap: true },
    { frame: s2_02.from, x: WORLD.relay.centerX + 140, y: WORLD.relay.centerY + 90, zoom: 1.22, rotation: 1.0, sepia: 0, vignette: 0.30, easing: Easings.easeInOutSine },
    { frame: s2_02.from + 22, x: relayMoth.x, y: relayMoth.y + 62, zoom: 2.24, rotation: 1.6, sepia: 0, vignette: 0.38, easing: Easings.easeOutExpo },
    { frame: s2_04.from - 6, x: relayMoth.x - 10, y: relayMoth.y + 58, zoom: 2.46, rotation: 0.2, sepia: 0, vignette: 0.38, easing: Easings.linear },
    { frame: s2_04.from + 34, x: logCenter.x + 15, y: logCenter.y + 10, zoom: 1.28, rotation: -0.6, sepia: 0, vignette: 0.24, easing: Easings.easeOutExpo },
    { frame: s3.from - 4, x: logCenter.x - 90, y: logCenter.y - 30, zoom: 1.62, rotation: 0.6, sepia: 0, vignette: 0.24, easing: Easings.easeInOutSine },

    // S3: 見せ場 — 手書き文へグイッと寄り、"actual" で 3.25x まで大迫力ズーム！
    { frame: s3.from + 26, x: logCenter.x, y: logCenter.y + 15, zoom: 1.36, rotation: 0, sepia: 0, vignette: 0.24, easing: Easings.easeOutExpo },
    { frame: cues.actualStopFrame - 6, x: logSentence.x - 36, y: logSentence.y + 84, zoom: 2.25, rotation: -1.1, sepia: 0, vignette: 0.36, easing: Easings.easeInOutQuad },
    { frame: cues.actualStopFrame + 10, x: logActual.x + 6, y: logActual.y + 62, zoom: 3.25, rotation: 1.2, sepia: 0, vignette: 0.54, easing: Easings.easeOutExpo },
    { frame: cues.actualResumeFrame + 4, x: logActual.x + 6, y: logActual.y + 62, zoom: 3.38, rotation: -0.5, sepia: 0, vignette: 0.48, easing: Easings.linear },
    { frame: s3_05.from + 14, x: logBugWord.x, y: logBugWord.y + 64, zoom: 3.12, rotation: 1.4, sepia: 0, vignette: 0.42, easing: Easings.easeOutExpo },
    { frame: s3_06.from - 6, x: logBugWord.x + 12, y: logBugWord.y + 62, zoom: 3.24, rotation: 0.4, sepia: 0, vignette: 0.38, easing: Easings.linear },
    { frame: s3_06.from + 20, x: logCenter.x - 10, y: logCenter.y + 42, zoom: 1.56, rotation: -0.9, sepia: 0, vignette: 0.28, easing: Easings.easeOutExpo },
    { frame: s3_07.from - 6, x: logCenter.x + 10, y: logCenter.y + 32, zoom: 1.66, rotation: 0.4, sepia: 0, vignette: 0.28, easing: Easings.linear },
    { frame: s3_07.from + 22, x: logMoth.x + 20, y: logMoth.y + 84, zoom: 2.38, rotation: -1.1, sepia: 0, vignette: 0.36, easing: Easings.easeOutExpo },
    { frame: s4.from - 6, x: logMoth.x + 28, y: logMoth.y + 80, zoom: 2.52, rotation: 0.2, sepia: 0, vignette: 0.34, easing: Easings.linear },

    // S4: エジソン3通 — 各手紙の見出しへスナップ → 引用文までなめ下ろす
    ...letterKeys(l1877, s4.from + 46, s4.from + 46 + FPS * 2.2, s4_02.from - 6, -2.2, 0.16, Easings.easeInOutCubic),
    ...letterKeys(l1878m, s4_02.from + 20, s4_03.from, s4_05.from - 6, 1.8, 0.18),
    ...letterKeys(l1878n, s4_05.from + 20, s4_06.from, s5.from - 6, -1.6, 0.18),

    // S5: 1947年の机へスナップ → 名札（Mark II チーム）へ寄る → 所蔵付箋へ下りる → 蛾へ寄ってから引く
    { frame: s5.from + 40, x: WORLD.logbook.centerX + 75, y: WORLD.logbook.centerY + 60, zoom: 0.98, rotation: 1.1, sepia: 0, vignette: 0.25, easing: Easings.easeInOutCubic, snap: true },
    { frame: s5_02.from, x: WORLD.logbook.centerX + 160, y: WORLD.logbook.centerY - 20, zoom: 1.16, rotation: -0.4, sepia: 0, vignette: 0.25, easing: Easings.easeInOutSine },
    { frame: s5_02.from + 24, x: nameplate.x - 20, y: nameplate.y + 150, zoom: 1.94, rotation: 2.0, sepia: 0, vignette: 0.30, easing: Easings.easeOutExpo },
    { frame: s5_03.from + 8, x: nameplate.x - 60, y: nameplate.y + 170, zoom: 2.10, rotation: 0.8, sepia: 0, vignette: 0.30, easing: Easings.linear },
    // 所蔵付箋へはカットで切り替える（方眼の上を縦に流すと罫線がちらつくため）
    { frame: s5_03.from + 8, x: smithsonianNote.x - 40, y: smithsonianNote.y + 40, zoom: 1.62, rotation: -1.2, sepia: 0, vignette: 0.28, easing: Easings.linear },
    { frame: s5_04.from, x: smithsonianNote.x + 20, y: smithsonianNote.y + 56, zoom: 1.84, rotation: -0.2, sepia: 0, vignette: 0.28, easing: Easings.easeInOutSine },
    { frame: s5_04.from + 24, x: logMoth.x + 40, y: logMoth.y + 110, zoom: 2.02, rotation: 1.2, sepia: 0, vignette: 0.32, easing: Easings.easeOutExpo },
    { frame: s6.from - 4, x: WORLD.logbook.centerX + 18, y: WORLD.logbook.centerY + 88, zoom: 1.22, rotation: 0.3, sepia: 0, vignette: 0.26, easing: Easings.easeInOutSine },

    // S6: 全体引き（70 YEARS アーク）を左右になめる → 最後の2行で日誌の蛾へ寄って止める
    { frame: s6.from + 32, x: WORLD.overview.x - 60, y: WORLD.overview.y + 40, zoom: WORLD.overview.zoom, rotation: -0.6, sepia: 0.06, vignette: 0.32, easing: Easings.easeOutExpo },
    { frame: s6_03.from - 4, x: WORLD.overview.x + 80, y: WORLD.overview.y + 30, zoom: WORLD.overview.zoom + 0.06, rotation: 0.5, sepia: 0.06, vignette: 0.32, easing: Easings.easeInOutSine },
    { frame: s6_03.from + 36, x: logMoth.x + 14, y: logMoth.y + 84, zoom: 1.98, rotation: -0.8, sepia: 0, vignette: 0.36, easing: Easings.easeOutExpo },
    { frame: plan.durationInFrames, x: logMoth.x + 14, y: logMoth.y + 84, zoom: 2.18, rotation: 0, sepia: 0, vignette: 0.38, easing: Easings.linear },
  ];
}

export interface CameraSnap {
  /** スナップ開始フレーム */
  from: number;
  /** 着地フレーム */
  to: number;
  /** 画面上の移動量の目安（px） */
  travel: number;
}

/** easeOutExpo で大きく動く区間（スナップパン）を列挙する。SE とモーションブラーの同期に使う */
export function cameraSnaps(voice: VoiceBundle): CameraSnap[] {
  const keys = cameraKeys(voice);
  const snaps: CameraSnap[] = [];
  for (let i = 1; i < keys.length; i++) {
    const a = keys[i - 1];
    const b = keys[i];
    if (!(b.snap ?? b.easing === Easings.easeOutExpo)) continue;
    const z = Math.max(a.zoom, b.zoom);
    const travel = Math.hypot(b.x - a.x, b.y - a.y) * z + Math.abs(b.zoom - a.zoom) * 500;
    if (travel < 220) continue;
    snaps.push({ from: a.frame, to: b.frame, travel });
  }
  return snaps;
}

let cachedKeys: { voice: VoiceBundle; keys: Keyframe[] } | null = null;

/**
 * 全6シーンのダイナミックなカメラ。
 * - キーフレーム軌道＋常時の呼吸＋セリフ頭のパンチズーム＋インパクトシェイク
 */
export function cameraAt(frame: number, voice: VoiceBundle): CameraState {
  const { plan, cues } = voice;
  if (!cachedKeys || cachedKeys.voice !== voice) {
    cachedKeys = { voice, keys: cameraKeys(voice) };
  }
  const keys = cachedKeys.keys;
  const s2_02 = plan.range('s2_02');

  const state = evalTrack(frame, keys);

  // 常時の生き生きしたカメラ呼吸
  const tSec = frame / FPS;
  const driftX = Math.sin(tSec * 1.05) * 12 + Math.cos(tSec * 0.43) * 6;
  const driftY = Math.cos(tSec * 0.85) * 9;
  const driftRot = Math.sin(tSec * 0.65) * 0.55;

  // セリフ開始ごとのリズムパンチズーム（ずんだもんは強め、めたんは軽め）
  let punchZoom = 0;
  let punchRot = 0;
  for (const planned of plan.lines) {
    const d = frame - planned.from;
    if (d >= 0 && d < 18) {
      const env = d < 5
        ? Easings.easeOutCubic(d / 5)
        : 1 - Easings.easeOutCubic((d - 5) / 13);
      const isZunda = planned.line.speaker === 'zunda';
      punchZoom += env * (isZunda ? 0.095 : 0.032);
      punchRot += env * (isZunda ? (planned.index % 2 === 0 ? 0.9 : -0.9) : 0);
    }
  }

  // S3 "actual" 停止の瞬間と S2 蛾発見の瞬間に短いインパクトシェイク
  let shake = 0;
  const dActual = frame - cues.actualStopFrame;
  if (dActual >= 0 && dActual < 14) {
    shake = (1 - dActual / 14) * 14;
  }
  const dMoth = frame - s2_02.from;
  if (dMoth >= 0 && dMoth < 10) {
    shake = Math.max(shake, (1 - dMoth / 10) * 7);
  }

  state.x += driftX / Math.max(0.5, state.zoom);
  state.y += driftY / Math.max(0.5, state.zoom);
  state.rotation += driftRot + punchRot;
  state.shake = shake;
  state.zoom = Math.max(0.35, Math.min(3.6, state.zoom + punchZoom));
  return state;
}

export function fadeInProgress(frame: number, startFrame: number, duration = 12): number {
  return interpolate(frame, [startFrame, startFrame + duration], [0, 1], {
    easing: Easings.easeOutCubic,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
}
