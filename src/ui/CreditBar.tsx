import { Group, Rect, Text, useCurrentFrame } from '@celesta.studio/react';
import type { SceneId } from '../script.ts';
import { FONT, SAFE } from '../theme.ts';
import { cue, type VoiceBundle } from '../voice.ts';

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
  let credit: string;
  if (id === 's4') {
    credit = frame >= plan.range('s4_02').from && frame < plan.range('s4_05').from
      ? '手紙の要旨：Atlas Obscura  /  図はイメージ'
      : '引用：Thomas A. Edison Papers（1877–1878）';
  } else if ((id === 's1' && frame < cue(voice, 's1_03', 1))
    || (id === 's2' && frame < plan.range('s2_04').from)
    || (id === 's6' && frame < cue(voice, 's6_02', 2))) {
    credit = '図はイメージ';
  } else {
    credit = '出典：米海軍歴史遺産司令部 NH 96566-KN（Public Domain）';
  }

  return (
    <Group x={SAFE.centerX} y={1612}>
      <Rect
        anchorX={0.5}
        anchorY={0.5}
        width={SAFE.width}
        height={45}
        cornerRadius={0}
        fill="#0D0A08DA"
      />
      <Text
        anchorX={0.5}
        anchorY={0.5}
        maxWidth={SAFE.width - 24}
        fontFamily={FONT.sans}
        fontSize={24}
        fontWeight={500}
        color="#F0E9DD"
        style={{ align: 'center' }}
      >
        {credit}
      </Text>
    </Group>
  );
}
