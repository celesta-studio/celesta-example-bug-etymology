import { Group, Rect, Text, spring, useCurrentFrame } from '@celesta.studio/react';
import { SCENE_META } from '../script.ts';
import type { SceneId } from '../script.ts';
import { COLORS, FONT, FPS, SAFE } from '../theme.ts';
import type { VoiceBundle } from '../voice.ts';

export interface QTagProps {
  voice: VoiceBundle;
}

export function QTag({ voice }: QTagProps) {
  const frame = useCurrentFrame();
  const { plan } = voice;

  const currentScene = plan.scenes.find(
    (s) => frame >= s.from && frame < s.from + s.durationInFrames,
  );
  if (!currentScene) return null;

  const meta = SCENE_META[currentScene.id as SceneId];
  if (!meta?.qTag) return null;

  const localFrame = frame - currentScene.from;
  const enter = spring({
    frame: localFrame,
    fps: FPS,
    config: { stiffness: 260, damping: 24 },
  });

  const dx = (1 - enter) * -36;
  const opacity = Math.min(1, enter);

  return (
    <Group x={SAFE.left + dx} y={SAFE.top} opacity={opacity}>
      {/* シャドウ */}
      <Rect x={4} y={6} width={470} height={64} cornerRadius={8} fill="#00000066" />
      {/* 札本体 */}
      <Rect
        width={470}
        height={64}
        cornerRadius={8}
        fill="#F4EBD9F2"
        stroke={{ paint: { type: 'solid', color: '#8A745688' }, width: 2 }}
      />
      {/* 左端 "Q." バッジ */}
      <Rect x={8} y={8} width={56} height={48} cornerRadius={6} fill={COLORS.accentRed} />
      <Text
        x={36}
        y={32}
        anchorX={0.5}
        anchorY={0.5}
        fontFamily={FONT.latinSerif}
        fontSize={30}
        fontWeight={700}
        color="#FFFFFF"
        style={{ align: 'center' }}
      >
        Q.
      </Text>
      {/* 章見出し */}
      <Text
        x={80}
        y={32}
        anchorX={0}
        anchorY={0.5}
        maxWidth={378}
        fontFamily={[FONT.serif, FONT.sans]}
        fontSize={27}
        fontWeight={700}
        color={COLORS.inkDark}
      >
        {meta.qTag}
      </Text>
    </Group>
  );
}
