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
 * ハイテンポ（BPM 136）で楽しく駆け抜けるメジャー・ポップ BGM。
 * - 無音ブレイクなしで最初から最後まで軽快に流しっぱなし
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
  const r = (id: string) => plan.range(id);

  return defineScore(
    { fps: FPS, durationInFrames: totalFrames, seed: 20261221 },
    (s) => {
      s.master({ gain: 0.88, fadeOut: 0.4, reverb: 0.12 });

      // カメラのスナップパン
      for (const snap of cameraSnaps(voice)) {
        const strength = Math.min(1, snap.travel / 1400);
        s.fx('whoosh', {
          frame: Math.max(0, snap.from - 2),
          dur: Math.max(0.22, Math.min(0.5, (snap.to - snap.from) / FPS * 0.7)),
          vel: 0.28 + 0.30 * strength,
          gain: 0.85,
        });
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

      // S1 冒頭：日誌がスッと現れる
      s.fx('whoosh', { frame: 2, dur: 0.4, vel: 0.38 });
      s.fx('pop', { frame: 8, vel: 0.28 });

      // S2：蛾の発見 → きらり（通知音風の ding は削除）
      s.fx('sparkle', { frame: r('s2_02').from + 18, dur: 0.65, vel: 0.32 });
      // 付箋（15:45 / Relay #70）
      s.fx('pop', { frame: r('s2_04').from + 24, vel: 0.34 });
      s.fx('pop', { frame: r('s2_04').from + 36, vel: 0.36, pitch: 3 });

      // ずんだもんのツッコミ
      for (const id of ['s2_03', 's3_05', 's4_03']) {
        s.fx('boing', { frame: r(id).from + 1, vel: 0.26 });
      }
      s.fx('tick', { frame: r('s3_03').from + 2, vel: 0.28 });

      // S3 見せ場："actual" 停止の瞬間（BGM は止めずに thud/click でアクセント）
      s.fx('tick', { frame: cues.actualUnderlineStart, vel: 0.28 });
      s.fx('thud', { frame: cues.actualStopFrame, vel: 0.64 });
      s.fx('click', { frame: cues.actualStopFrame, vel: 0.48 });
      s.fx('pop', { frame: r('s3_06').from + 12, vel: 0.34 });
      s.fx('pop', { frame: r('s3_07').from + 4, vel: 0.36, pitch: 3 });

      // S4 エジソン：付箋と和訳帯（1:26 の ding は削除）
      s.fx('pop', { frame: plan.scene('s4').from + 28, vel: 0.32 });
      s.fx('pop', { frame: r('s4_02').from + 12, vel: 0.32 });
      s.fx('pop', { frame: r('s4_05').from + 12, vel: 0.32 });
      s.fx('pop', { frame: r('s4_07').from + 36, vel: 0.32, pitch: -2 });

      // S5 名札・所蔵付箋
      s.fx('pop', { frame: r('s5_03').from + 9, vel: 0.34 });

      // S6 結論
      s.fx('sparkle', { frame: r('s6_02').from + 6, dur: 0.85, vel: 0.34 });
      s.fx('chime', { frame: r('s6_03').from + 4, vel: 0.30 });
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
