import { defineScore } from '@celesta-plugin/score';
import type { Score } from '@celesta-plugin/score';
import { FPS } from './theme.ts';
import type { VoiceBundle } from './voice.ts';

let cachedScore: Score | null = null;

/**
 * 知的なミステリー／ドキュメンタリー風のミニマル室内楽スコアと効果音を
 * 音声タイムラインに完全同期させて合成する。
 *
 * - S1 冒頭：紙めくり風の柔らかい whoosh
 * - S3 "actual" 停止フレーム：完全無音ブレイク＋控えめな thud / click
 * - S4（1870年代）：温かみのあるクラシカルなハーモニーへ変化
 */
export async function prepareMusic(voice: VoiceBundle): Promise<Score> {
  const { plan, cues } = voice;
  const totalFrames = plan.durationInFrames;
  const s4 = plan.scene('s4');
  const s5 = plan.scene('s5');

  const bpm = 114;
  const framesPerBeat = (60 / bpm) * FPS;
  const totalBeats = Math.ceil(totalFrames / framesPerBeat);

  // 無音ブレイク区間（"actual" 到達〜解説再開）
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
    { fps: FPS, durationInFrames: totalFrames, seed: 19470909 },
    (s) => {
      s.tempo({ bpm, beatsPerBar: 4 });
      s.master({ gain: 0.78, fadeIn: 0.35, fadeOut: 2.0, reverb: 0.28 });

      // 楽器編成：落ち着いたドキュメンタリー／調査ノートの空気感
      s.program('ep', 'ep', { gain: 0.42, reverb: 0.35, bright: 0.45 });
      s.program('pluck', 'pluck', { gain: 0.36, pan: -0.18, reverb: 0.24, bright: 0.55 });
      s.program('vibes', 'vibes', { gain: 0.26, pan: 0.22, reverb: 0.42, bright: 0.5 });
      s.program('bass', 'bass', { gain: 0.48, reverb: 0.08, bright: 0.3 });

      // 1947年パートのコード進行（Dm9 -> Bbmaj7 -> Gm7 -> A7）
      const modernChords: string[][] = [
        ['D3', 'F3', 'A3', 'C4'],
        ['Bb2', 'D3', 'F3', 'A3'],
        ['G2', 'Bb2', 'D3', 'F3'],
        ['A2', 'C#3', 'E3', 'G3'],
      ];
      const modernBass = ['D2', 'Bb1', 'G1', 'A1'];
      const modernPluck = ['A4', 'F4', 'D4', 'E4', 'F4', 'A4', 'G4', 'E4'];

      // 1870年代パートの少し古風な進行（Am -> F -> Dm -> E7）
      const edisonChords: string[][] = [
        ['A2', 'C3', 'E3', 'A3'],
        ['F2', 'A2', 'C3', 'F3'],
        ['D2', 'F2', 'A2', 'D3'],
        ['E2', 'G#2', 'B2', 'D3'],
      ];
      const edisonBass = ['A1', 'F1', 'D1', 'E1'];
      const edisonPluck = ['E4', 'C4', 'A3', 'B3', 'C4', 'E4', 'D4', 'B3'];

      for (let bar = 0; bar * 4 < totalBeats; bar++) {
        const barBeat = bar * 4;
        const barFrame = barBeat * framesPerBeat;
        if (barFrame >= totalFrames - FPS) break;

        const is1870s = inEdisonEra(barBeat);
        const chordIdx = bar % 4;
        const chord = is1870s ? edisonChords[chordIdx] : modernChords[chordIdx];
        const bassNote = is1870s ? edisonBass[chordIdx] : modernBass[chordIdx];
        const pluckScale = is1870s ? edisonPluck : modernPluck;

        // 1拍目：温かい EP コード＆ベース（無音ブレイクに入らない場合のみ）
        if (!inSilence(barBeat) && !inSilence(barBeat + 1.5)) {
          s.chord('ep', chord, { beat: barBeat, beats: 3.4, vel: 0.48 });
          s.note('bass', bassNote, { beat: barBeat, beats: 2.2, vel: 0.56 });
        }

        // 時計の秒針・調査メモのような控えめな8分プラック
        for (let step = 0; step < 8; step++) {
          const b = barBeat + step * 0.5;
          if (b * framesPerBeat >= totalFrames - 15) break;
          if (inSilence(b)) continue;
          if (step === 0 || step === 2 || step === 3 || step === 5 || step === 6) {
            const pitch = pluckScale[(bar * 2 + step) % pluckScale.length];
            s.note('pluck', pitch, {
              beat: b,
              beats: 0.42,
              vel: step === 0 ? 0.42 : 0.28,
            });
          }
        }

        // 2小節ごとにさりげない vibes の輝き
        if (bar % 2 === 1 && !inSilence(barBeat + 2)) {
          s.note('vibes', chord[chord.length - 1], {
            beat: barBeat + 2,
            beats: 1.6,
            vel: 0.32,
          });
        }

        // 軽快なリズム（控えめな kick + shaker + sidestick で推進力を出す）
        for (let bOff = 0; bOff < 4; bOff++) {
          const b = barBeat + bOff;
          if (b * framesPerBeat >= totalFrames - 15) break;
          if (inSilence(b)) continue;
          if (bOff === 0 || bOff === 2) {
            s.drum('kick', { beat: b, vel: 0.28 });
          }
          s.drum('shaker', { beat: b + 0.5, vel: 0.20, pan: 0.14 });
          if (bOff === 1 || bOff === 3) {
            s.drum('sidestick', { beat: b, vel: 0.24, pan: -0.12 });
          }
        }
      }

      // === 効果音（SE） ===
      // S1 冒頭：紙をめくる音（柔らかい whoosh）
      s.fx('whoosh', { frame: 4, dur: 0.42, vel: 0.46 });

      // S2 付箋出現時の軽いクリック
      const s2_04 = plan.range('s2_04');
      s.fx('tick', { frame: s2_04.from + 24, vel: 0.26 });
      s.fx('tick', { frame: s2_04.from + 36, vel: 0.28 });

      // S3 見せ場："actual" で止める瞬間（BGM カット＋インパクト音）
      s.fx('tick', { frame: cues.actualUnderlineStart, vel: 0.26 });
      s.fx('thud', { frame: cues.actualStopFrame, vel: 0.52 });
      s.fx('click', { frame: cues.actualStopFrame, vel: 0.42 });

      // S4 エジソン3通の付箋出現時
      s.fx('whoosh', { frame: s4.from + 4, dur: 0.45, vel: 0.3 });
      s.fx('tick', { frame: s4.from + 28, vel: 0.24 });
      s.fx('tick', { frame: plan.range('s4_02').from + 14, vel: 0.24 });
      s.fx('tick', { frame: plan.range('s4_05').from + 14, vel: 0.24 });
      s.fx('pop', { frame: plan.range('s4_07').from + 40, vel: 0.3 });

      // S5 名札＆所蔵付箋
      s.fx('whoosh', { frame: s5.from + 4, dur: 0.4, vel: 0.28 });
      s.fx('tick', { frame: plan.range('s5_03').from + 12, vel: 0.24 });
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
