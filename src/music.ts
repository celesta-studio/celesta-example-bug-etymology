import { defineScore } from '@celesta-plugin/score';
import type { Score } from '@celesta-plugin/score';
import { cue, withinChunk } from './voice.ts';
import { SCENE_META } from './script.ts';
import type { SceneId } from './script.ts';
import { relayTiming } from './relayTiming.ts';
import { FPS } from './theme.ts';
import { Q_CARD } from './ui/QTag.tsx';
import type { VoiceBundle } from './voice.ts';

let cachedScore: Score | null = null;
let cachedSfx: Score | null = null;

/**
 * ハイテンポ（BPM 136）で楽しく駆け抜けるメジャー・ポップ BGM。
 * - 音量は voice.ts で外部音源と共通制御
 * - 8小節展開（Fmaj7 → G7 → Em7 → Am7 → Dm7 → G7 → Cmaj7 → C7）＋ A/B セクション構成
 * - 跳ねるマリンバ＋キラキラしたグロッケン＋軽快な EP カッティング＋弾むベース＋ポップドラム＆フィルイン
 */
export async function prepareMusic(voice: VoiceBundle): Promise<Score> {
  const { plan } = voice;
  const totalFrames = plan.durationInFrames;
  const s4 = plan.scene('s4');
  const s5 = plan.scene('s5');

  const bpm = 136;
  const framesPerBeat = (60 / bpm) * FPS;
  const totalBeats = Math.ceil(totalFrames / framesPerBeat);

  const inEdisonEra = (beat: number): boolean => {
    const f = beat * framesPerBeat;
    return f >= s4.from && f < s5.from;
  };

  const score = defineScore(
    { fps: FPS, durationInFrames: totalFrames, seed: 20261222 },
    (s) => {
      s.tempo({ bpm, beatsPerBar: 4 });
      s.master({ gain: 0.94, fadeIn: 0.2, fadeOut: 1.6, reverb: 0.20 });

      // 明るくキラキラしたハイテンポ・ポップ編成
      s.program('marimba', 'marimba', { gain: 0.48, pan: -0.16, reverb: 0.16, bright: 0.80 });
      s.program('keys', 'keys', { gain: 0.32, pan: 0.18, reverb: 0.22, bright: 0.72 });
      s.program('ep', 'ep', { gain: 0.34, pan: 0.08, reverb: 0.22, bright: 0.65 });
      s.program('glock', 'glock', { gain: 0.26, pan: 0.26, reverb: 0.34, bright: 0.85 });
      s.program('pluck', 'pluck', { gain: 0.40, pan: -0.20, reverb: 0.18, bright: 0.76 });
      s.program('bass', 'bass', { gain: 0.50, reverb: 0.05, bright: 0.46 });

      // 8小節の王道ハッピー・ポップ進行（4小節ループの飽きをなくす）
      const chords8: string[][] = [
        ['F3', 'A3', 'C4', 'E4'],  // Fmaj7
        ['G3', 'B3', 'D4', 'F4'],  // G7
        ['E3', 'G3', 'B3', 'D4'],  // Em7
        ['A3', 'C4', 'E4', 'G4'],  // Am7
        ['D3', 'F3', 'A3', 'C4'],  // Dm7
        ['G3', 'B3', 'D4', 'F4'],  // G7
        ['C3', 'E3', 'G3', 'B3'],  // Cmaj7
        ['C3', 'E3', 'G3', 'Bb3'], // C7 (次ループの Fmaj7 へワクワク繋ぐ！)
      ];
      const bassLow = ['F2', 'G2', 'E2', 'A2', 'D2', 'G2', 'C2', 'C2'];
      const bassHi  = ['F3', 'G3', 'E3', 'A3', 'D3', 'G3', 'C3', 'G2'];

      // A セクション：キャッチーで跳ねるシンコペーション・メロディ
      const melodyA: string[][] = [
        ['A5', 'G5', 'E5', 'C5', 'D5', 'E5', 'G5', 'A5'],
        ['B5', 'A5', 'G5', 'D5', 'E5', 'G5', 'A5', 'G5'],
        ['G5', 'E5', 'B4', 'D5', 'E5', 'G5', 'B5', 'A5'],
        ['C6', 'B5', 'A5', 'E5', 'G5', 'E5', 'D5', 'C5'],
        ['F5', 'A5', 'C6', 'A5', 'G5', 'F5', 'E5', 'D5'],
        ['G5', 'B5', 'D6', 'B5', 'A5', 'G5', 'F5', 'D5'],
        ['E5', 'G5', 'C6', 'G5', 'A5', 'G5', 'E5', 'C5'],
        ['E5', 'G5', 'Bb5', 'A5', 'G5', 'E5', 'D5', 'C5'],
      ];

      // B セクション：少し高音で盛り上がるキラキラ・メロディ
      const glockB: string[][] = [
        ['C6', 'A5', 'G5', 'E5'],
        ['D6', 'B5', 'A5', 'G5'],
        ['B5', 'G5', 'E5', 'G5'],
        ['C6', 'A5', 'E5', 'G5'],
        ['A5', 'F5', 'D5', 'F5'],
        ['B5', 'G5', 'D5', 'G5'],
        ['C6', 'G5', 'E5', 'G5'],
        ['C6', 'Bb5', 'G5', 'E5'],
      ];

      for (let bar = 0; bar * 4 < totalBeats; bar++) {
        const barBeat = bar * 4;
        const barFrame = barBeat * framesPerBeat;
        if (barFrame >= totalFrames - FPS) break;

        const idx = bar % 8;
        const isSectionB = Math.floor(bar / 8) % 2 === 1;
        const isVintage = inEdisonEra(barBeat);
        const chord = chords8[idx];

        // 弾むオクターブベース（ディスコ／シティポップ風の楽しいグルーヴ）
        s.note('bass', bassLow[idx], { beat: barBeat, beats: 0.45, vel: 0.58 });
        s.note('bass', bassHi[idx],  { beat: barBeat + 0.5, beats: 0.40, vel: 0.42 });
        s.note('bass', bassLow[idx], { beat: barBeat + 1.5, beats: 0.45, vel: 0.50 });
        s.note('bass', bassLow[idx], { beat: barBeat + 2.0, beats: 0.45, vel: 0.56 });
        s.note('bass', bassHi[idx],  { beat: barBeat + 2.5, beats: 0.40, vel: 0.42 });
        s.note('bass', bassHi[idx],  { beat: barBeat + 3.5, beats: 0.40, vel: 0.44 });

        // 軽快な EP コードカッティング（裏拍を効かせて跳ねさせる）
        s.chord('ep', chord, { beat: barBeat, beats: 0.75, vel: 0.42 });
        s.chord('ep', chord, { beat: barBeat + 1.5, beats: 0.75, vel: 0.36 });
        s.chord('ep', chord, { beat: barBeat + 2.5, beats: 0.90, vel: 0.40 });

        // 主旋律：通常は跳ねる marimba、1870年代はチャーミングな pluck
        const leadTrack = isVintage ? 'pluck' : 'marimba';
        const mel = melodyA[idx];
        const activeSteps = isSectionB ? [0, 1, 3, 4, 6, 7] : [0, 2, 3, 5, 6];
        for (const step of activeSteps) {
          const b = barBeat + step * 0.5;
          if (b * framesPerBeat >= totalFrames - 10) break;
          s.note(leadTrack, mel[step], {
            beat: b,
            beats: 0.36,
            vel: step === 0 || step === 3 ? 0.52 : 0.36,
          });
        }

        // B セクションではキラキラした glock & keys のカウンターメロディを追加
        if (isSectionB) {
          const gm = glockB[idx];
          for (let q = 0; q < 4; q++) {
            const b = barBeat + q;
            if (b * framesPerBeat >= totalFrames - 10) break;
            if (q === 0 || q === 2) {
              s.note('glock', gm[q], { beat: b, beats: 0.6, vel: 0.32 });
            } else {
              s.note('keys', gm[q], { beat: b + 0.5, beats: 0.4, vel: 0.28 });
            }
          }
        }

        // 楽しいハイテンポ・ポップドラム（四つ打ちキック＋軽快クラップ＋裏拍ハット＋4小節ごとのフィル）
        for (let bOff = 0; bOff < 4; bOff++) {
          const b = barBeat + bOff;
          if (b * framesPerBeat >= totalFrames - 10) break;
          s.drum('kick', { beat: b, vel: bOff === 0 || bOff === 2 ? 0.44 : 0.34 });
          if (bOff === 1 || bOff === 3) {
            s.drum('clap', { beat: b, vel: 0.28, pan: -0.08 });
          }
          s.drum('hat', { beat: b + 0.5, vel: 0.26, pan: 0.16 });
          if (isSectionB) {
            s.drum('shaker', { beat: b + 0.25, vel: 0.14, pan: -0.18 });
            s.drum('shaker', { beat: b + 0.75, vel: 0.16, pan: 0.18 });
          }
        }

        // 4小節・8小節の末尾に小気味よいフィルインを入れてワクワク感を演出
        if (idx === 3 || idx === 7) {
          if ((barBeat + 3.75) * framesPerBeat < totalFrames - 10) {
            s.drum('snare', { beat: barBeat + 3.25, vel: 0.24 });
            s.drum('snare', { beat: barBeat + 3.5, vel: 0.30 });
            s.drum('tom', { beat: barBeat + 3.75, vel: 0.32, pitch: 2 });
          }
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
 * （通知音のように聞こえる ding は全面的に削除済み）
 */
function defineSfx(voice: VoiceBundle): Score {
  const { plan, cues } = voice;
  const totalFrames = plan.durationInFrames;

  return defineScore(
    { fps: FPS, durationInFrames: totalFrames, seed: 20261221 },
    (s) => {
      s.master({ gain: 0.88, fadeOut: 0.4, reverb: 0.12 });

      // 紙を送るカットにのみ短い擦過音を付ける。
      const at = (id: string, part = 0) => cue(voice, id, part);
      for (const frame of [
        at('s1_03') - 3, at('s2_04') - 5, at('s3_07'),
        at('s4_01', 1), at('s4_02'), at('s4_05'),
        at('s5_01', 1) - 10, at('s5_03'), at('s5_03', 1) - 8, at('s5_04', 3),
        withinChunk(voice, 's6_02', 2, 0.49),
      ]) {
        s.fx('whoosh', { frame, dur: 0.28, vel: 0.31, pitch: -4 });
      }

      // Q. カード
      for (const sc of plan.scenes) {
        const meta = SCENE_META[sc.id as SceneId];
        if (!meta?.qTag) continue;
        const land = sc.from + Q_CARD.landFrame;
        s.fx('thud', { frame: land, vel: 0.38, gain: 0.8 });
        s.fx('click', { frame: land + 1, vel: 0.28 });
        const chars = Array.from(`${meta.qTag}`);
        s.ticks(
          chars.map((_, i) => ({ frame: sc.from + Q_CARD.typeStart + i * Q_CARD.framesPerChar })),
          { sound: 'click', vary: 0.5, vel: 0.28, pan: 0.1 },
        );
        s.fx('whoosh', { frame: sc.from + Q_CARD.exitStart - 1, dur: 0.24, vel: 0.24 });
      }

      // 寄りと着地。台詞の途中で起きるカットも、字幕の読み出しを基準にする。
      for (const frame of [
        at('s1_01', 1), at('s1_02', 1), at('s1_03', 2),
        at('s2_01', 2), at('s2_02', 1), at('s2_04', 1),
        at('s3_06', 1), at('s4_01', 3), at('s4_07', 4),
        at('s5_02', 3), at('s5_03', 2), at('s5_04', 3),
        at('s6_02', 2), at('s6_03'),
      ]) {
        s.fx('thud', { frame: frame + 3, vel: 0.40 });
      }
      // コイルの通電から接点が閉じるまでの間を取る。
      s.fx('click', { frame: at('s2_01', 3) + relayTiming.strike, vel: 0.45 });
      s.ticks(relayTiming.bank.map(t => at('s2_01', 4) + t), { sound: 'click', vel: 0.33 });
      s.fx('pop', { frame: at('s2_04', 2) + 4, vel: 0.3 });
      s.fx('pop', { frame: withinChunk(voice, 's2_04', 2, 0.49) + 4, vel: 0.32, pitch: 3 });
      for (const frame of [at('s2_03', 1), at('s3_05'), at('s4_03')]) {
        s.fx('boing', { frame: frame + 1, vel: 0.22 });
      }

      s.ticks(relayTiming.attempts.map(t => at('s3_05', 1) + t), { sound: 'click', vel: 0.35, pitch: -7 });
      s.fx('tick', { frame: cues.actualUnderlineStart + 18, vel: 0.28 });
      s.fx('thud', { frame: cues.actualStopFrame, vel: 0.62 });
      s.fx('click', { frame: cues.actualStopFrame, vel: 0.43 });
      s.fx('tick', { frame: at('s3_04', 1), vel: 0.32 });

      // 年代の目盛りを通過する刻みと、図面から引用文への切り替え。
      const rewind = plan.scene('s4').from;
      const span = at('s4_01', 1) - rewind;
      s.ticks([0.18, 0.31, 0.38, 0.43, 0.47, 0.51, 0.56, 0.63, 0.77].map(t => rewind + span * t),
        { sound: 'tick', vel: 0.28, pitch: -5, vary: 1 });
      s.fx('whoosh', { frame: at('s4_01', 2) + 8, dur: 0.24, vel: 0.29, pitch: 2 });
      s.fx('click', { frame: at('s4_02', 2) + 2, vel: 0.32 });
      s.fx('doubleclick', { frame: at('s4_02', 3), vel: 0.32 });
      s.fx('tick', { frame: at('s4_04', 2) + 2, vel: 0.36 });
      s.fx('thud', { frame: at('s4_06') + 7, vel: 0.41 });
      s.ticks(Array.from('Grace Hopper', (_, i) => at('s5_01', 1) + 8 + i * 2).filter((_, i) => i !== 5),
        { sound: 'click', vel: 0.24, vary: 0.5 });
      s.fx('ding', { frame: at('s5_01', 1) + 32, vel: 0.17 });
      s.fx('doubleclick', { frame: at('s5_02', 1) + 5, vel: 0.32, pitch: -5 });
      s.fx('tick', { frame: at('s5_03', 3), vel: 0.28 });
      s.fx('click', { frame: at('s5_04'), vel: 0.33 });
      s.fx('thud', { frame: at('s5_04', 1) + 17, vel: 0.52 });
      s.fx('whoosh', { frame: at('s5_04', 3) + 17, dur: 0.29, vel: 0.3 });
      s.fx('doubleclick', { frame: at('s6_04', 2) + 18, vel: 0.34, pitch: -8 });
      s.fx('sparkle', { frame: at('s6_02'), dur: 0.68, vel: 0.3 });
      s.fx('click', { frame: at('s6_04', 3) + 3, vel: 0.29 });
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
