import { Easings, Group, Rect, Text, interpolate, useCurrentFrame } from '@celesta.studio/react';
import { Path, parseSvgPath } from '@celesta.studio/shapes';
import { COLORS, FONT, WORLD } from '../theme.ts';
import type { VoiceBundle } from '../voice.ts';
import { EdisonArea } from './EdisonArea.tsx';
import { LogbookArea } from './LogbookArea.tsx';
import { RelayArea } from './RelayArea.tsx';

export interface DeskWorldProps {
  voice: VoiceBundle;
}

// S6 引き構図で1870年代の手紙と1947年の日誌を優雅に結ぶ「70年」アーク
const BRIDGE_ARC = parseSvgPath('M 2070 640 Q 2740 310 3420 550');

/**
 * 左（1870年代）— 中央（1947年日誌）— 右（Mark II リレー盤）を
 * 1枚の広大な真上視点作業机として配置する。
 */
export function DeskWorld({ voice }: DeskWorldProps) {
  const frame = useCurrentFrame();
  const s6 = voice.plan.scene('s6');
  const s6_03 = voice.plan.range('s6_03');

  const arcProgress = interpolate(
    frame,
    [s6.from + 24, s6.from + 68],
    [0, 1],
    { easing: Easings.easeOutCubic, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const arcFadeOut = interpolate(
    frame,
    [s6_03.from - 6, s6_03.from + 12],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  return (
    <Group>
      {/* 画面外引き時にも黒抜けしない深い暗色ベース */}
      <Rect x={-1200} y={-1400} width={WORLD.width + 2400} height={WORLD.height + 2800} fill={COLORS.bgDark} />

      <EdisonArea voice={voice} />
      <LogbookArea voice={voice} />
      <RelayArea voice={voice} />

      {/* 1870年代の机と1947年の机の境界を自然に馴染ませるソフトシャドウ帯 */}
      <Rect
        x={WORLD.logbook.deskX - 240}
        y={-1200}
        width={480}
        height={4600}
        fill={{
          type: 'linear',
          start: { x: 0, y: 0 },
          end: { x: 480, y: 0 },
          stops: [
            { offset: 0, color: '#1A120C00' },
            { offset: 0.5, color: '#1A120CE0' },
            { offset: 1, color: '#1A120C00' },
          ],
        }}
      />

      {/* 1947年机とリレーエリアの継ぎ目を馴染ませるソフト帯 */}
      <Rect
        x={WORLD.relay.deskX - 200}
        y={-1200}
        width={400}
        height={4600}
        fill={{
          type: 'linear',
          start: { x: 0, y: 0 },
          end: { x: 400, y: 0 },
          stops: [
            { offset: 0, color: '#1A120C00' },
            { offset: 0.5, color: '#1A120CB8' },
            { offset: 1, color: '#1A120C00' },
          ],
        }}
      />

      {/* S6: 1870年代の手紙と1947年日誌を結ぶ「70年」アーク */}
      {arcProgress > 0 && arcFadeOut > 0 ? (
        <Group opacity={arcFadeOut}>
          <Path
            commands={BRIDGE_ARC}
            stroke={COLORS.marisaAccent}
            strokeWidth={7}
            dash={[22, 14]}
            cap="round"
            progress={arcProgress}
          />
          {arcProgress > 0.45 ? (
            <Group
              x={2740}
              y={420}
              opacity={interpolate(arcProgress, [0.45, 0.85], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}
            >
              <Rect
                anchorX={0.5}
                anchorY={0.5}
                width={300}
                height={76}
                cornerRadius={38}
                fill="#18120DE8"
                stroke={{ paint: { type: 'solid', color: COLORS.marisaAccent }, width: 3 }}
              />
              <Text
                anchorX={0.5}
                anchorY={0.5}
                fontFamily={[FONT.serif, FONT.mono]}
                fontSize={38}
                fontWeight={700}
                color={COLORS.marisaAccent}
                style={{ align: 'center' }}
              >
                70 YEARS
              </Text>
            </Group>
          ) : null}
        </Group>
      ) : null}
    </Group>
  );
}
