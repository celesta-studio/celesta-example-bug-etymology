import { Easings, Group, Image, Rect, Text, interpolate, useCurrentFrame } from '@celesta.studio/react';
import { Circle } from '@celesta.studio/shapes';
import { COLORS, FONT, WORLD, relayPoint } from '../theme.ts';
import type { VoiceBundle } from '../voice.ts';

export interface RelayAreaProps {
  voice: VoiceBundle;
}

export function RelayArea({ voice }: RelayAreaProps) {
  const frame = useCurrentFrame();
  const { plan } = voice;
  const s2_02 = plan.range('s2_02');
  const s2_04 = plan.range('s2_04');

  const r = WORLD.relay;
  const mothPos = relayPoint(r.mothNorm.x, r.mothNorm.y);

  const ringProgress = interpolate(
    frame,
    [s2_02.from + 6, s2_02.from + 24],
    [0, 1],
    { easing: Easings.easeOutCubic, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const ringExit = interpolate(
    frame,
    [s2_04.from - 10, s2_04.from],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const ringOpacity = ringProgress * ringExit;

  // 周期的に広がる波紋パルス（静止感をなくす）
  const pulseCycle = ((frame - s2_02.from) % 36) / 36;
  const pulseRadius = 112 + pulseCycle * 62;
  const pulseOpacity = ringOpacity * (1 - pulseCycle) * 0.65;

  return (
    <Group>
      {/* 1947年作業机の右延長 */}
      <Image
        src="./assets/desk-1947.jpg"
        x={r.deskX}
        y={-1200}
        width={r.deskWidth}
        height={4600}
        fit="cover"
      />

      {/* Mark II リレー盤ジオラマ（真鍮・ベークライト筐体枠付き） */}
      <Group x={r.centerX} y={r.centerY}>
        <Rect
          x={16}
          y={22}
          anchorX={0.5}
          anchorY={0.5}
          width={r.width + 36}
          height={r.height + 36}
          cornerRadius={12}
          fill="#00000078"
        />
        <Rect
          anchorX={0.5}
          anchorY={0.5}
          width={r.width + 24}
          height={r.height + 24}
          cornerRadius={10}
          fill="#22211F"
          stroke={{ paint: { type: 'solid', color: '#6E5A3E' }, width: 4 }}
        />
        <Image
          src="./assets/relay-board.jpg"
          anchorX={0.5}
          anchorY={0.5}
          width={r.width}
          height={r.height}
          fit="cover"
        />
      </Group>

      {/* S2: 接点の隙間の蛾にピタッと中央揃えしたターゲットリング＋波紋パルス */}
      {ringOpacity > 0 ? (
        <Group x={mothPos.x} y={mothPos.y} opacity={ringOpacity}>
          {/* 広がる外周パルス */}
          <Circle
            anchorX={0.5}
            anchorY={0.5}
            radius={pulseRadius}
            fill="#00000000"
            stroke={COLORS.marisaAccent}
            strokeWidth={2.5}
            opacity={pulseOpacity}
          />
          {/* ゆっくり回転する破線ターゲットリング（蛾のど真ん中基準） */}
          <Circle
            anchorX={0.5}
            anchorY={0.5}
            radius={116 + (1 - ringProgress) * 24}
            rotation={frame * 0.9}
            fill="#00000000"
            stroke={COLORS.marisaAccent}
            strokeWidth={4}
            dash={[22, 12]}
            cap="round"
          />
          {/* 上部ラベル */}
          <Rect
            x={0}
            y={-156}
            anchorX={0.5}
            anchorY={0.5}
            width={254}
            height={40}
            cornerRadius={6}
            fill="#14100CE8"
            stroke={{ paint: { type: 'solid', color: COLORS.marisaAccent }, width: 1.8 }}
          />
          <Text
            x={0}
            y={-156}
            anchorX={0.5}
            anchorY={0.5}
            fontFamily={FONT.mono}
            fontSize={17}
            fontWeight={700}
            color={COLORS.marisaAccent}
            style={{ align: 'center' }}
          >
            RELAY #70 · PANEL F
          </Text>
        </Group>
      ) : null}
    </Group>
  );
}
