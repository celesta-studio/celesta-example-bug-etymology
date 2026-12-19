import { Easings, Group, Rect, Text, interpolate, spring, useCurrentFrame } from '@celesta.studio/react';
import { Circle, Line } from '@celesta.studio/shapes';
import { SCENE_META } from '../script.ts';
import type { SceneId } from '../script.ts';
import { CANVAS, COLORS, FONT, FPS } from '../theme.ts';
import type { VoiceBundle } from '../voice.ts';

export interface QTagProps {
  voice: VoiceBundle;
}

/**
 * 全画面シーン転換インターミッション「Q.」。
 * 各章（S2〜S5）の開始時に約0.75秒間（22フレーム）、
 * スタイリッシュな全画面タイトルカードとして差し込み、視聴者の視線を一気に切り替える。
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
  const totalCardFrames = 24;
  if (localFrame > totalCardFrames) return null;

  const enter = spring({
    frame: localFrame,
    fps: FPS,
    config: { stiffness: 360, damping: 24, mass: 0.75 },
  });

  const exit = interpolate(localFrame, [totalCardFrames - 6, totalCardFrames], [1, 0], {
    easing: Easings.easeInCubic,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const cx = CANVAS.width / 2;
  const cy = CANVAS.height / 2 - 40;
  const lineW = interpolate(localFrame, [2, 14], [0, 760], {
    easing: Easings.easeOutExpo,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const minuteAngle = ((frame * 3.5) % 360) * (Math.PI / 180);
  const hourAngle = ((frame * 0.4 + 210) % 360) * (Math.PI / 180);

  return (
    <Group opacity={exit}>
      {/* 全画面ディープビンテージ背景（わずかに下の机が透ける濃さ） */}
      <Rect width={CANVAS.width} height={CANVAS.height} fill="#140F0CEB" />

      {/* 上下の装飾ゴールド罫線 */}
      <Rect
        x={cx}
        y={cy - 210}
        anchorX={0.5}
        anchorY={0.5}
        width={lineW}
        height={3}
        fill="#D6B16A"
      />
      <Rect
        x={cx}
        y={cy + 210}
        anchorX={0.5}
        anchorY={0.5}
        width={lineW}
        height={3}
        fill="#D6B16A"
      />

      {/* 中央コンテンツ */}
      <Group x={cx} y={cy} scale={0.84 + 0.16 * enter}>
        {/* 上部：時計アイコン＋真鍮 "QUESTION" バッジ */}
        <Group y={-110}>
          <Rect
            anchorX={0.5}
            anchorY={0.5}
            width={250}
            height={78}
            cornerRadius={39}
            fill={{
              type: 'linear',
              start: { x: 0, y: 0 },
              end: { x: 0, y: 78 },
              stops: [
                { offset: 0, color: '#F0DCAA' },
                { offset: 0.5, color: '#C9A55A' },
                { offset: 1, color: '#997532' },
              ],
            }}
            stroke={{ paint: { type: 'solid', color: '#5A411A' }, width: 3 }}
          />
          {/* 時計アイコン */}
          <Group x={-64} y={0}>
            <Circle
              anchorX={0.5}
              anchorY={0.5}
              radius={24}
              fill="#FAF4E6"
              stroke="#5A411A"
              strokeWidth={3}
            />
            <Line
              x1={0}
              y1={0}
              x2={Math.sin(hourAngle) * 11}
              y2={-Math.cos(hourAngle) * 11}
              stroke="#2A1D0D"
              strokeWidth={3}
              cap="round"
            />
            <Line
              x1={0}
              y1={0}
              x2={Math.sin(minuteAngle) * 16}
              y2={-Math.cos(minuteAngle) * 16}
              stroke="#2A1D0D"
              strokeWidth={2.2}
              cap="round"
            />
            <Circle anchorX={0.5} anchorY={0.5} radius={3} fill={COLORS.accentRed} />
          </Group>
          <Text
            x={26}
            y={2}
            anchorX={0.5}
            anchorY={0.5}
            fontFamily={FONT.latinSerif}
            fontSize={46}
            fontWeight={700}
            color="#1E1409"
            style={{ align: 'center' }}
          >
            Q.
          </Text>
        </Group>

        {/* 特大の章タイトル */}
        <Text
          x={0}
          y={42}
          anchorX={0.5}
          anchorY={0.5}
          maxWidth={920}
          style={{
            fontFamily: FONT.serif,
            fontSize: 78,
            fontWeight: 700,
            lineHeight: 102,
            align: 'center',
            lineBreak: 'phrase',
            fill: { type: 'solid', color: '#FAF3E6' },
            stroke: [{ paint: { type: 'solid', color: '#00000088' }, width: 8 }],
          }}
        >
          {meta.qTag}
        </Text>
      </Group>
    </Group>
  );
}
