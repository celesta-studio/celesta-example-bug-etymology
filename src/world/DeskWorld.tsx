import { Easings, Group, Rect, Text, interpolate, spring, useCurrentFrame } from '@celesta.studio/react';
import { Circle, Path, parseSvgPath } from '@celesta.studio/shapes';
import { COLORS, FONT, FPS, WORLD } from '../theme.ts';
import type { VoiceBundle } from '../voice.ts';
import { EdisonArea } from './EdisonArea.tsx';
import { LogbookArea } from './LogbookArea.tsx';
import { RelayArea } from './RelayArea.tsx';

export interface DeskWorldProps {
  voice: VoiceBundle;
}

// S6 引き構図で1878年の手紙と1947年の日誌を結ぶ優雅な二重ゴールドアーク
const BRIDGE_ARC_MAIN = parseSvgPath('M 2070 640 Q 2755 240 3440 550');
const BRIDGE_ARC_INNER = parseSvgPath('M 2070 656 Q 2755 268 3440 566');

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
    [s6.from + 18, s6.from + 60],
    [0, 1],
    { easing: Easings.easeOutCubic, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const arcFadeOut = interpolate(
    frame,
    [s6_03.from - 6, s6_03.from + 12],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const emblemPop = arcProgress > 0.35
    ? spring({ frame: Math.max(0, frame - (s6.from + 34)), fps: FPS, config: { stiffness: 260, damping: 20 } })
    : 0;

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

      {/* S6: 1878年と1947年を結ぶアンティーク年表風「70 YEARS」エンブレム＆二重アーク */}
      {arcProgress > 0 && arcFadeOut > 0 ? (
        <Group opacity={arcFadeOut}>
          {/* 外側ゴールド実線アーク */}
          <Path
            commands={BRIDGE_ARC_MAIN}
            stroke="#E7C882"
            strokeWidth={6}
            cap="round"
            progress={arcProgress}
          />
          {/* 内側極細破線アーク */}
          <Path
            commands={BRIDGE_ARC_INNER}
            stroke="#E7C88288"
            strokeWidth={3}
            dash={[16, 14]}
            cap="round"
            progress={arcProgress}
          />

          {/* 起点ピン (1878) */}
          <Group x={2070} y={640}>
            <Circle anchorX={0.5} anchorY={0.5} radius={26} fill="#E7C88233" stroke="#E7C882" strokeWidth={3} />
            <Circle anchorX={0.5} anchorY={0.5} radius={11} fill="#E7C882" />
            <Rect x={0} y={-54} anchorX={0.5} anchorY={0.5} width={132} height={42} cornerRadius={6} fill="#17110CE8" stroke={{ paint: { type: 'solid', color: '#D4B066' }, width: 2 }} />
            <Text x={0} y={-54} anchorX={0.5} anchorY={0.5} fontFamily={FONT.latinSerif} fontSize={28} fontWeight={700} color="#F2DCA6" style={{ align: 'center' }}>
              1878
            </Text>
          </Group>

          {/* 終点ピン (1947) */}
          {arcProgress > 0.85 ? (
            <Group x={3440} y={550} opacity={interpolate(arcProgress, [0.85, 1], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}>
              <Circle anchorX={0.5} anchorY={0.5} radius={26} fill="#E7C88233" stroke="#E7C882" strokeWidth={3} />
              <Circle anchorX={0.5} anchorY={0.5} radius={11} fill="#E7C882" />
              <Rect x={0} y={-54} anchorX={0.5} anchorY={0.5} width={132} height={42} cornerRadius={6} fill="#17110CE8" stroke={{ paint: { type: 'solid', color: '#D4B066' }, width: 2 }} />
              <Text x={0} y={-54} anchorX={0.5} anchorY={0.5} fontFamily={FONT.latinSerif} fontSize={28} fontWeight={700} color="#F2DCA6" style={{ align: 'center' }}>
                1947
              </Text>
            </Group>
          ) : null}

          {/* 頂点：洒落たアンティーク真鍮エンブレム「70 YEARS」 */}
          {emblemPop > 0 ? (
            <Group x={2755} y={365} scale={0.78 + 0.22 * emblemPop} opacity={Math.min(1, emblemPop)}>
              <Rect x={10} y={14} anchorX={0.5} anchorY={0.5} width={450} height={154} cornerRadius={14} fill="#00000080" />
              <Rect
                anchorX={0.5}
                anchorY={0.5}
                width={450}
                height={154}
                cornerRadius={14}
                fill="#1A130DF2"
                stroke={{ paint: { type: 'solid', color: '#DFBE75' }, width: 4 }}
              />
              <Rect
                anchorX={0.5}
                anchorY={0.5}
                width={428}
                height={132}
                cornerRadius={9}
                fill="#00000000"
                stroke={{ paint: { type: 'solid', color: '#DFBE7566' }, width: 1.5 }}
              />
              <Text
                x={0}
                y={-32}
                anchorX={0.5}
                anchorY={0.5}
                fontFamily={FONT.mono}
                fontSize={22}
                fontWeight={600}
                color="#D6B16A"
                style={{ align: 'center', letterSpacing: 4 }}
              >
                1878 ─── 1947
              </Text>
              <Text
                x={0}
                y={24}
                anchorX={0.5}
                anchorY={0.5}
                fontFamily={FONT.latinSerif}
                fontSize={68}
                fontWeight={700}
                color="#FAF0D7"
                style={{ align: 'center', letterSpacing: 3 }}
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
