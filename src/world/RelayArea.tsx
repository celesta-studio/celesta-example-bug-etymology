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
    [s2_02.from + 12, s2_02.from + 34],
    [0, 1],
    { easing: Easings.easeOutCubic, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const ringExit = interpolate(
    frame,
    [s2_04.from - 14, s2_04.from],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const ringOpacity = ringProgress * ringExit;

  return (
    <Group>
      {/* 1947年作業机の右延長 */}
      <Image
        src="./assets/desk-1947.jpg"
        x={r.deskX}
        y={0}
        width={r.deskWidth}
        height={r.deskHeight}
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

      {/* S2: 接点の隙間の蛾に焦点を合わせる控えめなターゲットリング */}
      {ringOpacity > 0 ? (
        <Group x={mothPos.x} y={mothPos.y} opacity={ringOpacity}>
          <Circle
            radius={112 + (1 - ringProgress) * 26}
            fill="#00000000"
            stroke={{ paint: { type: 'solid', color: COLORS.marisaAccent }, width: 3.5 }}
          />
          <Rect
            x={0}
            y={-152}
            anchorX={0.5}
            anchorY={0.5}
            width={240}
            height={38}
            cornerRadius={4}
            fill="#14100CE0"
            stroke={{ paint: { type: 'solid', color: COLORS.marisaAccent }, width: 1.5 }}
          />
          <Text
            x={0}
            y={-152}
            anchorX={0.5}
            anchorY={0.5}
            fontFamily={FONT.mono}
            fontSize={16}
            fontWeight={600}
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
