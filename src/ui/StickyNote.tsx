import { Group, Rect, Text, spring, useCurrentFrame } from '@celesta.studio/react';
import { COLORS, FONT, FPS } from '../theme.ts';

export interface StickyNoteProps {
  x: number;
  y: number;
  text: string;
  subText?: string;
  enterFrame: number;
  exitFrame?: number;
  rotation?: number;
  width?: number;
  tone?: 'yellow' | 'cream' | 'alert';
  fontSize?: number;
}

export function StickyNote({
  x,
  y,
  text,
  subText,
  enterFrame,
  exitFrame,
  rotation = -1.8,
  width = 320,
  tone = 'yellow',
  fontSize = 24,
}: StickyNoteProps) {
  const frame = useCurrentFrame();
  if (frame < enterFrame) return null;
  if (exitFrame !== undefined && frame > exitFrame + 10) return null;

  const enter = spring({
    frame: frame - enterFrame,
    fps: FPS,
    config: { stiffness: 260, damping: 24, mass: 0.9 },
  });

  const exitOpacity = exitFrame !== undefined && frame > exitFrame
    ? Math.max(0, 1 - (frame - exitFrame) / 10)
    : 1;

  const opacity = Math.min(1, enter) * exitOpacity;
  const scale = 0.88 + 0.12 * enter;
  const dy = (1 - enter) * 14;

  const fill = tone === 'alert'
    ? '#F8DFD8'
    : tone === 'cream'
      ? COLORS.stickyCream
      : COLORS.stickyYellow;

  const tapeColor = tone === 'alert' ? '#C8372D88' : '#D9C8A2AA';
  const height = subText ? fontSize * 3.5 + 32 : fontSize * 2.1 + 28;

  return (
    <Group x={x} y={y + dy} rotation={rotation} scale={scale} opacity={opacity}>
      {/* ドロップシャドウ */}
      <Rect
        x={6}
        y={10}
        anchorX={0.5}
        anchorY={0.5}
        width={width}
        height={height}
        cornerRadius={4}
        fill="#00000042"
      />
      {/* 付箋本体 */}
      <Rect
        anchorX={0.5}
        anchorY={0.5}
        width={width}
        height={height}
        cornerRadius={4}
        fill={fill}
        stroke={{ paint: { type: 'solid', color: '#00000018' }, width: 1.5 }}
      />
      {/* 上部の半透明マスキングテープ */}
      <Rect
        x={0}
        y={-height / 2 + 2}
        anchorX={0.5}
        anchorY={0.5}
        width={76}
        height={18}
        cornerRadius={2}
        fill={tapeColor}
      />
      {/* テキスト */}
      <Text
        x={0}
        y={subText ? -10 : 2}
        anchorX={0.5}
        anchorY={0.5}
        maxWidth={width - 32}
        fontFamily={[FONT.mono, FONT.sans]}
        fontSize={fontSize}
        fontWeight={700}
        color={tone === 'alert' ? COLORS.accentRed : COLORS.stickyInk}
        style={{ align: 'center', lineBreak: 'phrase' }}
      >
        {text}
      </Text>
      {subText ? (
        <Text
          x={0}
          y={fontSize * 0.95}
          anchorX={0.5}
          anchorY={0.5}
          maxWidth={width - 32}
          fontFamily={FONT.sans}
          fontSize={Math.round(fontSize * 0.72)}
          fontWeight={500}
          color={COLORS.inkMuted}
          style={{ align: 'center', lineBreak: 'phrase' }}
        >
          {subText}
        </Text>
      ) : null}
    </Group>
  );
}
