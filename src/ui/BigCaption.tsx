import { Easings, Group, Rect, Span, Text, interpolate, useCurrentFrame } from '@celesta.studio/react';
import { COLORS, FONT, SAFE } from '../theme.ts';
import type { VoiceBundle } from '../voice.ts';

export interface BigCaptionProps {
  voice: VoiceBundle;
}

function fadeRange(frame: number, start: number, end: number, fade = 10): number {
  if (frame < start || frame > end) return 0;
  const inVal = interpolate(frame, [start, start + fade], [0, 1], {
    easing: Easings.easeOutCubic,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const outVal = interpolate(frame, [end - fade, end], [1, 0], {
    easing: Easings.easeInCubic,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return inVal * outVal;
}

/**
 * S3 前半（実写日誌スポットライト中）の英文→和訳対比帯。
 * S1・S4・S6 のキーメッセージは各シーンの主役タイポグラフィへ統合し、情報の重複を排除。
 */
export function BigCaption({ voice }: BigCaptionProps) {
  const frame = useCurrentFrame();
  const { plan, cues } = voice;

  const s3_01 = plan.range('s3_01');
  const s3_02 = plan.range('s3_02');
  const s3_05 = plan.range('s3_05');

  const s3EnOpacity = fadeRange(frame, s3_01.from + 4, s3_05.from - 2, 10);
  const s3JaOpacity = fadeRange(frame, s3_02.from + 2, s3_05.from - 2, 10);
  const actualLit = frame >= cues.actualStopFrame - 2;

  if (s3EnOpacity <= 0) return null;

  return (
    <Group x={SAFE.centerX} y={1210} opacity={s3EnOpacity}>
      <Rect
        anchorX={0.5}
        anchorY={0.5}
        width={SAFE.width}
        height={148}
        cornerRadius={12}
        fill="#110C09EB"
        stroke={{
          paint: { type: 'solid', color: actualLit ? COLORS.accentRed : COLORS.captionBorder },
          width: actualLit ? 2.5 : 1.5,
        }}
      />
      <Text
        x={0}
        y={s3JaOpacity > 0 ? -28 : 0}
        anchorX={0.5}
        anchorY={0.5}
        maxWidth={SAFE.width - 40}
        fontFamily={FONT.latinSerif}
        fontSize={38}
        fontWeight={700}
        color={COLORS.textLight}
        style={{ align: 'center' }}
      >
        {'First '}
        <Span color={actualLit ? '#FF6B5E' : COLORS.marisaAccent}>actual</Span>
        {' case of bug being found.'}
      </Text>
      {s3JaOpacity > 0 ? (
        <Text
          x={0}
          y={30}
          anchorX={0.5}
          anchorY={0.5}
          opacity={s3JaOpacity}
          maxWidth={SAFE.width - 40}
          fontFamily={FONT.serif}
          fontSize={32}
          fontWeight={700}
          color={COLORS.textSubtle}
          style={{ align: 'center', lineBreak: 'phrase' }}
        >
          「バグが見つかった、
          <Span color="#FF6B5E">本物の</Span>
          事例の第1号」
        </Text>
      ) : null}
    </Group>
  );
}
