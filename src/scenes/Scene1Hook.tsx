import { Easings, Group, Image, Rect, Span, Text, interpolate, useCurrentFrame } from '@celesta.studio/react';
import { Circle } from '@celesta.studio/shapes';
import { CANVAS, COLORS, FONT, FPS } from '../theme.ts';
import type { VoiceBundle } from '../voice.ts';

export interface SceneProps {
  voice: VoiceBundle;
}

/**
 * S1 掴み（0:00–0:10）
 * 1947年ヴィンテージ机の上の実写日誌へ勢いよくドリーインし、
 * 蛾の回転ハイライトリング＋「最初のバグは、本物の蛾」帯＋ツッコミのパンチズームで一気に引き込む。
 */
export function Scene1Hook({ voice }: SceneProps) {
  const frame = useCurrentFrame();
  const { plan } = voice;

  const s1 = plan.scene('s1');
  const s1_02 = plan.range('s1_02');
  const s1_03 = plan.range('s1_03');

  const cx = CANVAS.width / 2;
  const lbW = 980;
  const lbH = 775;

  // 勢いのあるドリーイン → s1_03「違うって書いてあるのよ」で蛾＆一文へグッと寄る
  const baseZoom = interpolate(
    frame,
    [s1.from, s1.from + FPS * 2.6, s1_03.from, s1.from + s1.durationInFrames],
    [0.88, 1.24, 1.30, 1.54],
    { easing: Easings.easeOutCubic, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  // ずんだもん「虫が機械に入り込んで〜」で軽いパンチズーム＆傾き
  const dZ = frame - s1_02.from;
  const punch = dZ >= 0 && dZ < 18
    ? (dZ < 5 ? Easings.easeOutCubic(dZ / 5) : 1 - Easings.easeOutCubic((dZ - 5) / 13)) * 0.08
    : 0;

  // 常時の微細な呼吸＆緩やかな傾き変化
  const tSec = frame / FPS;
  const rot = interpolate(frame, [s1.from, s1.from + FPS * 2.6, s1_03.from, s1.from + s1.durationInFrames], [-2.2, 0.5, 0.2, -0.9], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  }) + Math.sin(tSec * 0.9) * 0.35;

  // s1_03 で日誌の左下（蛾＋First actual...）方向へフォーカスシフト
  const shiftX = interpolate(frame, [s1_03.from, s1.from + s1.durationInFrames], [0, 140], {
    easing: Easings.easeOutCubic,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const shiftY = interpolate(frame, [s1_03.from, s1.from + s1.durationInFrames], [0, -70], {
    easing: Easings.easeOutCubic,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const zoom = baseZoom + punch;
  const ringOpacity = interpolate(frame, [14, 26], [0, 0.92], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const actualHint = interpolate(frame, [s1_03.from + 8, s1_03.from + 24], [0, 1], {
    easing: Easings.easeOutCubic,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <Group>
      <Rect width={CANVAS.width} height={CANVAS.height} fill="#16110D" />

      {/* 1947年ヴィンテージ机＋実写日誌のダイナミックカメラ */}
      <Group x={cx + shiftX} y={760 + shiftY} scale={zoom} rotation={rot}>
        <Image
          src="./assets/desk-1947.jpg"
          anchorX={0.5}
          anchorY={0.5}
          width={2100}
          height={2400}
          fit="cover"
        />
        <Rect x={12} y={18} anchorX={0.5} anchorY={0.5} width={lbW + 14} height={lbH + 14} cornerRadius={6} fill="#00000068" />
        <Rect anchorX={0.5} anchorY={0.5} width={lbW + 8} height={lbH + 8} cornerRadius={4} fill="#DDD2BC" />
        <Image
          src="./assets/logbook-nh96566.jpg"
          anchorX={0.5}
          anchorY={0.5}
          width={lbW}
          height={lbH}
          fit="cover"
        />

        {/* 蛾の周りに回る赤破線ハイライトリング */}
        {ringOpacity > 0 ? (
          <Group
            x={-lbW / 2 + 0.29 * lbW}
            y={-lbH / 2 + 0.62 * lbH}
            opacity={ringOpacity}
          >
            <Circle
              anchorX={0.5}
              anchorY={0.5}
              radius={84 + Math.sin(frame * 0.16) * 5}
              rotation={frame * 1.2}
              fill="#00000000"
              stroke={COLORS.accentRed}
              strokeWidth={4.5}
              dash={[20, 12]}
              cap="round"
            />
          </Group>
        ) : null}

        {/* s1_03: 日誌の一文 "actual" に赤い違和感フォーカス */}
        {actualHint > 0 ? (
          <Circle
            x={-lbW / 2 + 0.293 * lbW}
            y={-lbH / 2 + 0.728 * lbH}
            anchorX={0.5}
            anchorY={0.5}
            radius={52}
            fill="#C8372D28"
            stroke={COLORS.accentRed}
            strokeWidth={4}
            opacity={actualHint}
          />
        ) : null}
      </Group>

      {/* 大字幕帯：最初のバグは、本物の蛾 */}
      <Group x={cx} y={1230}>
        <Rect
          anchorX={0.5}
          anchorY={0.5}
          width={880}
          height={114}
          cornerRadius={12}
          fill="#120E0BE0"
          stroke={{ paint: { type: 'solid', color: '#E9D8B844' }, width: 1.5 }}
        />
        <Text
          anchorX={0.5}
          anchorY={0.5}
          fontFamily={FONT.serif}
          fontSize={52}
          fontWeight={700}
          color="#FAF3E6"
          style={{ align: 'center' }}
        >
          最初のバグは、
          <Span color={COLORS.marisaAccent}>本物の蛾</Span>
        </Text>
      </Group>
    </Group>
  );
}
