import { Easings, Group, Image, Rect, Text, interpolate, spring, useCurrentFrame } from '@celesta.studio/react';
import { Circle } from '@celesta.studio/shapes';
import { CANVAS, COLORS, FONT, FPS } from '../theme.ts';
import type { VoiceBundle } from '../voice.ts';

export interface SceneProps {
  voice: VoiceBundle;
}

/**
 * S1 掴み（0:00–0:10）：暗転ミニマル・タイポ ＋ 証拠フラッシュ
 * - 冒頭3秒は漆黒の余白に「BUG」と蛾の標本マクロを静かに据え、常識を提示
 * - ずんだもんのツッコミで赤い疑問のサインを灯し、
 * - めたん「その『証拠』の日誌に、違うって書いてあるのよ」で一気に1947年実写日誌へ転換＋背後に "1878?" の違和感
 */
export function Scene1Hook({ voice }: SceneProps) {
  const frame = useCurrentFrame();
  const { plan } = voice;

  const s1 = plan.scene('s1');
  const s1_02 = plan.range('s1_02');
  const s1_03 = plan.range('s1_03');

  const cx = CANVAS.width / 2;

  // Phase 1: 暗転ミニマル (s1_01〜s1_02) -> Phase 2: 実写日誌フラッシュ (s1_03)
  const revealLog = interpolate(frame, [s1_03.from - 4, s1_03.from + 12], [0, 1], {
    easing: Easings.easeOutExpo,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // 冒頭は静かに構える（わずかな呼吸のみ）
  const mothScale = interpolate(frame, [s1.from, s1_03.from], [0.96, 1.04], {
    easing: Easings.easeOutQuad,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // ずんだもん「虫が機械に入り込んで壊れたから、なのだ！」で赤い疑問リングが灯る
  const mythPop = frame >= s1_02.from
    ? spring({ frame: frame - s1_02.from, fps: FPS, config: { stiffness: 320, damping: 24 } })
    : 0;

  // Phase 2: 実写日誌が静かに照らされ、最後の2秒だけ一文の方向へスッと寄る
  const logZoom = interpolate(frame, [s1_03.from, s1.from + s1.durationInFrames], [1.0, 1.14], {
    easing: Easings.easeInOutCubic,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // 違和感の年号 "1878?" がうっすら浮かぶ
  const mysteryYear = interpolate(frame, [s1_03.from + 16, s1_03.from + 34], [0, 1], {
    easing: Easings.easeOutCubic,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <Group>
      {/* 漆黒ベース */}
      <Rect width={CANVAS.width} height={CANVAS.height} fill="#0B0908" />

      {/* === Phase 1: 漆黒ミニマル・タイポ ＋ 蛾のマクロ標本 === */}
      {revealLog < 1 ? (
        <Group opacity={1 - revealLog}>
          {/* 中央に浮かぶ蛾のマクロ標本 */}
          <Group x={cx} y={660} scale={mothScale}>
            <Image
              src="./assets/moth-specimen-dark.jpg"
              anchorX={0.5}
              anchorY={0.5}
              width={680}
              height={680}
              fit="cover"
            />
            {/* 周囲を漆黒に自然に溶かす四辺ソフトフェード */}
            <Rect
              x={0}
              y={-340}
              anchorX={0.5}
              anchorY={0}
              width={680}
              height={140}
              fill={{
                type: 'linear',
                start: { x: 0, y: 0 },
                end: { x: 0, y: 140 },
                stops: [
                  { offset: 0, color: '#0B0908FF' },
                  { offset: 1, color: '#0B090800' },
                ],
              }}
            />
            <Rect
              x={0}
              y={200}
              anchorX={0.5}
              anchorY={0}
              width={680}
              height={140}
              fill={{
                type: 'linear',
                start: { x: 0, y: 0 },
                end: { x: 0, y: 140 },
                stops: [
                  { offset: 0, color: '#0B090800' },
                  { offset: 1, color: '#0B0908FF' },
                ],
              }}
            />
          </Group>

          {/* 上部ミニマル見出し（サムネイルとしても機能） */}
          <Group x={cx} y={240}>
            <Text
              x={0}
              y={-42}
              anchorX={0.5}
              anchorY={0.5}
              fontFamily={FONT.mono}
              fontSize={22}
              fontWeight={600}
              color="#D6B16A"
              style={{ align: 'center', letterSpacing: 6 }}
            >
              ORIGIN OF THE WORD
            </Text>
            <Text
              x={0}
              y={22}
              anchorX={0.5}
              anchorY={0.5}
              fontFamily={FONT.serif}
              fontSize={64}
              fontWeight={700}
              color="#FAF3E6"
              style={{ align: 'center' }}
            >
              最初のバグは、本物の蛾？
            </Text>
          </Group>

          {/* ずんだもん「有名な話なのだ！」に合わせて "1947" 常識タグが点灯 */}
          {mythPop > 0 ? (
            <Group x={cx} y={1060} scale={0.9 + 0.1 * mythPop} opacity={Math.min(1, mythPop)}>
              <Rect
                anchorX={0.5}
                anchorY={0.5}
                width={380}
                height={58}
                cornerRadius={29}
                fill="#1D1612E8"
                stroke={{ paint: { type: 'solid', color: '#D6B16A88' }, width: 2 }}
              />
              <Text
                anchorX={0.5}
                anchorY={0.5}
                fontFamily={FONT.mono}
                fontSize={24}
                fontWeight={600}
                color="#F2DCA6"
                style={{ align: 'center', letterSpacing: 2 }}
              >
                HARVARD MARK II · 1947
              </Text>
            </Group>
          ) : null}
        </Group>
      ) : null}

      {/* === Phase 2: 「その『証拠』の日誌に、違うって書いてあるのよ」 === */}
      {revealLog > 0 ? (
        <Group opacity={revealLog}>
          {/* 1947年ヴィンテージ机＋実写日誌 */}
          <Group x={cx} y={760} scale={logZoom}>
            <Image
              src="./assets/desk-1947.jpg"
              anchorX={0.5}
              anchorY={0.5}
              width={1600}
              height={1920}
              fit="cover"
            />
            <Rect
              x={10}
              y={16}
              anchorX={0.5}
              anchorY={0.5}
              width={940}
              height={744}
              cornerRadius={6}
              fill="#00000066"
            />
            <Image
              src="./assets/logbook-nh96566.jpg"
              anchorX={0.5}
              anchorY={0.5}
              width={940}
              height={744}
              fit="cover"
            />
            {/* 証拠の一文 "actual" 付近にうっすら赤いフォーカス丸 */}
            <Circle
              x={-940 / 2 + 0.293 * 940}
              y={-744 / 2 + 0.728 * 744}
              anchorX={0.5}
              anchorY={0.5}
              radius={56}
              fill="#C8372D22"
              stroke={COLORS.accentRed}
              strokeWidth={3.5}
              opacity={mysteryYear}
            />
          </Group>

          {/* 違和感のヒント */}
          {mysteryYear > 0 ? (
            <Group x={cx} y={248} opacity={mysteryYear}>
              <Rect
                anchorX={0.5}
                anchorY={0.5}
                width={640}
                height={78}
                cornerRadius={8}
                fill="#140F0CEB"
                stroke={{ paint: { type: 'solid', color: COLORS.accentRed }, width: 2 }}
              />
              <Text
                anchorX={0.5}
                anchorY={0.5}
                fontFamily={FONT.serif}
                fontSize={34}
                fontWeight={700}
                color="#FAF3E6"
                style={{ align: 'center' }}
              >
                証拠の日誌が、自分で否定している
              </Text>
            </Group>
          ) : null}
        </Group>
      ) : null}
    </Group>
  );
}
