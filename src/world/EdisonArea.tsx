import { Easings, Group, Image, Rect, Span, Text, interpolate, useCurrentFrame } from '@celesta.studio/react';
import { COLORS, FONT, WORLD } from '../theme.ts';
import { StickyNote } from '../ui/StickyNote.tsx';
import type { VoiceBundle } from '../voice.ts';

export interface EdisonAreaProps {
  voice: VoiceBundle;
}

interface LetterCardProps {
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  dateLabel: string;
  recipient: string;
  docId: string;
  quoteBefore: string;
  quoteHighlight: string;
  quoteAfter: string;
  highlightStartFrame: number;
  /** 蛍光マーカー帯のY位置と高さ（テキストの行数に合わせてピタッと揃える） */
  markerY: number;
  markerHeight: number;
  /** 英文のすぐ真下に表示する和訳（3通目の手紙用） */
  jaTranslation?: {
    before: string;
    highlight: string;
    after: string;
    enterFrame: number;
  };
}

function LetterCard({
  x,
  y,
  width,
  height,
  rotation,
  dateLabel,
  recipient,
  docId,
  quoteBefore,
  quoteHighlight,
  quoteAfter,
  highlightStartFrame,
  markerY,
  markerHeight,
  jaTranslation,
}: LetterCardProps) {
  const frame = useCurrentFrame();
  const markProg = interpolate(
    frame,
    [highlightStartFrame, highlightStartFrame + 16],
    [0, 1],
    { easing: Easings.easeOutCubic, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const lift = interpolate(
    frame,
    [highlightStartFrame - 8, highlightStartFrame + 12],
    [0, 1],
    { easing: Easings.easeOutCubic, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const scale = 1 + lift * 0.035;

  const jaOpacity = jaTranslation
    ? interpolate(frame, [jaTranslation.enterFrame, jaTranslation.enterFrame + 12], [0, 1], {
        easing: Easings.easeOutCubic,
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  return (
    <Group x={x} y={y - lift * 8} rotation={rotation} scale={scale}>
      {/* ドロップシャドウ */}
      <Rect
        x={10 + lift * 6}
        y={14 + lift * 10}
        anchorX={0.5}
        anchorY={0.5}
        width={width}
        height={height}
        cornerRadius={4}
        fill="#00000068"
      />
      {/* 古紙テクスチャ（外側のグレー縁をクロップして紙本体だけ見せる） */}
      <Group x={-width / 2} y={-height / 2} clip={{ width, height, cornerRadius: 3 }}>
        <Image
          src="./assets/paper-1870s.jpg"
          x={-width * 0.08}
          y={-height * 0.06}
          width={width * 1.16}
          height={height * 1.12}
          fit="cover"
        />
      </Group>
      {/* 繊細な罫線枠 */}
      <Rect
        anchorX={0.5}
        anchorY={0.5}
        width={width - 28}
        height={height - 28}
        cornerRadius={2}
        fill="#00000000"
        stroke={{ paint: { type: 'solid', color: '#7D654844' }, width: 1.5 }}
      />
      {/* フォーカス時に英文のちょうど背後に引かれる蛍光マーカー帯 */}
      {markProg > 0 ? (
        <Rect
          x={-(width - 60) / 2}
          y={markerY}
          width={(width - 60) * markProg}
          height={markerHeight}
          cornerRadius={6}
          fill="#C8372D22"
        />
      ) : null}

      {/* 日付ヘッダー */}
      <Text
        x={0}
        y={-height / 2 + 48}
        anchorX={0.5}
        anchorY={0.5}
        fontFamily={FONT.mono}
        fontSize={16}
        fontWeight={700}
        color="#2E2014"
        style={{ align: 'center', letterSpacing: 1.4 }}
      >
        {dateLabel}
      </Text>
      <Text
        x={0}
        y={-height / 2 + 82}
        anchorX={0.5}
        anchorY={0.5}
        maxWidth={width - 56}
        fontFamily={FONT.latinSerif}
        fontSize={23}
        fontWeight={700}
        color="#18110B"
        style={{ align: 'center' }}
      >
        {recipient}
      </Text>
      {/* 区切り線 */}
      <Rect
        x={0}
        y={-height / 2 + 110}
        anchorX={0.5}
        anchorY={0.5}
        width={width - 96}
        height={1.5}
        fill="#5C473088"
      />
      {/* 一次資料引用文（パブリックドメイン・テキスト） */}
      <Text
        x={0}
        y={jaTranslation ? -26 : 10}
        anchorX={0.5}
        anchorY={0.5}
        maxWidth={width - 64}
        fontFamily={FONT.latinSerif}
        fontSize={29}
        color="#1A120C"
        style={{ align: 'center', lineHeight: 42 }}
      >
        {quoteBefore}
        <Span color="#A61F17" fontWeight={700}>
          {quoteHighlight}
        </Span>
        {quoteAfter}
      </Text>

      {/* 英文のすぐ真下に表示する和訳帯（3通目の手紙） */}
      {jaTranslation && jaOpacity > 0 ? (
        <Group x={0} y={108 + (1 - jaOpacity) * 10} opacity={jaOpacity}>
          <Rect
            anchorX={0.5}
            anchorY={0.5}
            width={width - 44}
            height={78}
            cornerRadius={8}
            fill="#1D1510EB"
            stroke={{ paint: { type: 'solid', color: '#D6B16A88' }, width: 1.5 }}
          />
          <Text
            anchorX={0.5}
            anchorY={0.5}
            maxWidth={width - 66}
            fontFamily={FONT.serif}
            fontSize={20}
            fontWeight={700}
            color="#F7F1E5"
            style={{ align: 'center', lineHeight: 28, lineBreak: 'phrase' }}
          >
            {jaTranslation.before}
            <Span color={COLORS.marisaAccent}>{jaTranslation.highlight}</Span>
            {jaTranslation.after}
          </Text>
        </Group>
      ) : null}

      {/* 下部の文書番号 */}
      <Text
        x={0}
        y={height / 2 - 40}
        anchorX={0.5}
        anchorY={0.5}
        fontFamily={FONT.mono}
        fontSize={15}
        fontWeight={600}
        color="#2E2014"
        style={{ align: 'center' }}
      >
        {docId}
      </Text>
    </Group>
  );
}

export function EdisonArea({ voice }: EdisonAreaProps) {
  const { plan } = voice;
  const s4 = plan.scene('s4');
  const s4_02 = plan.range('s4_02');
  const s4_05 = plan.range('s4_05');
  const s4_07 = plan.range('s4_07');
  const s5 = plan.scene('s5');

  const ed = WORLD.edison;

  return (
    <Group>
      {/* 1870年代マホガニー作業机（S6 ズームアウト時にも上下が途切れない縦幅） */}
      <Image
        src="./assets/desk-1870s.jpg"
        x={ed.deskX}
        y={-1200}
        width={ed.deskWidth}
        height={4600}
        fit="cover"
      />

      {/* 1通目：1877年5月10日 技術メモ (NS7704ZAQ) */}
      <LetterCard
        {...ed.letter1877}
        dateLabel="MAY 10, 1877"
        recipient="Thomas A. Edison — Technical Note"
        docId="Edison Papers · NS7704ZAQ"
        quoteBefore={'Notes on telegraph apparatus and '}
        quoteHighlight={'“bug traps”'}
        quoteAfter={' to catch recurring faults.'}
        highlightStartFrame={s4.from + 26}
        markerY={-54}
        markerHeight={128}
      />

      {/* 2通目：1878年3月 オートン宛て手紙 */}
      <LetterCard
        {...ed.letter1878Mar}
        dateLabel="MARCH 1878"
        recipient="Letter to William Orton"
        docId="Western Union · March 1878"
        quoteBefore={'Joking that he found a '}
        quoteHighlight={'“bug”'}
        quoteAfter={' in the telephone call apparatus.'}
        highlightStartFrame={s4_02.from + 12}
        markerY={-36}
        markerHeight={92}
      />

      {/* 3通目：1878年11月13日 プスカシュ宛て手紙 (LB003487) + 英文直下に和訳 */}
      <LetterCard
        {...ed.letter1878Nov}
        dateLabel="NOVEMBER 13, 1878"
        recipient="Letter to Theodore Puskas"
        docId="Edison Papers · LB003487"
        quoteBefore={''}
        quoteHighlight={'“Bugs”'}
        quoteAfter={'—as such little faults and difficulties are called—show themselves.'}
        highlightStartFrame={s4_05.from + 12}
        markerY={-90}
        markerHeight={128}
        jaTranslation={{
          before: '小さな欠陥や困難は、',
          highlight: '「バグ」',
          after: 'と呼ばれている',
          enterFrame: s4_05.from + 18,
        }}
      />

      {/* S4 付箋群（手紙に合わせて順次出現） */}
      <StickyNote
        x={ed.letter1877.x}
        y={ed.letter1877.y - ed.letter1877.height / 2 - 22}
        text="1877年のメモ：bug traps"
        enterFrame={s4.from + 28}
        exitFrame={s5.from - 6}
        rotation={-2.5}
        width={340}
        fontSize={22}
      />
      <StickyNote
        x={ed.letter1878Mar.x}
        y={ed.letter1878Mar.y - ed.letter1878Mar.height / 2 - 22}
        text="1878年3月の手紙"
        enterFrame={s4_02.from + 14}
        exitFrame={s5.from - 6}
        rotation={1.8}
        width={280}
        fontSize={22}
      />
      <StickyNote
        x={ed.letter1878Nov.x}
        y={ed.letter1878Nov.y - ed.letter1878Nov.height / 2 - 22}
        text="1878年11月の手紙"
        enterFrame={s4_05.from + 14}
        exitFrame={s5.from - 6}
        rotation={-1.6}
        width={290}
        fontSize={22}
      />
      <StickyNote
        x={ed.letter1878Nov.x + 12}
        y={ed.letter1878Nov.y + ed.letter1878Nov.height / 2 + 24}
        text="誰が最初に使ったかは不明"
        enterFrame={s4_07.from + 34}
        exitFrame={s5.from - 6}
        rotation={1.4}
        width={350}
        tone="alert"
        fontSize={22}
      />
    </Group>
  );
}
