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
 * 全6シーンのダイナミックなカメラ軌道。
 * - バグの由来パート（S3 "actual" / S4 エジソン3通）は思い切って大拡大
 * - セリフ切替・ツッコミで強めのパンチズーム＆瞬間シェイクを加えて高揚感を演出
 */
export function cameraAt(frame: number, voice: VoiceBundle): CameraState {
  const { plan, cues } = voice;

  const s1 = plan.scene('s1');
  const s2 = plan.scene('s2');
  const s3 = plan.scene('s3');
  const s4 = plan.scene('s4');
  const s5 = plan.scene('s5');
  const s6 = plan.scene('s6');

  const s1_03 = plan.range('s1_03');
  const s2_02 = plan.range('s2_02');
  const s2_04 = plan.range('s2_04');
  const s3_05 = plan.range('s3_05');
  const s3_06 = plan.range('s3_06');
  const s3_07 = plan.range('s3_07');
  const s4_02 = plan.range('s4_02');
  const s4_05 = plan.range('s4_05');
  const s5_03 = plan.range('s5_03');
  const s6_03 = plan.range('s6_03');

  const logCenter = { x: WORLD.logbook.centerX, y: WORLD.logbook.centerY + 110 };
  const logMoth = logbookPoint(WORLD.logbook.mothNorm.x, WORLD.logbook.mothNorm.y);
  const logSentence = logbookPoint(WORLD.logbook.sentenceCenterNorm.x, WORLD.logbook.sentenceCenterNorm.y);
  const logActual = logbookPoint(WORLD.logbook.actualNorm.x, WORLD.logbook.actualNorm.y);
  const logBugWord = logbookPoint(0.542, 0.742);
  const relayMoth = relayPoint(WORLD.relay.mothNorm.x, WORLD.relay.mothNorm.y);

  const l1877 = WORLD.edison.letter1877;
  const l1878m = WORLD.edison.letter1878Mar;
  const l1878n = WORLD.edison.letter1878Nov;

  const keys: Keyframe[] = [
    // S1: 勢いのあるドリーイン → 「違うって書いてあるのよ」で日誌の一文へグッと寄る
    { frame: s1.from, x: logCenter.x, y: logCenter.y + 90, zoom: 0.86, rotation: -2.2, sepia: 0, vignette: 0.34 },
    { frame: s1.from + FPS * 2.8, x: logCenter.x - 40, y: logCenter.y, zoom: 1.32, rotation: 0.8, sepia: 0, vignette: 0.24, easing: Easings.easeOutExpo },
    { frame: s1_03.from, x: logCenter.x - 40, y: logCenter.y, zoom: 1.38, rotation: 0.4, sepia: 0, vignette: 0.24, easing: Easings.linear },
    { frame: s2.from - 4, x: logMoth.x + 80, y: logMoth.y + 60, zoom: 1.62, rotation: -1.0, sepia: 0, vignette: 0.28, easing: Easings.easeOutCubic },

    // S2: 右へキレよくスナップパン → 隙間の蛾へマクロ大拡大 (2.25x) → 日誌へ戻る
    { frame: s2.from + 34, x: WORLD.relay.centerX, y: WORLD.relay.centerY + 120, zoom: 0.94, rotation: -1.2, sepia: 0, vignette: 0.26, easing: Easings.easeOutExpo },
    { frame: s2_02.from, x: relayMoth.x, y: relayMoth.y + 75, zoom: 1.56, rotation: 1.0, sepia: 0, vignette: 0.30, easing: Easings.easeInOutCubic },
    { frame: s2_02.from + 26, x: relayMoth.x, y: relayMoth.y + 62, zoom: 2.24, rotation: 1.6, sepia: 0, vignette: 0.38, easing: Easings.easeOutExpo },
    { frame: s2_04.from - 6, x: relayMoth.x, y: relayMoth.y + 58, zoom: 2.38, rotation: 0.2, sepia: 0, vignette: 0.38, easing: Easings.linear },
    { frame: s2_04.from + 34, x: logCenter.x + 15, y: logCenter.y + 10, zoom: 1.28, rotation: -0.6, sepia: 0, vignette: 0.24, easing: Easings.easeOutExpo },

    // S3: 見せ場 — 手書き文へグイッと寄り、"actual" で 3.25x まで大迫力ズーム！
    { frame: s3.from, x: logCenter.x, y: logCenter.y + 15, zoom: 1.36, rotation: 0, sepia: 0, vignette: 0.24, easing: Easings.linear },
    { frame: cues.actualStopFrame - 6, x: logSentence.x - 36, y: logSentence.y + 84, zoom: 2.25, rotation: -1.1, sepia: 0, vignette: 0.36, easing: Easings.easeInOutQuad },
    // "actual" 停止の瞬間：画面いっぱいに迫る 3.25x インパクトズーム
    { frame: cues.actualStopFrame + 10, x: logActual.x + 6, y: logActual.y + 62, zoom: 3.25, rotation: 1.2, sepia: 0, vignette: 0.54, easing: Easings.easeOutExpo },
    { frame: cues.actualResumeFrame + 4, x: logActual.x + 6, y: logActual.y + 62, zoom: 3.38, rotation: -0.5, sepia: 0, vignette: 0.48, easing: Easings.linear },
    // 0:38〜0:57 (S3 後半) のダイナミックな4段階カメラワーク：
    // 1) s3_05: 日誌上の "bug" の文字へ横スナップパン＆超拡大！
    { frame: s3_05.from + 14, x: logBugWord.x, y: logBugWord.y + 64, zoom: 3.12, rotation: 1.4, sepia: 0, vignette: 0.42, easing: Easings.easeOutExpo },
    { frame: s3_06.from - 6, x: logBugWord.x + 12, y: logBugWord.y + 62, zoom: 3.24, rotation: 0.4, sepia: 0, vignette: 0.38, easing: Easings.linear },
    // 2) s3_06: 引きながら比較付箋2枚（比喩のバグ vs 本物の虫）を見せる
    { frame: s3_06.from + 20, x: logCenter.x - 10, y: logCenter.y + 42, zoom: 1.56, rotation: -0.9, sepia: 0, vignette: 0.28, easing: Easings.easeOutExpo },
    { frame: s3_07.from - 6, x: logCenter.x + 10, y: logCenter.y + 32, zoom: 1.66, rotation: 0.4, sepia: 0, vignette: 0.28, easing: Easings.linear },
    // 3) s3_07: 再び本物の蛾＋"actual" へグイッとズームイン！
    { frame: s3_07.from + 22, x: logMoth.x + 20, y: logMoth.y + 84, zoom: 2.38, rotation: -1.1, sepia: 0, vignette: 0.36, easing: Easings.easeOutExpo },
    { frame: s4.from - 6, x: logMoth.x + 28, y: logMoth.y + 80, zoom: 2.52, rotation: 0.2, sepia: 0, vignette: 0.34, easing: Easings.linear },

    // S4: バグの由来（エジソン3通）— キレのあるスナップパン＆2.0x超の大拡大で引用文をドーンと見せる
    { frame: s4.from + 40, x: l1877.x, y: l1877.y + 112, zoom: 1.98, rotation: -2.2, sepia: 0.16, vignette: 0.32, easing: Easings.easeOutExpo },
    { frame: s4_02.from - 6, x: l1877.x + 12, y: l1877.y + 104, zoom: 2.14, rotation: -0.6, sepia: 0.16, vignette: 0.32, easing: Easings.linear },
    { frame: s4_02.from + 20, x: l1878m.x, y: l1878m.y + 114, zoom: 2.02, rotation: 1.8, sepia: 0.18, vignette: 0.32, easing: Easings.easeOutExpo },
    { frame: s4_05.from - 6, x: l1878m.x - 10, y: l1878m.y + 104, zoom: 2.18, rotation: 0.4, sepia: 0.18, vignette: 0.32, easing: Easings.linear },
    { frame: s4_05.from + 20, x: l1878n.x, y: l1878n.y + 114, zoom: 2.04, rotation: -1.6, sepia: 0.18, vignette: 0.32, easing: Easings.easeOutExpo },
    { frame: s5.from - 6, x: l1878n.x + 10, y: l1878n.y + 102, zoom: 2.22, rotation: -0.2, sepia: 0.18, vignette: 0.32, easing: Easings.linear },

    // S5: 右へスナップして1947年の机へ戻る（日誌＋Mark II チーム名札）
    { frame: s5.from + 38, x: WORLD.logbook.centerX + 75, y: WORLD.logbook.centerY + 60, zoom: 0.98, rotation: 1.1, sepia: 0, vignette: 0.25, easing: Easings.easeOutExpo },
    { frame: s5_03.from + 18, x: WORLD.logbook.centerX + 36, y: WORLD.logbook.centerY + 80, zoom: 1.18, rotation: -0.7, sepia: 0, vignette: 0.26, easing: Easings.easeOutExpo },
    { frame: s6.from - 4, x: WORLD.logbook.centerX + 18, y: WORLD.logbook.centerY + 88, zoom: 1.28, rotation: 0.3, sepia: 0, vignette: 0.26, easing: Easings.linear },

    // S6: 全体引き（70 YEARS アーク）→ 最後の2行で日誌の蛾へ 2.08x まで寄って止める
    { frame: s6.from + 32, x: WORLD.overview.x, y: WORLD.overview.y + 40, zoom: WORLD.overview.zoom, rotation: -0.6, sepia: 0.06, vignette: 0.32, easing: Easings.easeOutExpo },
    { frame: s6_03.from - 4, x: WORLD.overview.x + 36, y: WORLD.overview.y + 34, zoom: WORLD.overview.zoom + 0.04, rotation: 0.5, sepia: 0.06, vignette: 0.32, easing: Easings.linear },
    { frame: s6_03.from + 36, x: logMoth.x + 14, y: logMoth.y + 84, zoom: 1.98, rotation: -0.8, sepia: 0, vignette: 0.36, easing: Easings.easeOutExpo },
    { frame: plan.durationInFrames, x: logMoth.x + 14, y: logMoth.y + 84, zoom: 2.12, rotation: 0, sepia: 0, vignette: 0.38, easing: Easings.linear },
  ];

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
