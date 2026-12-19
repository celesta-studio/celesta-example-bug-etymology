import { Easings, Group, Rect, Text, interpolate, useCurrentFrame } from '@celesta.studio/react';
import { SPEAKER_META } from '../script.ts';
import type { SpeakerId } from '../script.ts';
import { COLORS, FONT, SAFE } from '../theme.ts';
import type { VoiceBundle } from '../voice.ts';

export interface DialogueSubProps {
  voice: VoiceBundle;
}

export function DialogueSub({ voice }: DialogueSubProps) {
  const frame = useCurrentFrame();
  const { plan } = voice;

  // 現在発話中のセリフ（post-gap のうち少しだけ余韻を残す）
  const active = plan.lines.find(
    (line) => frame >= line.from && frame < line.from + line.durationInFrames + 6,
  );
  if (!active) return null;

  const speaker = active.line.speaker as SpeakerId;
  const isMarisa = speaker === 'marisa';
  const accent = isMarisa ? COLORS.marisaAccent : COLORS.reimuAccent;
  const bg = isMarisa ? COLORS.marisaTint : COLORS.reimuTint;

  const local = frame - active.from;
  const opacity = interpolate(local, [0, 5], [0, 1], {
    easing: Easings.easeOutCubic,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const boxW = SAFE.width;
  const boxH = 176;

  return (
    <Group x={SAFE.centerX} y={1476} opacity={opacity}>
      {/* 背景カード */}
      <Rect
        anchorX={0.5}
        anchorY={0.5}
        width={boxW}
        height={boxH}
        cornerRadius={14}
        fill={bg}
        stroke={{ paint: { type: 'solid', color: '#FFFFFF24' }, width: 1.5 }}
      />
      {/* 左端の話者カラーアクセントバー */}
      <Rect
        x={-boxW / 2 + 12}
        y={0}
        anchorX={0}
        anchorY={0.5}
        width={8}
        height={boxH - 28}
        cornerRadius={4}
        fill={accent}
      />
      {/* 話者ラベル（立ち絵がないため誰のセリフかを即座に識別） */}
      <Text
        x={-boxW / 2 + 34}
        y={-boxH / 2 + 26}
        anchorX={0}
        anchorY={0.5}
        fontFamily={FONT.sans}
        fontSize={20}
        fontWeight={800}
        color={accent}
      >
        {SPEAKER_META[speaker].label}
      </Text>
      {/* セリフ本文（BudouX フレーズ改行） */}
      <Text
        x={-boxW / 2 + 34}
        y={14}
        anchorX={0}
        anchorY={0.5}
        maxWidth={boxW - 60}
        fontFamily={FONT.sans}
        fontSize={34}
        fontWeight={700}
        color={COLORS.textLight}
        style={{ align: 'left', lineHeight: 48, lineBreak: 'phrase' }}
      >
        {String(active.line.text)}
      </Text>
    </Group>
  );
}
