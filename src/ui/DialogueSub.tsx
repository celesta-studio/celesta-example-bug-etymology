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
 * - ずんだもん：緑ベース（白文字＋鮮やか緑＋深緑の二重縁取り＋ライム強調）
 * - 四国めたん：赤紫ベース（白文字＋赤紫＋深ワインの二重縁取り＋ローズ強調）
 * 短文チャンク切り替えごとにキレのあるスプリングポップイン＆微傾きバウンスを入れる。
 */
export function DialogueSub({ voice }: DialogueSubProps) {
  const frame = useCurrentFrame();
  const { plan } = voice;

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
    const weights = chunks.map((c) => Math.max(4, c.length));
    const totalWeight = weights.reduce((a, b) => a + b, 0);
    let cursor = 0;
    for (let i = 0; i < chunks.length; i++) {
      const span = i === chunks.length - 1
        ? active.durationInFrames - cursor + 4
        : Math.round((weights[i] / totalWeight) * active.durationInFrames);
      if (local < cursor + span || i === chunks.length - 1) {
        displayText = chunks[i];
        chunkLocal = Math.max(0, local - cursor);
        chunkIndex = i;
        break;
      }
      cursor += span;
    }
  }

  // キレのあるスプリング・ポップイン（少しオーバーシュートして止まる）
  const pop = spring({
    frame: chunkLocal,
    fps: FPS,
    config: { stiffness: 420, damping: 18, mass: 0.7 },
  });
  const scale = 0.78 + 0.22 * pop;
  const dy = (1 - pop) * 18;
  const tiltDir = (active.index + chunkIndex) % 2 === 0 ? -1 : 1;
  const rotation = (1 - Math.min(1, pop)) * 2.2 * tiltDir;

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
