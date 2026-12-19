import { Group, Span, Text, spring, useCurrentFrame } from '@celesta.studio/react';
import { SCRIPT, displayChunks } from '../script.ts';
import type { SpeakerId } from '../script.ts';
import { FONT, FPS, SAFE } from '../theme.ts';
import type { VoiceBundle } from '../voice.ts';

export interface DialogueSubProps {
  voice: VoiceBundle;
}

const CHUNKS_BY_ID = new Map(SCRIPT.map((l) => [l.id, displayChunks(l)]));

/** 字幕内で視覚的に目立たせる重要キーワード */
const HIGHLIGHTS = [
  '「バグ」',
  '「本物の」',
  '「証拠」',
  '「Mark II」',
  '「呼ばれている」',
  '「最初のバグ」',
  '「本物の虫だったバグ」',
  '本物の蛾',
  '本物の事例の第1号',
  '本物じゃないバグ',
  '70年越し',
  '70番のリレー',
  'エジソン',
  'グレース・ホッパー',
  'スミソニアン博物館',
  'スミソニアン',
  'Mark II',
  'バグ',
  '虫',
  '蛾',
  '洒落',
];

/**
 * 日本語の読みモーラ数に近い重みを計算する。
 * 漢字・数字はひらがなより発話時間が長いため、単純な文字数比による後半の遅れを防ぐ。
 */
function estimateMoraWeight(chunk: string): number {
  let weight = 0;
  for (const ch of chunk) {
    if (/[「」『』]/.test(ch)) {
      weight += 0.1;
    } else if (/[、。！？…]/.test(ch)) {
      weight += 1.6;
    } else if (/[0-9０-９]/.test(ch)) {
      weight += 2.2;
    } else if (/[\u4E00-\u9FFF]/.test(ch)) {
      weight += 2.1;
    } else if (/[A-Za-z]/.test(ch)) {
      weight += 1.1;
    } else if (/[ぁぃぅぇぉゃゅょァィゥェォャュョっッー]/.test(ch)) {
      weight += 0.65;
    } else {
      weight += 1.0;
    }
  }
  return Math.max(2.5, weight);
}

function renderHighlightedText(text: string, accentColor: string) {
  for (const kw of HIGHLIGHTS) {
    const idx = text.indexOf(kw);
    if (idx !== -1) {
      const before = text.slice(0, idx);
      const after = text.slice(idx + kw.length);
      return (
        <>
          {before}
          <Span color={accentColor}>{kw}</Span>
          {after}
        </>
      );
    }
  }
  return text;
}

/**
 * 画面中央揃え・枠なしの「言葉のみ」リッチ字幕。
 * - VOICEVOX の実発話区間（末尾無音パディング除外）＋モーラ推定重み＋2フレーム先行で、
 *   長めのセリフでも後半が遅れず音声にピタッと同期する。
 */
export function DialogueSub({ voice }: DialogueSubProps) {
  const frame = useCurrentFrame();
  const { plan, speechWindows } = voice;

  const active = plan.lines.find(
    (line) => frame >= line.from && frame < line.from + line.durationInFrames + 3,
  );
  if (!active) return null;

  const speaker = active.line.speaker as SpeakerId;
  const isZunda = speaker === 'zunda';

  const local = frame - active.from;
  const chunks = CHUNKS_BY_ID.get(active.id);
  let displayText = String(active.line.text);
  let chunkLocal = local;
  let chunkIndex = 0;

  if (chunks && chunks.length > 1) {
    const win = speechWindows.get(active.id);
    const speechStart = win ? win.startFrame : 0;
    // 末尾無音パディングを除外した実発話長を使う（未取得時は 88% で近似）
    const speechEnd = win
      ? Math.min(active.durationInFrames, win.endFrame)
      : Math.round(active.durationInFrames * 0.88);
    const speechSpan = Math.max(chunks.length * 4, speechEnd - speechStart);

    // 音声より 2 フレーム先行させて「遅れて見える」感覚をなくす
    const shifted = Math.max(0, local - speechStart + 2);

    const weights = chunks.map(estimateMoraWeight);
    const totalWeight = weights.reduce((a, b) => a + b, 0);
    let cursor = 0;
    for (let i = 0; i < chunks.length; i++) {
      const span = i === chunks.length - 1
        ? active.durationInFrames - cursor + 6
        : Math.round((weights[i] / totalWeight) * speechSpan);
      if (shifted < cursor + span || i === chunks.length - 1) {
        displayText = chunks[i];
        chunkLocal = Math.max(0, shifted - cursor);
        chunkIndex = i;
        break;
      }
      cursor += span;
    }
  }

  // キレのあるスプリング・ポップイン
  const pop = spring({
    frame: chunkLocal,
    fps: FPS,
    config: { stiffness: 440, damping: 19, mass: 0.68 },
  });
  const scale = 0.80 + 0.20 * pop;
  const dy = (1 - pop) * 16;
  const tiltDir = (active.index + chunkIndex) % 2 === 0 ? -1 : 1;
  const rotation = (1 - Math.min(1, pop)) * 2.0 * tiltDir;

  // 話者カラー：ずんだもん＝緑ベース / めたん＝赤紫ベース
  const fillColor = '#FFFFFF';
  const midStroke = isZunda ? '#2EA44F' : '#B8336A';
  const outerStroke = isZunda ? '#092410' : '#260717';
  const highlightColor = isZunda ? '#D9FF66' : '#FFD1E6';

  const content = renderHighlightedText(displayText, highlightColor);

  return (
    <Group x={SAFE.centerX} y={1476 + dy} scale={scale} rotation={rotation}>
      {/* 立体ドロップシャドウ層 */}
      <Text
        x={0}
        y={8}
        anchorX={0.5}
        anchorY={0.5}
        maxWidth={SAFE.width - 16}
        style={{
          fontFamily: FONT.sans,
          fontSize: 58,
          fontWeight: 900,
          lineHeight: 74,
          align: 'center',
          lineBreak: 'phrase',
          fill: { type: 'solid', color: '#00000090' },
          stroke: [{ paint: { type: 'solid', color: '#00000080' }, width: 24 }],
        }}
      >
        {displayText}
      </Text>
      {/* メイン二重縁取りテキスト */}
      <Text
        anchorX={0.5}
        anchorY={0.5}
        maxWidth={SAFE.width - 16}
        style={{
          fontFamily: FONT.sans,
          fontSize: 58,
          fontWeight: 900,
          lineHeight: 74,
          align: 'center',
          lineBreak: 'phrase',
          fill: { type: 'solid', color: fillColor },
          stroke: [
            { paint: { type: 'solid', color: outerStroke }, width: 24 },
            { paint: { type: 'solid', color: midStroke }, width: 14 },
          ],
        }}
      >
        {content}
      </Text>
    </Group>
  );
}
