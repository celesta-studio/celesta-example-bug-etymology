import { defineScore } from '@celesta-plugin/score';
import type { Score } from '@celesta-plugin/score';
import { FPS } from './theme.ts';
import type { VoiceBundle } from './voice.ts';

let cachedScore: Score | null = null;

/**
 * 明るく軽快で楽しいメジャー・ポップ調の知的好奇心 BGM（BPM 124）と効果音。
 * - マリンバ＆グロッケンの跳ねるメロディ＋弾むベース＋軽快なクラップ＆ハイハット
 * - S2〜S5 の全画面 Q. シーン転換には明るい chime + whoosh
 * - S3 "actual" 停止フレーム：完全無音ブレイク＋ thud/click でコントラストを最大化
 */
export async function prepareMusic(voice: VoiceBundle): Promise<Score> {
  const { plan, cues } = voice;
  const totalFrames = plan.durationInFrames;
  const s2 = plan.scene('s2');
  const s3 = plan.scene('s3');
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
      s.master({ gain: 0.80, fadeIn: 0.25, fadeOut: 1.8, reverb: 0.22 });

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

      // === 効果音（SE） ===
      // S1 冒頭：軽快な紙めくりスウィッシュ
      s.fx('whoosh', { frame: 3, dur: 0.36, vel: 0.44 });

      // S2〜S5 の全画面 Q. シーン転換ジングル
      for (const sc of [s2, s3, s4, s5]) {
        s.fx('whoosh', { frame: sc.from, dur: 0.32, vel: 0.38 });
        s.fx('chime', { frame: sc.from + 4, vel: 0.34 });
      }

      // S2 付箋クリック
      const s2_04 = plan.range('s2_04');
      s.fx('pop', { frame: s2_04.from + 20, vel: 0.28 });
      s.fx('pop', { frame: s2_04.from + 32, vel: 0.30 });

      // S3 見せ場："actual" 停止の瞬間（ポップBGMがピタッと止まる衝撃！）
      s.fx('tick', { frame: cues.actualUnderlineStart, vel: 0.28 });
      s.fx('thud', { frame: cues.actualStopFrame, vel: 0.56 });
      s.fx('click', { frame: cues.actualStopFrame, vel: 0.44 });

      // S3 後半の動きに合わせた軽いポップSE
      s.fx('pop', { frame: plan.range('s3_05').from + 4, vel: 0.32 });
      s.fx('pop', { frame: plan.range('s3_06').from + 12, vel: 0.30 });

      // S4 エジソン3通の付箋ポップ
      s.fx('pop', { frame: s4.from + 28, vel: 0.28 });
      s.fx('pop', { frame: plan.range('s4_02').from + 12, vel: 0.28 });
      s.fx('pop', { frame: plan.range('s4_05').from + 12, vel: 0.28 });
      s.fx('ding', { frame: plan.range('s4_07').from + 36, vel: 0.34 });

      // S5 所蔵付箋
      s.fx('pop', { frame: plan.range('s5_03').from + 12, vel: 0.28 });
    },
  );

  await score.prepare();
  cachedScore = score;
  return score;
}

export function getScore(): Score {
  if (!cachedScore) {
    throw new Error('prepareMusic() must be awaited inside prepare() before rendering.');
  }
  return cachedScore;
}
