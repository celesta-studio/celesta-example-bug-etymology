import { Easings, Group, Rect, Text, interpolate, spring, useCurrentFrame } from '@celesta.studio/react';
import { Circle, Line } from '@celesta.studio/shapes';
import { SCENE_META } from '../script.ts';
import type { SceneId } from '../script.ts';
import { FONT, FPS, SAFE } from '../theme.ts';
import type { VoiceBundle } from '../voice.ts';

export interface QTagProps {
  voice: VoiceBundle;
}

/**
 * アンティーク真鍮プレート風の「Q.」章札。
 * 章の切り替わり直後は視線が集中する画面中央寄り（y=420）に大きく出し、
 * 0.85秒ほど見せてから上部中央（y=176）へ滑らかに収める。
 */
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

  // 出現スプリング
  const enter = spring({
    frame: localFrame,
    fps: FPS,
    config: { stiffness: 280, damping: 22, mass: 0.85 },
  });

  // 中央表示 (0..26f) -> 上部中央へ移動 (26..44f)
  const dock = interpolate(localFrame, [26, 44], [0, 1], {
    easing: Easings.easeInOutCubic,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // 退出フェード（シーン末尾6フレーム）
  const exit = interpolate(
    localFrame,
    [currentScene.durationInFrames - 8, currentScene.durationInFrames],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  const plateW = 660;
  const plateH = 96;

  const y = 410 + (116 - 410) * dock + (1 - enter) * -28;
  const scale = (1.14 + (0.86 - 1.14) * dock) * (0.85 + 0.15 * enter);
  const opacity = Math.min(1, enter) * exit;

  // 時計の針をフレームに応じてさりげなく回す
  const minuteAngle = ((frame * 0.6) % 360) * (Math.PI / 180);
  const hourAngle = ((frame * 0.08 + 210) % 360) * (Math.PI / 180);
  const clockX = -plateW / 2 + 58;

  return (
    <Group x={SAFE.centerX} y={y} scale={scale} opacity={opacity}>
      {/* ドロップシャドウ */}
      <Rect
        x={6}
        y={10}
        anchorX={0.5}
        anchorY={0.5}
        width={plateW}
        height={plateH}
        cornerRadius={8}
        fill="#00000078"
      />
      {/* 真鍮プレート本体（メタリック金グラデーション） */}
      <Rect
        anchorX={0.5}
        anchorY={0.5}
        width={plateW}
        height={plateH}
        cornerRadius={6}
        fill={{
          type: 'linear',
          start: { x: 0, y: 0 },
          end: { x: 0, y: plateH },
          stops: [
            { offset: 0, color: '#E8D39E' },
            { offset: 0.45, color: '#C9A863' },
            { offset: 1, color: '#9E7B3B' },
          ],
        }}
        stroke={{ paint: { type: 'solid', color: '#5A411A' }, width: 3 }}
      />
      {/* 内側のハイライト枠 */}
      <Rect
        anchorX={0.5}
        anchorY={0.5}
        width={plateW - 10}
        height={plateH - 10}
        cornerRadius={4}
        fill="#00000000"
        stroke={{ paint: { type: 'solid', color: '#FFF3CF88' }, width: 1.5 }}
      />
      {/* 四隅のリベット鋲 */}
      {[
        [-plateW / 2 + 16, -plateH / 2 + 16],
        [plateW / 2 - 16, -plateH / 2 + 16],
        [-plateW / 2 + 16, plateH / 2 - 16],
        [plateW / 2 - 16, plateH / 2 - 16],
      ].map(([rx, ry], idx) => (
        <Circle
          key={idx}
          x={rx}
          y={ry}
          anchorX={0.5}
          anchorY={0.5}
          radius={5}
          fill="#6B4E20"
          stroke="#F7E6B7"
          strokeWidth={1}
        />
      ))}

      {/* 左側のアンティーク時計アイコン */}
      <Group x={clockX} y={0}>
        <Circle
          anchorX={0.5}
          anchorY={0.5}
          radius={28}
          fill="#FAF4E6"
          stroke="#5A411A"
          strokeWidth={3.5}
        />
        <Line
          x1={0}
          y1={0}
          x2={Math.sin(hourAngle) * 13}
          y2={-Math.cos(hourAngle) * 13}
          stroke="#2A1D0D"
          strokeWidth={3.2}
          cap="round"
        />
        <Line
          x1={0}
          y1={0}
          x2={Math.sin(minuteAngle) * 19}
          y2={-Math.cos(minuteAngle) * 19}
          stroke="#2A1D0D"
          strokeWidth={2.2}
          cap="round"
        />
        <Circle anchorX={0.5} anchorY={0.5} radius={3} fill="#8C2318" />
      </Group>

      {/* "Q. 章見出し" テキスト */}
      <Text
        x={-plateW / 2 + 104}
        y={2}
        anchorX={0}
        anchorY={0.5}
        maxWidth={plateW - 128}
        fontFamily={[FONT.serif, FONT.sans]}
        fontSize={38}
        fontWeight={800}
        color="#1E1409"
      >
        {`Q. ${meta.qTag}`}
      </Text>
    </Group>
  );
}
