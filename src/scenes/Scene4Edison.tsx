import { Easings, Group, Image, Rect, Span, Text, interpolate, spring, useCurrentFrame } from '@celesta.studio/react';
import { Circle, Line } from '@celesta.studio/shapes';
import { CANVAS, COLORS, FONT, FPS } from '../theme.ts';
import type { VoiceBundle } from '../voice.ts';

export interface SceneProps {
  voice: VoiceBundle;
}

interface DocSlide {
  year: string;
  dateLabel: string;
  recipient: string;
  docId: string;
  quoteBefore: string;
  quoteHighlight: string;
  quoteAfter: string;
  jaTranslation?: { before: string; highlight: string; after: string };
}

const DOCS: DocSlide[] = [
  {
    year: '1877',
    dateLabel: 'MAY 10, 1877',
    recipient: 'Thomas A. Edison — Technical Note',
    docId: 'Edison Papers · NS7704ZAQ',
    quoteBefore: 'Notes on telegraph apparatus and ',
    quoteHighlight: '“bug traps”',
    quoteAfter: ' to catch recurring faults.',
  },
  {
    year: '1878.03',
    dateLabel: 'MARCH 1878',
    recipient: 'Letter to William Orton',
    docId: 'Western Union · March 1878',
    quoteBefore: 'Joking that he found a ',
    quoteHighlight: '“bug”',
    quoteAfter: ' in the telephone call apparatus.',
  },
  {
    year: '1878.11',
    dateLabel: 'NOVEMBER 13, 1878',
    recipient: 'Letter to Theodore Puskas',
    docId: 'Edison Papers · LB003487',
    quoteBefore: '',
    quoteHighlight: '“Bugs”',
    quoteAfter: '—as such little faults and difficulties are called—show themselves.',
    jaTranslation: {
      before: '小さな欠陥や困難は、',
      highlight: '「バグ」',
      after: 'と呼ばれている',
    },
  },
];

/**
 * S4 Q. じゃあ誰が言い出した？（0:57–1:30）
 * 1) 70年高速巻き戻しタイムライン（1947 → 1877 の時間距離を視覚化）
 * 2) 1870年代の電信・電話実験室イラストを背景に、前景の古紙引用カード3通を奥行きパララックスで提示
 * 3) 最後の「誰が最初に言い出したかは分かっていない」で背景を落とし、余白に "ORIGIN: UNKNOWN" を静かに置く
 */
export function Scene4Edison({ voice }: SceneProps) {
  const frame = useCurrentFrame();
  const { plan } = voice;

  const s4 = plan.scene('s4');
  const s4_02 = plan.range('s4_02');
  const s4_05 = plan.range('s4_05');
  const s4_07 = plan.range('s4_07');

  const cx = CANVAS.width / 2;
  // Q3. カード退場 (s4.from + 50) に続いて 70年巻き戻しが大迫力で見えるタイミングに配置
  const rewindStart = s4.from + 38;
  const rewindEnd = s4.from + 82;
  const unknownStart = s4_07.from + 38;

  // Phase 1 (タイムライン巻き戻し) -> Phase 2 (実験室背景×前景カード) -> Phase 3 (ORIGIN: UNKNOWN)
  const toLab = interpolate(frame, [rewindEnd - 6, rewindEnd + 10], [0, 1], {
    easing: Easings.easeInOutCubic,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const toUnknown = interpolate(frame, [unknownStart, unknownStart + 14], [0, 1], {
    easing: Easings.easeOutCubic,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Phase 1: 1947 -> 1877 カウントダウン
  const rewindProg = interpolate(frame, [rewindStart, rewindEnd - 4], [0, 1], {
    easing: Easings.easeInOutExpo,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const displayYear = Math.round(1947 - rewindProg * 70);

  // Phase 2: 今どの手紙を表示しているか (0, 1, 2)
  const activeIdx = frame >= s4_05.from - 4 ? 2 : (frame >= s4_02.from - 4 ? 1 : 0);
  const docStartFrame = activeIdx === 2 ? s4_05.from - 4 : (activeIdx === 1 ? s4_02.from - 4 : rewindEnd - 4);
  const docPop = spring({
    frame: Math.max(0, frame - docStartFrame),
    fps: FPS,
    config: { stiffness: 260, damping: 24 },
  });

  // 背景実験室の緩やかなパララックス（手紙切替に合わせて少しだけ奥行き移動）
  const bgShiftX = interpolate(
    frame,
    [rewindEnd, s4_02.from, s4_05.from, unknownStart],
    [40, 0, -40, -60],
    { easing: Easings.easeInOutQuad, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const bgScale = interpolate(frame, [rewindEnd, unknownStart], [1.08, 1.16], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const doc = DOCS[activeIdx];
  const cardW = 760;
  const cardH = doc.jaTranslation ? 760 : 660;

  return (
    <Group>
      {/* === Phase 1: 70年高速巻き戻しタイムライン === */}
      {toLab < 1 ? (
        <Group opacity={1 - toLab}>
          <Rect width={CANVAS.width} height={CANVAS.height} fill="#100C09" />

          {/* 縦に流れる年代目盛り */}
          {Array.from({ length: 12 }, (_, i) => {
            const yr = 1950 - i * 10;
            const offset = (yr - (1947 - rewindProg * 70)) * 28;
            const py = 760 + offset;
            if (py < 80 || py > 1360) return null;
            return (
              <Group key={yr} y={py} opacity={Math.max(0.12, 1 - Math.abs(offset) / 480)}>
                <Line x1={160} y1={0} x2={920} y2={0} stroke="#D6B16A44" strokeWidth={2} />
                <Text x={140} y={0} anchorX={1} anchorY={0.5} fontFamily={FONT.mono} fontSize={24} color="#D6B16A88">
                  {String(yr)}
                </Text>
              </Group>
            );
          })}

          {/* 中央の大年号カウンター */}
          <Group x={cx} y={760}>
            <Rect anchorX={0.5} anchorY={0.5} width={620} height={240} cornerRadius={16} fill="#140F0CEB" stroke={{ paint: { type: 'solid', color: '#D6B16A' }, width: 3 }} />
            <Text x={0} y={-76} anchorX={0.5} anchorY={0.5} fontFamily={FONT.mono} fontSize={24} fontWeight={700} color="#D6B16A" style={{ align: 'center', letterSpacing: 6 }}>
              REWIND · -70 YEARS
            </Text>
            <Text x={0} y={24} anchorX={0.5} anchorY={0.5} fontFamily={FONT.latinSerif} fontSize={148} fontWeight={700} color="#FAF0D7" style={{ align: 'center', letterSpacing: 8 }}>
              {String(displayYear)}
            </Text>
          </Group>
        </Group>
      ) : null}

      {/* === Phase 2: 1870年代実験室背景 × 前景パララックス引用カード === */}
      {toLab > 0 && toUnknown < 1 ? (
        <Group opacity={toLab * (1 - toUnknown)}>
          {/* 背景：1870年代の電信機・初期電話の実験室（映画的ボケ＆パララックス） */}
          <Group x={cx + bgShiftX} y={CANVAS.height / 2} scale={bgScale}>
            <Image
              src="./assets/edison-lab-1870s.jpg"
              anchorX={0.5}
              anchorY={0.5}
              width={CANVAS.width}
              height={CANVAS.height}
              fit="cover"
            />
          </Group>
          {/* 前景カードを読みやすくするシネマティック暗幕（背景の電球・電話機が雰囲気として透ける） */}
          <Rect width={CANVAS.width} height={CANVAS.height} fill="#120C0798" />

          {/* 上部：ミニ年表インジケーター（1877 ─ 1878.03 ─ 1878.11） */}
          <Group x={cx} y={208}>
            <Line x1={-260} y1={0} x2={260} y2={0} stroke="#D6B16A66" strokeWidth={3} />
            {DOCS.map((d, idx) => {
              const px = -260 + idx * 260;
              const isActive = idx === activeIdx;
              const isPast = idx <= activeIdx;
              return (
                <Group key={d.year} x={px} y={0}>
                  <Circle
                    anchorX={0.5}
                    anchorY={0.5}
                    radius={isActive ? 14 : 9}
                    fill={isActive ? '#F0B94B' : (isPast ? '#C89B4B' : '#3A2E24')}
                    stroke="#FAF0D7"
                    strokeWidth={isActive ? 3 : 1.5}
                  />
                  <Text
                    x={0}
                    y={-32}
                    anchorX={0.5}
                    anchorY={0.5}
                    fontFamily={FONT.mono}
                    fontSize={isActive ? 24 : 20}
                    fontWeight={700}
                    color={isActive ? '#F5D88E' : '#C8B8A288'}
                    style={{ align: 'center' }}
                  >
                    {d.year}
                  </Text>
                </Group>
              );
            })}
          </Group>

          {/* 前景：古紙引用カード（奥行きのあるドロップシャドウ＋静かな提示） */}
          <Group
            x={cx}
            y={710 + (1 - docPop) * 34}
            scale={0.94 + 0.06 * docPop}
            opacity={Math.min(1, docPop)}
          >
            <Rect x={14} y={22} anchorX={0.5} anchorY={0.5} width={cardW} height={cardH} cornerRadius={8} fill="#00000088" />
            <Group x={-cardW / 2} y={-cardH / 2} clip={{ width: cardW, height: cardH, cornerRadius: 6 }}>
              <Image
                src="./assets/paper-1870s.jpg"
                x={-cardW * 0.08}
                y={-cardH * 0.06}
                width={cardW * 1.16}
                height={cardH * 1.12}
                fit="cover"
              />
            </Group>
            <Rect
              anchorX={0.5}
              anchorY={0.5}
              width={cardW - 36}
              height={cardH - 36}
              cornerRadius={4}
              fill="#00000000"
              stroke={{ paint: { type: 'solid', color: '#7D654855' }, width: 2 }}
            />

            {/* 日付・宛先 */}
            <Text x={0} y={-cardH / 2 + 64} anchorX={0.5} anchorY={0.5} fontFamily={FONT.mono} fontSize={22} fontWeight={700} color="#5C4026" style={{ align: 'center', letterSpacing: 2 }}>
              {doc.dateLabel}
            </Text>
            <Text x={0} y={-cardH / 2 + 112} anchorX={0.5} anchorY={0.5} maxWidth={cardW - 80} fontFamily={FONT.latinSerif} fontSize={34} fontWeight={700} color="#18110B" style={{ align: 'center' }}>
              {doc.recipient}
            </Text>
            <Rect x={0} y={-cardH / 2 + 150} anchorX={0.5} anchorY={0.5} width={cardW - 140} height={2} fill="#6E523666" />

            {/* 英文引用 */}
            <Text
              x={0}
              y={doc.jaTranslation ? -42 : 12}
              anchorX={0.5}
              anchorY={0.5}
              maxWidth={cardW - 96}
              fontFamily={FONT.latinSerif}
              fontSize={44}
              color="#1A120C"
              style={{ align: 'center', lineHeight: 62 }}
            >
              {doc.quoteBefore}
              <Span color="#B01E17" fontWeight={700}>
                {doc.quoteHighlight}
              </Span>
              {doc.quoteAfter}
            </Text>

            {/* 3通目：英文のすぐ真下に和訳帯 */}
            {doc.jaTranslation ? (
              <Group x={0} y={168}>
                <Rect anchorX={0.5} anchorY={0.5} width={cardW - 80} height={116} cornerRadius={10} fill="#1C140EEB" stroke={{ paint: { type: 'solid', color: '#D6B16A88' }, width: 2 }} />
                <Text anchorX={0.5} anchorY={0.5} maxWidth={cardW - 120} fontFamily={FONT.serif} fontSize={32} fontWeight={700} color="#FAF3E6" style={{ align: 'center', lineHeight: 44, lineBreak: 'phrase' }}>
                  {doc.jaTranslation.before}
                  <Span color={COLORS.marisaAccent}>{doc.jaTranslation.highlight}</Span>
                  {doc.jaTranslation.after}
                </Text>
              </Group>
            ) : null}

            {/* 下部の文書番号 */}
            <Text x={0} y={cardH / 2 - 48} anchorX={0.5} anchorY={0.5} fontFamily={FONT.mono} fontSize={20} fontWeight={600} color="#4A3624" style={{ align: 'center' }}>
              {doc.docId}
            </Text>
          </Group>
        </Group>
      ) : null}

      {/* === Phase 3: ミニマル余白の「静」 — ORIGIN: UNKNOWN === */}
      {toUnknown > 0 ? (
        <Group opacity={toUnknown}>
          <Rect width={CANVAS.width} height={CANVAS.height} fill="#0E0B09" />
          <Group x={cx} y={700}>
            <Text x={0} y={-110} anchorX={0.5} anchorY={0.5} fontFamily={FONT.mono} fontSize={24} fontWeight={600} color="#D6B16A" style={{ align: 'center', letterSpacing: 6 }}>
              FIRST USAGE
            </Text>
            <Text x={0} y={-12} anchorX={0.5} anchorY={0.5} fontFamily={FONT.latinSerif} fontSize={108} fontWeight={700} color="#FAF0D7" style={{ align: 'center', letterSpacing: 6 }}>
              UNKNOWN
            </Text>
            <Rect x={0} y={72} anchorX={0.5} anchorY={0.5} width={220} height={3} fill={COLORS.accentRed} />
            <Text x={0} y={142} anchorX={0.5} anchorY={0.5} fontFamily={FONT.serif} fontSize={44} fontWeight={700} color="#E8DCC8" style={{ align: 'center' }}>
              誰が最初に使ったかは、不明
            </Text>
          </Group>
        </Group>
      ) : null}
    </Group>
  );
}
