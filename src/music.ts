import { defineScore } from '@celesta-plugin/score';
import type { Score } from '@celesta-plugin/score';
import { cameraSnaps } from './camera.ts';
import { SCENE_META } from './script.ts';
import type { SceneId } from './script.ts';
import { FPS } from './theme.ts';
import { Q_CARD } from './ui/QTag.tsx';
import type { VoiceBundle } from './voice.ts';

let cachedScore: Score | null = null;
let cachedSfx: Score | null = null;

/**
 * 明るく軽快なメジャー・ポップ調 BGM（BPM 124）。効果音は defineSfx() の別スコア。
 * - マリンバ＆グロッケンの跳ねるメロディ＋弾むベース＋軽快なクラップ＆ハイハット
 * - S3 "actual" 停止フレーム：BGM を完全無音にしてコントラストを最大化
 */
export async function prepareMusic(voice: VoiceBundle): Promise<Score> {
  const { plan, cues } = voice;
  const totalFrames = plan.durationInFrames;
  const s4 = plan.scene('s4');
  const s5 = plan.scene('s5');

  const bpm = 124;
  const framesPerBeat = (60 / bpm) * FPS;
  const totalBeats = Math.ceil(totalFrames / framesPerBeat);

  const silenceStart = cues.actualStopFrame - 2;
  const silenceEnd = cues.actualResumeFrame;

  const inSilence = (beat: number): boolean => {
    const f = beat * framesPerBeat;
    return f >= silenceStart && f < silenceEnd;
  };

  const inEdisonEra = (beat: number): boolean => {
    const f = beat * framesPerBeat;
    return f >= s4.from && f < s5.from;
  };

  const score = defineScore(
    { fps: FPS, durationInFrames: totalFrames, seed: 20261220 },
    (s) => {
      s.tempo({ bpm, beatsPerBar: 4 });
      s.master({ gain: 0.95, fadeIn: 0.25, fadeOut: 1.8, reverb: 0.22 });

      // 明るく弾むポップ編成
      s.program('marimba', 'marimba', { gain: 0.44, pan: -0.15, reverb: 0.18, bright: 0.72 });
      s.program('ep', 'ep', { gain: 0.34, pan: 0.12, reverb: 0.25, bright: 0.62 });
      s.program('glock', 'glock', { gain: 0.22, pan: 0.24, reverb: 0.35, bright: 0.78 });
      s.program('pluck', 'pluck', { gain: 0.34, pan: -0.18, reverb: 0.20, bright: 0.68 });
      s.program('bass', 'bass', { gain: 0.48, reverb: 0.06, bright: 0.40 });

      // 王道ポップ進行（Fmaj7 -> G7 -> Em7 -> Am7）で明るく軽快に！
      const popChords: string[][] = [
        ['F3', 'A3', 'C4', 'E4'],
        ['G3', 'B3', 'D4', 'F4'],
        ['E3', 'G3', 'B3', 'D4'],
        ['A3', 'C4', 'E4', 'G4'],
      ];
      const popBass = ['F2', 'G2', 'E2', 'A2'];
      const popBassHi = ['F3', 'G3', 'E3', 'A3'];
      const popMelody: string[][] = [
        ['C5', 'E5', 'G5', 'A5', 'G5', 'E5', 'C5', 'D5'],
        ['D5', 'F5', 'G5', 'B5', 'A5', 'G5', 'F5', 'D5'],
        ['E5', 'G5', 'B5', 'A5', 'G5', 'E5', 'D5', 'E5'],
        ['E5', 'C5', 'A4', 'C5', 'E5', 'G5', 'E5', 'C5'],
      ];

      // 1870年代パートは軽快なまま少しオルゴール・ワルツ風のチャーミングな響き（C -> G -> Am -> F）
      const vintageChords: string[][] = [
        ['C3', 'E3', 'G3', 'C4'],
        ['G2', 'B2', 'D3', 'G3'],
        ['A2', 'C3', 'E3', 'A3'],
        ['F2', 'A2', 'C3', 'F3'],
      ];
      const vintageBass = ['C2', 'G1', 'A1', 'F1'];
      const vintagePluck: string[][] = [
        ['E5', 'C5', 'G4', 'C5', 'E5', 'G5', 'E5', 'C5'],
        ['D5', 'B4', 'G4', 'B4', 'D5', 'G5', 'D5', 'B4'],
        ['E5', 'C5', 'A4', 'C5', 'E5', 'A5', 'E5', 'C5'],
        ['F5', 'C5', 'A4', 'C5', 'F5', 'A5', 'G5', 'E5'],
      ];

      for (let bar = 0; bar * 4 < totalBeats; bar++) {
        const barBeat = bar * 4;
        const barFrame = barBeat * framesPerBeat;
        if (barFrame >= totalFrames - FPS) break;

        const isVintage = inEdisonEra(barBeat);
        const idx = bar % 4;

        // 弾むオクターブベース（1拍目・2拍裏・3拍目）
        if (!inSilence(barBeat)) {
          s.note('bass', isVintage ? vintageBass[idx] : popBass[idx], { beat: barBeat, beats: 0.85, vel: 0.56 });
        }
        if (!inSilence(barBeat + 1.5)) {
          s.note('bass', isVintage ? vintageBass[idx] : popBassHi[idx], { beat: barBeat + 1.5, beats: 0.45, vel: 0.40 });
        }
        if (!inSilence(barBeat + 2)) {
          s.note('bass', isVintage ? vintageBass[idx] : popBass[idx], { beat: barBeat + 2, beats: 0.85, vel: 0.50 });
        }

        // 軽やかな EP バッキング（1拍目＋2拍裏シンコペーション）
        const chord = isVintage ? vintageChords[idx] : popChords[idx];
        if (!inSilence(barBeat)) {
          s.chord('ep', chord, { beat: barBeat, beats: 1.2, vel: 0.44 });
        }
        if (!inSilence(barBeat + 2.5)) {
          s.chord('ep', chord, { beat: barBeat + 2.5, beats: 1.1, vel: 0.36 });
        }

        // 跳ねるマリンバ／プラックの軽快メロディ
        const mel = isVintage ? vintagePluck[idx] : popMelody[idx];
        const leadTrack = isVintage ? 'pluck' : 'marimba';
        for (let step = 0; step < 8; step++) {
          const b = barBeat + step * 0.5;
          if (b * framesPerBeat >= totalFrames - 12) break;
          if (inSilence(b)) continue;
          if (step === 0 || step === 2 || step === 3 || step === 5 || step === 6) {
            s.note(leadTrack, mel[step], {
              beat: b,
              beats: 0.38,
              vel: step === 0 || step === 3 ? 0.50 : 0.34,
            });
          }
        }

        // 2小節ごとにキラキラしたグロッケン
        if (bar % 2 === 1 && !inSilence(barBeat + 1)) {
          s.note('glock', mel[2], { beat: barBeat + 1, beats: 0.9, vel: 0.34 });
        }

        // 軽快で楽しいポップドラム（kick + clap + hat + shaker）
        for (let bOff = 0; bOff < 4; bOff++) {
          const b = barBeat + bOff;
          if (b * framesPerBeat >= totalFrames - 12) break;
          if (inSilence(b)) continue;
          if (bOff === 0 || bOff === 2) {
            s.drum('kick', { beat: b, vel: 0.38 });
          }
          if (bOff === 1 || bOff === 3) {
            s.drum('clap', { beat: b, vel: 0.24, pan: -0.08 });
          }
          s.drum('hat', { beat: b + 0.5, vel: 0.22, pan: 0.16 });
        }
      }

    },
  );

  const sfx = defineSfx(voice);
  await Promise.all([score.prepare(), sfx.prepare()]);
  cachedScore = score;
  cachedSfx = sfx;
  return score;
}

/**
 * BGM とは別トラックの効果音スコア。BGM のダッキングを受けず、常に同じ音量で鳴る。
 * - カメラのスナップパン → whoosh（移動量で強さを変える）
 * - Q. カード → 紙を貼る thud ＋ 1文字ごとのタイプ音 ＋ 退場の短い whoosh
 * - ずんだもんのツッコミ → boing、発見・結論 → sparkle / ding
 */
function defineSfx(voice: VoiceBundle): Score {
  const { plan, cues } = voice;
  const totalFrames = plan.durationInFrames;
  const r = (id: string) => plan.range(id);

  return defineScore(
    { fps: FPS, durationInFrames: totalFrames, seed: 20261221 },
    (s) => {
      s.master({ gain: 0.9, fadeOut: 0.4, reverb: 0.12 });

      // カメラのスナップパン
      for (const snap of cameraSnaps(voice)) {
        const strength = Math.min(1, snap.travel / 1400);
        s.fx('whoosh', {
          frame: Math.max(0, snap.from - 2),
          dur: Math.max(0.22, Math.min(0.5, (snap.to - snap.from) / FPS * 0.7)),
          vel: 0.30 + 0.32 * strength,
          gain: 0.9,
        });
      }

      // Q. カード
      for (const sc of plan.scenes) {
        const meta = SCENE_META[sc.id as SceneId];
        if (!meta?.qTag) continue;
        const land = sc.from + Q_CARD.landFrame;
        s.fx('thud', { frame: land, vel: 0.40, gain: 0.8 });
        s.fx('click', { frame: land + 1, vel: 0.30 });
        const chars = Array.from(`${meta.qTag}`);
        s.ticks(
          chars.map((_, i) => ({ frame: sc.from + Q_CARD.typeStart + i * Q_CARD.framesPerChar })),
          { sound: 'click', vary: 0.5, vel: 0.30, pan: 0.1 },
        );
        s.fx('whoosh', { frame: sc.from + Q_CARD.exitStart - 1, dur: 0.24, vel: 0.26 });
      }

      // S1 冒頭：日誌がスッと現れる
      s.fx('whoosh', { frame: 2, dur: 0.4, vel: 0.40 });
      s.fx('pop', { frame: 8, vel: 0.30 });

      // S2：蛾の発見 → きらり
      s.fx('sparkle', { frame: r('s2_02').from + 18, dur: 0.7, vel: 0.34 });
      s.fx('ding', { frame: r('s2_02').from + 22, vel: 0.30 });
      // 付箋（15:45 / Relay #70）
      s.fx('pop', { frame: r('s2_04').from + 24, vel: 0.36 });
      s.fx('pop', { frame: r('s2_04').from + 36, vel: 0.38, pitch: 3 });

      // ずんだもんのツッコミ
      for (const id of ['s2_03', 's3_05', 's4_03']) {
        s.fx('boing', { frame: r(id).from + 1, vel: 0.30 });
      }
      s.fx('tick', { frame: r('s3_03').from + 2, vel: 0.30 });

      // S3 見せ場："actual" 停止の瞬間（BGM は別スコアでピタッと止まる）
      s.fx('tick', { frame: cues.actualUnderlineStart, vel: 0.30 });
      s.fx('thud', { frame: cues.actualStopFrame, vel: 0.70 });
      s.fx('click', { frame: cues.actualStopFrame, vel: 0.52 });
      s.fx('pop', { frame: r('s3_06').from + 12, vel: 0.36 });
      s.fx('pop', { frame: r('s3_07').from + 4, vel: 0.38, pitch: 3 });

      // S4 エジソン：付箋と和訳帯
      s.fx('pop', { frame: plan.scene('s4').from + 28, vel: 0.34 });
      s.fx('pop', { frame: r('s4_02').from + 12, vel: 0.34 });
      s.fx('pop', { frame: r('s4_05').from + 12, vel: 0.34 });
      s.fx('ding', { frame: r('s4_07').from + 36, vel: 0.34 });

      // S5 名札・所蔵付箋
      s.fx('pop', { frame: r('s5_03').from + 9, vel: 0.36 });

      // S6 結論
      s.fx('sparkle', { frame: r('s6_02').from + 6, dur: 0.9, vel: 0.36 });
      s.fx('chime', { frame: r('s6_03').from + 4, vel: 0.32 });
    },
  );
}

export function getSfxScore(): Score {
  if (!cachedSfx) {
    throw new Error('prepareMusic() must be awaited inside prepare() before rendering.');
  }
  return cachedSfx;
}

export function getScore(): Score {
  if (!cachedScore) {
    throw new Error('prepareMusic() must be awaited inside prepare() before rendering.');
  }
  return cachedScore;
}
