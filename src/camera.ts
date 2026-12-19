import { Easings, interpolate } from '@celesta.studio/react';
import { FPS, WORLD, logbookPoint, relayPoint } from './theme.ts';
import type { VoiceBundle } from './voice.ts';

export interface CameraState {
  x: number;
  y: number;
  zoom: number;
  rotation: number;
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
    sepiaOpacity: last.sepia ?? 0,
    vignetteOpacity: last.vignette ?? 0.25,
  };
}

/**
 * 全6シーンのカメラ軌道を音声タイムラインから決定論的に算出する。
 * 静かになりすぎないよう、常時の緩やかなドリフトと聞き手ツッコミ時の軽いパンチズームを加える。
 */
export function cameraAt(frame: number, voice: VoiceBundle): CameraState {
  const { plan, cues } = voice;

  const s1 = plan.scene('s1');
  const s2 = plan.scene('s2');
  const s3 = plan.scene('s3');
  const s4 = plan.scene('s4');
  const s5 = plan.scene('s5');
  const s6 = plan.scene('s6');

  const s2_02 = plan.range('s2_02');
  const s2_04 = plan.range('s2_04');
  const s3_05 = plan.range('s3_05');
  const s4_02 = plan.range('s4_02');
  const s4_05 = plan.range('s4_05');
  const s5_03 = plan.range('s5_03');
  const s6_03 = plan.range('s6_03');

  const logCenter = { x: WORLD.logbook.centerX, y: WORLD.logbook.centerY + 115 };
  const logMoth = logbookPoint(WORLD.logbook.mothNorm.x, WORLD.logbook.mothNorm.y);
  const logSentence = logbookPoint(WORLD.logbook.sentenceCenterNorm.x, WORLD.logbook.sentenceCenterNorm.y);
  const logActual = logbookPoint(WORLD.logbook.actualNorm.x, WORLD.logbook.actualNorm.y);
  const relayMoth = relayPoint(WORLD.relay.mothNorm.x, WORLD.relay.mothNorm.y);

  const l1877 = WORLD.edison.letter1877;
  const l1878m = WORLD.edison.letter1878Mar;
  const l1878n = WORLD.edison.letter1878Nov;

  const keys: Keyframe[] = [
    // S1: 画面外寄りから中央の日誌へテンポ良くドリーイン
    { frame: s1.from, x: logCenter.x, y: logCenter.y + 90, zoom: 0.90, rotation: -1.4, sepia: 0, vignette: 0.34 },
    { frame: s1.from + FPS * 3.8, x: logCenter.x, y: logCenter.y, zoom: 1.24, rotation: 0.3, sepia: 0, vignette: 0.24, easing: Easings.easeOutCubic },
    { frame: s2.from - 4, x: logCenter.x - 16, y: logCenter.y - 10, zoom: 1.32, rotation: 0, sepia: 0, vignette: 0.24, easing: Easings.linear },

    // S2: 右へ横移動してリレー盤へ → 隙間の蛾へグッと寄る → s2_04 で日誌へ戻る
    { frame: s2.from + 40, x: WORLD.relay.centerX, y: WORLD.relay.centerY + 125, zoom: 0.90, rotation: -0.6, sepia: 0, vignette: 0.26, easing: Easings.easeInOutCubic },
    { frame: s2_02.from, x: relayMoth.x, y: relayMoth.y + 85, zoom: 1.42, rotation: 0.6, sepia: 0, vignette: 0.28, easing: Easings.easeInOutCubic },
    { frame: s2_02.from + 34, x: relayMoth.x, y: relayMoth.y + 70, zoom: 1.96, rotation: 1.1, sepia: 0, vignette: 0.36, easing: Easings.easeOutCubic },
    { frame: s2_04.from - 8, x: relayMoth.x, y: relayMoth.y + 68, zoom: 2.08, rotation: 0.4, sepia: 0, vignette: 0.36, easing: Easings.linear },
    { frame: s2_04.from + 38, x: logCenter.x + 15, y: logCenter.y + 10, zoom: 1.24, rotation: -0.4, sepia: 0, vignette: 0.24, easing: Easings.easeInOutCubic },

    // S3: 見せ場 — 手書き文へ寄り、"actual" で止めて強烈にズームイン
    { frame: s3.from, x: logCenter.x, y: logCenter.y + 15, zoom: 1.30, rotation: 0, sepia: 0, vignette: 0.24, easing: Easings.linear },
    { frame: cues.actualStopFrame - 6, x: logSentence.x - 36, y: logSentence.y + 92, zoom: 2.05, rotation: -0.6, sepia: 0, vignette: 0.34, easing: Easings.easeInOutQuad },
    // "actual" 停止の瞬間：グッと寄ってビネット強調
    { frame: cues.actualStopFrame + 12, x: logActual.x + 8, y: logActual.y + 76, zoom: 2.86, rotation: 0.5, sepia: 0, vignette: 0.50, easing: Easings.easeOutExpo },
    { frame: cues.actualResumeFrame + 8, x: logActual.x + 8, y: logActual.y + 76, zoom: 2.98, rotation: -0.2, sepia: 0, vignette: 0.46, easing: Easings.linear },
    // 解説パートで文全体と蛾が見える距離へ戻しながら緩やかにパン
    { frame: s3_05.from + 18, x: logSentence.x - 24, y: logSentence.y + 88, zoom: 1.68, rotation: 0.4, sepia: 0, vignette: 0.30, easing: Easings.easeInOutCubic },
    { frame: s4.from - 6, x: logSentence.x + 12, y: logSentence.y + 82, zoom: 1.78, rotation: -0.3, sepia: 0, vignette: 0.28, easing: Easings.linear },

    // S4: 左へ長い横移動（セピア寄り）→ 1877メモ → 1878年3月手紙 → 1878年11月手紙
    { frame: s4.from + 46, x: l1877.x, y: l1877.y + 145, zoom: 1.50, rotation: -1.6, sepia: 0.16, vignette: 0.30, easing: Easings.easeInOutCubic },
    { frame: s4_02.from - 8, x: l1877.x + 10, y: l1877.y + 135, zoom: 1.62, rotation: -0.8, sepia: 0.16, vignette: 0.30, easing: Easings.linear },
    { frame: s4_02.from + 26, x: l1878m.x, y: l1878m.y + 148, zoom: 1.52, rotation: 1.1, sepia: 0.18, vignette: 0.30, easing: Easings.easeInOutCubic },
    { frame: s4_05.from - 8, x: l1878m.x - 8, y: l1878m.y + 140, zoom: 1.64, rotation: 0.5, sepia: 0.18, vignette: 0.30, easing: Easings.linear },
    { frame: s4_05.from + 26, x: l1878n.x, y: l1878n.y + 148, zoom: 1.54, rotation: -0.9, sepia: 0.18, vignette: 0.30, easing: Easings.easeInOutCubic },
    { frame: s5.from - 6, x: l1878n.x + 8, y: l1878n.y + 138, zoom: 1.68, rotation: -0.3, sepia: 0.18, vignette: 0.30, easing: Easings.linear },

    // S5: 右へ横移動して1947年の机へ戻る（日誌＋Mark II チーム名札）
    { frame: s5.from + 44, x: WORLD.logbook.centerX + 80, y: WORLD.logbook.centerY + 60, zoom: 0.94, rotation: 0.6, sepia: 0, vignette: 0.25, easing: Easings.easeInOutCubic },
    { frame: s5_03.from + 20, x: WORLD.logbook.centerX + 36, y: WORLD.logbook.centerY + 84, zoom: 1.08, rotation: -0.4, sepia: 0, vignette: 0.26, easing: Easings.easeInOutCubic },
    { frame: s6.from - 4, x: WORLD.logbook.centerX + 20, y: WORLD.logbook.centerY + 90, zoom: 1.16, rotation: 0, sepia: 0, vignette: 0.26, easing: Easings.linear },

    // S6: 引き（1870年代の手紙と1947年の日誌が並ぶ全体像）→ 最後の2行で日誌の蛾へもう一度寄って止める
    { frame: s6.from + 38, x: WORLD.overview.x, y: WORLD.overview.y + 40, zoom: WORLD.overview.zoom, rotation: 0, sepia: 0.06, vignette: 0.32, easing: Easings.easeInOutCubic },
    { frame: s6_03.from - 6, x: WORLD.overview.x + 30, y: WORLD.overview.y + 35, zoom: WORLD.overview.zoom + 0.03, rotation: 0.3, sepia: 0.06, vignette: 0.32, easing: Easings.linear },
    { frame: s6_03.from + 44, x: logMoth.x + 18, y: logMoth.y + 92, zoom: 1.76, rotation: -0.5, sepia: 0, vignette: 0.36, easing: Easings.easeOutCubic },
    { frame: plan.durationInFrames, x: logMoth.x + 18, y: logMoth.y + 92, zoom: 1.88, rotation: 0, sepia: 0, vignette: 0.38, easing: Easings.linear },
  ];

  const state = evalTrack(frame, keys);

  // 常時の微細なシネマティック呼吸（画面が完全に止まるのを防ぐ）
  const tSec = frame / FPS;
  const driftX = Math.sin(tSec * 0.7) * 9 + Math.cos(tSec * 0.31) * 5;
  const driftY = Math.cos(tSec * 0.55) * 7;
  const driftRot = Math.sin(tSec * 0.45) * 0.35;

  // ずんだもん（聞き手）のツッコミ開始時にキュッと軽いパンチズームを加える
  let punchZoom = 0;
  for (const planned of plan.lines) {
    if (planned.line.speaker === 'zunda') {
      const d = frame - planned.from;
      if (d >= 0 && d < 22) {
        const env = d < 6
          ? Easings.easeOutCubic(d / 6)
          : 1 - Easings.easeOutCubic((d - 6) / 16);
        punchZoom += env * 0.055;
      }
    }
  }

  state.x += driftX / Math.max(0.5, state.zoom);
  state.y += driftY / Math.max(0.5, state.zoom);
  state.rotation += driftRot;
  state.zoom = Math.max(0.35, Math.min(3.3, state.zoom + punchZoom));
  return state;
}

export function fadeInProgress(frame: number, startFrame: number, duration = 12): number {
  return interpolate(frame, [startFrame, startFrame + duration], [0, 1], {
    easing: Easings.easeOutCubic,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
}
