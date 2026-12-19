import { Group, Rect, Text, useCurrentFrame } from '@celesta.studio/react';
import type { SceneId } from '../script.ts';
import { COLORS, FONT, SAFE } from '../theme.ts';
import type { VoiceBundle } from '../voice.ts';

export interface CreditBarProps {
  voice: VoiceBundle;
}

export function CreditBar({ voice }: CreditBarProps) {
  const frame = useCurrentFrame();
  const { plan } = voice;

  const scene = plan.scenes.find(
    (s) => frame >= s.from && frame < s.from + s.durationInFrames,
  );
  if (!scene) return null;

  const id = scene.id as SceneId;
  let credit: string | null = null;
  if (id === 's2' || id === 's3' || id === 's6') {
    credit = '出典：米海軍歴史遺産司令部 NH 96566-KN（Public Domain）';
  } else if (id === 's4') {
    credit = '引用：Thomas A. Edison Papers（1877–1878）';
  }

  if (!credit) return null;

  return (
    <Group x={SAFE.centerX} y={1612}>
      <Rect
        anchorX={0.5}
        anchorY={0.5}
        width={SAFE.width}
        height={36}
        cornerRadius={6}
        fill="#0D0A08A8"
      />
      <Text
        anchorX={0.5}
        anchorY={0.5}
        maxWidth={SAFE.width - 24}
        fontFamily={FONT.sans}
        fontSize={19}
        fontWeight={500}
        color={COLORS.creditText}
        style={{ align: 'center' }}
      >
        {credit}
      </Text>
    </Group>
  );
}
