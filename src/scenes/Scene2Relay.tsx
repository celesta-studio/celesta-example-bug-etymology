import { Easings, Group, Image, Rect, Text, interpolate, useCurrentFrame } from '@celesta.studio/react';
import { Circle, Polyline } from '@celesta.studio/shapes';
import { CANVAS, COLORS, FONT, FPS } from '../theme.ts';
import { StickyNote } from '../ui/StickyNote.tsx';
import type { VoiceBundle } from '../voice.ts';

export interface SceneProps {
  voice: VoiceBundle;
}

/**
 * S2 Q. 本当に蛾？（0:10–0:31）
 * 1) Mark II リレー盤ジオラマへキレよく横パン＆マクロ拡大（二重逆回転リング＋波紋パルス＋電気スパーク）
 * 2) s2_04 で1947年机＋実写日誌へ滑らかにパン戻りし、15:45 / Relay #70 Panel F 付箋を貼る
 */
export function Scene2Relay({ voice }: SceneProps) {
  const frame = useCurrentFrame();
  const { plan } = voice;

  const s2 = plan.scene('s2');
  const s2_02 = plan.range('s2_02');
  const s2_03 = plan.range('s2_03');
  const s2_04 = plan.range('s2_04');

  const cx = CANVAS.width / 2;
  const lbW = 980;
  const lbH = 775;

  // 横パン遷移：リレー盤 (0) -> 日誌 (1)
  const panToLog = interpolate(frame, [s2_04.from - 8, s2_04.from + 24], [0, 1], {
    easing: Easings.easeOutExpo,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // リレー盤：全体見渡し (1.02x) -> 接点の蛾へマクロ大拡大 (2.05x)
  const relayZoom = interpolate(
    frame,
    [s2.from, s2.from + 36, s2_02.from, s2_02.from + 28, s2_04.from - 6],
    [0.92, 1.15, 1.38, 2.02, 2.16],
    { easing: Easings.easeOutCubic, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  // ずんだもん「ほら、やっぱり虫なのだ！」でパンチズーム
  const dZ = frame - s2_03.from;
  const punch = dZ >= 0 && dZ < 18
    ? (dZ < 5 ? Easings.easeOutCubic(dZ / 5) : 1 - Easings.easeOutCubic((dZ - 5) / 13)) * 0.12
    : 0;

  // s2_02 蛾発見の瞬間シェイク
  const dMoth = frame - s2_02.from;
  const shakeX = dMoth >= 0 && dMoth < 10 ? Math.sin(frame * 2.8) * (1 - dMoth / 10) * 10 : 0;
  const shakeY = dMoth >= 0 && dMoth < 10 ? Math.cos(frame * 3.1) * (1 - dMoth / 10) * 8 : 0;

  const tSec = frame / FPS;
  const relayRot = interpolate(frame, [s2.from, s2_02.from, s2_02.from + 28], [-1.2, 0.8, 1.4], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  }) + Math.sin(tSec * 1.0) * 0.4;

  // ターゲットリング＆波紋パルス
  const ringProgress = interpolate(frame, [s2_02.from + 4, s2_02.from + 20], [0, 1], {
    easing: Easings.easeOutCubic,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const pulseCycle = ((Math.max(0, frame - s2_02.from)) % 34) / 34;

  // 日誌パートの緩やかな寄り
  const logZoom = interpolate(frame, [s2_04.from, s2.from + s2.durationInFrames], [1.05, 1.20], {
    easing: Easings.easeOutCubic,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <Group>
      <Rect width={CANVAS.width} height={CANVAS.height} fill="#14110E" />

      {/* === Part A: Mark II リレー盤ジオラマ === */}
      {panToLog < 1 ? (
        <Group x={-panToLog * 1100 + shakeX} y={shakeY} opacity={1 - panToLog * 0.4}>
          <Group x={cx} y={760} scale={relayZoom + punch} rotation={relayRot}>
            <Image
              src="./assets/relay-board.jpg"
              x={-(0.54 - 0.5) * 1340}
              y={-(0.49 - 0.5) * 1005}
              anchorX={0.5}
              anchorY={0.5}
              width={1340}
              height={1005}
              fit="cover"
            />
            {ringProgress > 0 ? (
              <Group opacity={ringProgress}>
                {/* 広がる外周波紋 */}
                <Circle
                  anchorX={0.5}
                  anchorY={0.5}
                  radius={108 + pulseCycle * 64}
                  fill="#00000000"
                  stroke={COLORS.marisaAccent}
                  strokeWidth={2.5}
                  opacity={(1 - pulseCycle) * 0.7}
                />
                {/* 外側正回転リング */}
                <Circle
                  anchorX={0.5}
                  anchorY={0.5}
                  radius={110 + (1 - ringProgress) * 22}
                  rotation={frame * 1.4}
                  fill="#00000000"
                  stroke={COLORS.marisaAccent}
                  strokeWidth={4.2}
                  dash={[22, 12]}
                  cap="round"
                />
                {/* 内側逆回転リング */}
                <Circle
                  anchorX={0.5}
                  anchorY={0.5}
                  radius={88}
                  rotation={-frame * 1.9}
                  fill="#00000000"
                  stroke="#FFF4CC88"
                  strokeWidth={2}
                  dash={[10, 14]}
                  cap="round"
                />
                {/* 接点スパーク点滅 */}
                {(frame % 17 === 0 || frame % 17 === 1 || frame % 23 === 0) ? (
                  <Group>
                    <Polyline points={[[-40, -16], [-22, -4], [-28, 6], [-10, 14]]} stroke="#FFF7B2" strokeWidth={3.8} cap="round" />
                    <Polyline points={[[16, -24], [32, -10], [22, 2], [40, 12]]} stroke="#FFE066" strokeWidth={3.4} cap="round" />
                  </Group>
                ) : null}
                {/* 上部ラベル */}
                <Rect
                  x={0}
                  y={-150}
                  anchorX={0.5}
                  anchorY={0.5}
                  width={254}
                  height={40}
                  cornerRadius={6}
                  fill="#14100CE8"
                  stroke={{ paint: { type: 'solid', color: COLORS.marisaAccent }, width: 1.8 }}
                />
                <Text
                  x={0}
                  y={-150}
                  anchorX={0.5}
                  anchorY={0.5}
                  fontFamily={FONT.mono}
                  fontSize={17}
                  fontWeight={700}
                  color={COLORS.marisaAccent}
                  style={{ align: 'center' }}
                >
                  RELAY #70 · PANEL F
                </Text>
              </Group>
            ) : null}
          </Group>
        </Group>
      ) : null}

      {/* === Part B: 1947年実写日誌へ横パン戻り＆付箋 === */}
      {panToLog > 0 ? (
        <Group x={(1 - panToLog) * 1100}>
          <Group x={cx} y={760} scale={logZoom} rotation={Math.sin(tSec * 0.8) * 0.3}>
            <Image src="./assets/desk-1947.jpg" anchorX={0.5} anchorY={0.5} width={2100} height={2400} fit="cover" />
            <Rect x={12} y={18} anchorX={0.5} anchorY={0.5} width={lbW + 14} height={lbH + 14} cornerRadius={6} fill="#00000068" />
            <Image
              src="./assets/logbook-nh96566.jpg"
              anchorX={0.5}
              anchorY={0.5}
              width={lbW}
              height={lbH}
              fit="cover"
            />
            <StickyNote
              x={-lbW / 2 + 0.14 * lbW}
              y={-lbH / 2 + 0.48 * lbH}
              text="15:45"
              enterFrame={s2_04.from + 18}
              rotation={-3.4}
              width={150}
              fontSize={24}
            />
            <StickyNote
              x={-lbW / 2 + 0.65 * lbW}
              y={-lbH / 2 + 0.46 * lbH}
              text="Relay #70 Panel F"
              enterFrame={s2_04.from + 30}
              rotation={2.2}
              width={300}
              fontSize={22}
            />
          </Group>
        </Group>
      ) : null}
    </Group>
  );
}
