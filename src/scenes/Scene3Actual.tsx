import { Easings, Group, Image, Rect, Span, Text, interpolate, spring, useCurrentFrame } from '@celesta.studio/react';
import { Arrow, Line, Path, parseSvgPath } from '@celesta.studio/shapes';
import { CANVAS, COLORS, FONT, FPS, WORLD } from '../theme.ts';
import type { VoiceBundle } from '../voice.ts';

export interface SceneProps {
  voice: VoiceBundle;
}

const HAND_CIRCLE_ACTUAL = parseSvgPath(
  'M -56 -16 C -52 -32, 50 -34, 58 -12 C 64 12, 46 28, -4 26 C -54 24, -64 4, -50 -18',
);

/**
 * S3 Q. “actual” って？（0:31–0:57）※最大の見せ場
 * 1) 前半：日誌の手書き文へグイッと寄りながら1語ずつ赤下線 → "actual" 停止の瞬間に 3.25x 大拡大＋シェイク＋手書き赤丸＋暗転スポットライト＋特大 "actual ＝「本物の」"
 * 2) 後半：2カラムミニマル対比図解（動き・浮遊・矢印スイープ付き）で視覚的に納得させる
 */
export function Scene3Actual({ voice }: SceneProps) {
  const frame = useCurrentFrame();
  const { plan, cues } = voice;

  const s3 = plan.scene('s3');
  const s3_05 = plan.range('s3_05');
  const s3_06 = plan.range('s3_06');
  const s3_07 = plan.range('s3_07');

  const cx = CANVAS.width / 2;
  const lbW = 980;
  const lbH = 775;
  const firstWord = WORLD.logbook.wordsNorm[0];
  const actualWord = WORLD.logbook.wordsNorm[1];

  const toDiagram = interpolate(frame, [s3_05.from - 4, s3_05.from + 10], [0, 1], {
    easing: Easings.easeOutExpo,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // 下線進行
  const underlineSpan = Math.max(12, cues.actualStopFrame - cues.actualUnderlineStart);
  const firstProg = interpolate(
    frame,
    [cues.actualUnderlineStart, cues.actualUnderlineStart + underlineSpan * 0.42],
    [0, 1],
    { easing: Easings.easeOutCubic, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const actualProg = interpolate(
    frame,
    [cues.actualUnderlineStart + underlineSpan * 0.48, cues.actualStopFrame],
    [0, 1],
    { easing: Easings.easeOutCubic, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  // 前半のダイナミックな寄り（1.26x -> 2.18x -> actualStopFrame で 3.28x へ一気に！）
  const approach = interpolate(frame, [s3.from, cues.actualStopFrame - 4], [0, 1], {
    easing: Easings.easeInOutQuad,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const hit = interpolate(frame, [cues.actualStopFrame - 2, cues.actualStopFrame + 10], [0, 1], {
    easing: Easings.easeOutExpo,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // 発見瞬間のインパクトシェイク
  const dHit = frame - cues.actualStopFrame;
  const shakeX = dHit >= 0 && dHit < 14 ? Math.sin(frame * 3.1) * (1 - dHit / 14) * 14 : 0;
  const shakeY = dHit >= 0 && dHit < 14 ? Math.cos(frame * 3.7) * (1 - dHit / 14) * 11 : 0;

  const sentenceOx = (0.44 - 0.5) * lbW;
  const sentenceOy = (0.71 - 0.5) * lbH;
  const actualOx = (0.293 - 0.5) * lbW;
  const actualOy = (0.728 - 0.5) * lbH;

  const zoom = 1.26 + approach * 0.92 + hit * 1.12;
  const focusOx = approach * sentenceOx + hit * (actualOx - sentenceOx);
  const focusOy = approach * sentenceOy + hit * (actualOy - sentenceOy);
  const rot = -approach * 1.0 + hit * 1.6 + Math.sin((frame / FPS) * 1.1) * 0.35;

  // Part C 図解の生き生きした動き
  const leftCardPop = frame >= s3_05.from + 2
    ? spring({ frame: frame - (s3_05.from + 2), fps: FPS, config: { stiffness: 300, damping: 20 } })
    : 0;
  const rightCardPop = frame >= s3_07.from - 6
    ? spring({ frame: frame - (s3_07.from - 6), fps: FPS, config: { stiffness: 300, damping: 20 } })
    : 0;
  const metaHighlight = interpolate(frame, [s3_06.from + 6, s3_06.from + 18], [0, 1], {
    easing: Easings.easeOutCubic,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const floatLeft = Math.sin((frame / FPS) * 2.0) * 6;
  const floatRight = Math.cos((frame / FPS) * 2.0) * 6;

  return (
    <Group>
      {/* === Part A & B: ダイナミック寄り → "actual" スポットライト切り抜き === */}
      {toDiagram < 1 ? (
        <Group x={shakeX} y={shakeY} opacity={1 - toDiagram}>
          <Rect width={CANVAS.width} height={CANVAS.height} fill="#14100C" />

          <Group x={cx - focusOx * zoom} y={740 - focusOy * zoom} scale={zoom} rotation={rot}>
            <Image src="./assets/desk-1947.jpg" anchorX={0.5} anchorY={0.5} width={2100} height={2400} fit="cover" />
            <Image
              src="./assets/logbook-nh96566.jpg"
              anchorX={0.5}
              anchorY={0.5}
              width={lbW}
              height={lbH}
              fit="cover"
            />
            {firstProg > 0 ? (
              <Line
                x1={-lbW / 2 + firstWord.x0 * lbW}
                y1={-lbH / 2 + firstWord.y * lbH}
                x2={-lbW / 2 + (firstWord.x0 + (firstWord.x1 - firstWord.x0) * firstProg) * lbW}
                y2={-lbH / 2 + firstWord.y * lbH}
                stroke="#4A3828CC"
                strokeWidth={3.5}
                cap="round"
              />
            ) : null}
            {actualProg > 0 ? (
              <Line
                x1={-lbW / 2 + actualWord.x0 * lbW}
                y1={-lbH / 2 + actualWord.y * lbH + 2}
                x2={-lbW / 2 + (actualWord.x0 + (actualWord.x1 - actualWord.x0) * actualProg) * lbW}
                y2={-lbH / 2 + actualWord.y * lbH + 2}
                stroke={COLORS.accentRed}
                strokeWidth={5.5}
                cap="round"
              />
            ) : null}
            {hit > 0 ? (
              <Group
                x={-lbW / 2 + ((actualWord.x0 + actualWord.x1) / 2) * lbW}
                y={-lbH / 2 + (actualWord.y - 0.014) * lbH}
              >
                <Rect
                  anchorX={0.5}
                  anchorY={0.5}
                  width={(actualWord.x1 - actualWord.x0) * lbW + 14}
                  height={0.044 * lbH}
                  cornerRadius={4}
                  fill="#C8372D30"
                  opacity={hit}
                />
                <Path
                  commands={HAND_CIRCLE_ACTUAL}
                  stroke={COLORS.accentRed}
                  strokeWidth={5}
                  cap="round"
                  progress={hit}
                />
              </Group>
            ) : null}
          </Group>

          {/* 発見の瞬間：上下暗転スポットライト＋四隅フォーカスブラケット＋特大タイポ */}
          {hit > 0 ? (
            <Group opacity={hit}>
              <Rect x={0} y={0} width={CANVAS.width} height={540} fill="#0B0806C8" />
              <Rect x={0} y={920} width={CANVAS.width} height={1000} fill="#0B0806D8" />
              {/* 四隅ブラケット */}
              <Rect x={120} y={556} width={64} height={6} fill={COLORS.accentRed} />
              <Rect x={120} y={556} width={6} height={64} fill={COLORS.accentRed} />
              <Rect x={896} y={556} width={64} height={6} fill={COLORS.accentRed} />
              <Rect x={954} y={556} width={6} height={64} fill={COLORS.accentRed} />
              <Rect x={120} y={896} width={64} height={6} fill={COLORS.accentRed} />
              <Rect x={120} y={838} width={6} height={64} fill={COLORS.accentRed} />
              <Rect x={896} y={896} width={64} height={6} fill={COLORS.accentRed} />
              <Rect x={954} y={838} width={6} height={64} fill={COLORS.accentRed} />

              <Group x={cx} y={310} scale={0.9 + 0.1 * hit}>
                <Text x={0} y={-52} anchorX={0.5} anchorY={0.5} fontFamily={FONT.latinSerif} fontSize={126} fontWeight={700} color="#FF6B5E" style={{ align: 'center', letterSpacing: 4 }}>
                  actual
                </Text>
                <Text x={0} y={52} anchorX={0.5} anchorY={0.5} fontFamily={FONT.serif} fontSize={54} fontWeight={700} color="#FAF3E6" style={{ align: 'center' }}>
                  ＝「本物の」
                </Text>
              </Group>
            </Group>
          ) : null}
        </Group>
      ) : null}

      {/* === Part C: 生き生きした2カラムミニマル概念対比図解 === */}
      {toDiagram > 0 ? (
        <Group opacity={toDiagram}>
          <Rect width={CANVAS.width} height={CANVAS.height} fill="#14110F" />
          {/* c-df991bb2da: さっきまでの1947年机＆実写日誌を背景にうっすら残して連続性を保つ */}
          <Group
            x={cx - actualOx * 1.45}
            y={760 - actualOy * 1.45}
            scale={1.45 + Math.sin((frame / FPS) * 0.4) * 0.03}
            rotation={1.2}
            opacity={0.22}
          >
            <Image src="./assets/desk-1947.jpg" anchorX={0.5} anchorY={0.5} width={2100} height={2400} fit="cover" />
            <Image src="./assets/logbook-nh96566.jpg" anchorX={0.5} anchorY={0.5} width={lbW} height={lbH} fit="cover" />
          </Group>
          <Rect width={CANVAS.width} height={CANVAS.height} fill="#120E0BA6" />

          <Group x={cx} y={240}>
            <Text x={0} y={-36} anchorX={0.5} anchorY={0.5} fontFamily={FONT.mono} fontSize={22} fontWeight={600} color="#D6B16A" style={{ align: 'center', letterSpacing: 5 }}>
              WHY &quot;ACTUAL&quot; ?
            </Text>
            <Text x={0} y={24} anchorX={0.5} anchorY={0.5} fontFamily={FONT.serif} fontSize={48} fontWeight={700} color="#FAF3E6" style={{ align: 'center' }}>
              2つの「バグ」の対比
            </Text>
          </Group>

          {/* 左カード */}
          <Group x={295} y={690 + (1 - leftCardPop) * 40 + floatLeft} scale={0.86 + 0.14 * leftCardPop} rotation={-1.2} opacity={Math.min(1, leftCardPop)}>
            <Rect
              anchorX={0.5}
              anchorY={0.5}
              width={430}
              height={540}
              cornerRadius={18}
              fill="#1E1A16"
              stroke={{ paint: { type: 'solid', color: metaHighlight > 0.2 ? '#E8B84B' : '#5E5346' }, width: 3 }}
            />
            <Rect x={0} y={-205} anchorX={0.5} anchorY={0.5} width={220} height={44} cornerRadius={22} fill="#E8B84B28" />
            <Text x={0} y={-205} anchorX={0.5} anchorY={0.5} fontFamily={FONT.mono} fontSize={20} fontWeight={700} color="#F0B94B" style={{ align: 'center' }}>
              BEFORE 1947
            </Text>
            <Text x={0} y={-85} anchorX={0.5} anchorY={0.5} fontFamily={FONT.latinSerif} fontSize={78} fontWeight={700} color="#F0B94B" style={{ align: 'center' }}>
              “bug”
            </Text>
            <Rect x={0} y={-10} anchorX={0.5} anchorY={0.5} width={280} height={2} fill="#FFFFFF22" />
            <Text x={0} y={62} anchorX={0.5} anchorY={0.5} maxWidth={360} fontFamily={FONT.serif} fontSize={36} fontWeight={700} color="#FAF3E6" style={{ align: 'center', lineHeight: 50, lineBreak: 'phrase' }}>
              機械の不具合{'\n'}（比喩）
            </Text>
            {metaHighlight > 0 ? (
              <Group y={190} scale={0.85 + 0.15 * metaHighlight} opacity={metaHighlight}>
                <Rect anchorX={0.5} anchorY={0.5} width={330} height={64} cornerRadius={10} fill="#E8B84B" />
                <Text anchorX={0.5} anchorY={0.5} fontFamily={FONT.sans} fontSize={28} fontWeight={800} color="#1C140A" style={{ align: 'center' }}>
                  とっくに当たり前
                </Text>
              </Group>
            ) : null}
          </Group>

          {/* 右カード */}
          {rightCardPop > 0 ? (
            <Group x={785} y={690 + (1 - rightCardPop) * 40 + floatRight} scale={0.86 + 0.14 * rightCardPop} rotation={1.2} opacity={Math.min(1, rightCardPop)}>
              <Rect
                anchorX={0.5}
                anchorY={0.5}
                width={430}
                height={540}
                cornerRadius={18}
                fill="#241514"
                stroke={{ paint: { type: 'solid', color: COLORS.accentRed }, width: 3.5 }}
              />
              <Rect x={0} y={-205} anchorX={0.5} anchorY={0.5} width={220} height={44} cornerRadius={22} fill="#C8372D38" />
              <Text x={0} y={-205} anchorX={0.5} anchorY={0.5} fontFamily={FONT.mono} fontSize={20} fontWeight={700} color="#FF7A70" style={{ align: 'center' }}>
                1947.09.09
              </Text>
              <Group x={0} y={-68} clip={{ width: 220, height: 150, cornerRadius: 12 }}>
                <Image
                  src="./assets/logbook-nh96566.jpg"
                  x={-110 - 0.12 * 640}
                  y={-75 - 0.50 * 506}
                  width={640}
                  height={506}
                  fit="cover"
                />
              </Group>
              <Text x={0} y={68} anchorX={0.5} anchorY={0.5} maxWidth={360} fontFamily={FONT.serif} fontSize={36} fontWeight={700} color="#FAF3E6" style={{ align: 'center', lineHeight: 50 }}>
                <Span color="#FF7A70">本物の虫</Span>
                {'\n'}（moth）
              </Text>
              <Group y={190}>
                <Rect anchorX={0.5} anchorY={0.5} width={330} height={64} cornerRadius={10} fill={COLORS.accentRed} />
                <Text anchorX={0.5} anchorY={0.5} fontFamily={FONT.sans} fontSize={28} fontWeight={800} color="#FFFFFF" style={{ align: 'center' }}>
                  珍しいから日誌へ！
                </Text>
              </Group>
            </Group>
          ) : null}

          {/* 2枚を繋ぐ矢印＆結論バー */}
          {rightCardPop > 0.3 ? (
            <Group opacity={Math.min(1, (rightCardPop - 0.3) / 0.7)}>
              <Arrow x1={505} y1={690} x2={575} y2={690} stroke="#FF7A70" strokeWidth={5} />
              <Rect x={cx} y={1045} anchorX={0.5} anchorY={0.5} width={860} height={92} cornerRadius={12} fill="#1E1814" stroke={{ paint: { type: 'solid', color: '#D6B16A66' }, width: 2 }} />
              <Text x={cx} y={1045} anchorX={0.5} anchorY={0.5} fontFamily={FONT.serif} fontSize={34} fontWeight={700} color="#FAF3E6" style={{ align: 'center' }}>
                だから <Span color="#FF7A70">actual</Span>（本物の）を添えた
              </Text>
            </Group>
          ) : null}
        </Group>
      ) : null}
    </Group>
  );
}
