import { Easings, Group, Image, Rect, Text, interpolate, useCurrentFrame } from '@celesta.studio/react';
import { Circle, Line, Polyline } from '@celesta.studio/shapes';
import { CANVAS, COLORS, FONT } from '../theme.ts';
import { StickyNote } from '../ui/StickyNote.tsx';
import type { VoiceBundle } from '../voice.ts';

export interface SceneProps {
  voice: VoiceBundle;
}

/**
 * S2 Q. 本当に蛾？（0:10–0:31）
 * 1) 簡潔な電気リレー回路図解（無音でもスイッチの仕組みと蛾の挟まりが直感理解できる）
 * 2) 接点へ寄って同座標マッチカット → 実写風リレー盤ジオラマの蛾へ転換
 * 3) 1947年実写日誌（NH 96566-KN）を静かに提示し、15:45 / Relay #70 Panel F を読ませる
 */
export function Scene2Relay({ voice }: SceneProps) {
  const frame = useCurrentFrame();
  const { plan } = voice;

  const s2 = plan.scene('s2');
  const s2_02 = plan.range('s2_02');
  const s2_04 = plan.range('s2_04');

  const cx = CANVAS.width / 2;

  // Part A (図解) -> Part B (マッチカットでリレー盤ジオラマ) -> Part C (実写日誌)
  const matchCutFrame = s2_02.from + 14;
  const toDiorama = interpolate(frame, [matchCutFrame, matchCutFrame + 10], [0, 1], {
    easing: Easings.easeInOutCubic,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const toLogbook = interpolate(frame, [s2_04.from - 6, s2_04.from + 12], [0, 1], {
    easing: Easings.easeInOutCubic,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // 図解内：リレー接点がカチカチ開閉して電流が流れ、s2_02 で蛾が挟まって停止！
  const isJammed = frame >= s2_02.from - 2;
  const switchClosed = isJammed ? false : Math.floor((frame - s2.from) / 14) % 2 === 0;
  const armAngle = isJammed ? -16 : (switchClosed ? 0 : -24);
  const pulsePos = ((frame - s2.from) % 24) / 24;

  // マッチカット直前に接点へキュッと寄る
  const diagramZoom = interpolate(frame, [s2_02.from + 2, matchCutFrame + 10], [1, 1.35], {
    easing: Easings.easeInCubic,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // ジオラマ：マッチカット後に蛾へゆっくり寄る（s2_03 のツッコミに合わせて静止）
  const dioramaZoom = interpolate(frame, [matchCutFrame, s2_02.from + 44], [1.22, 1.62], {
    easing: Easings.easeOutCubic,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // 日誌：あえてほぼ動かさず静かに読ませる
  const logZoom = interpolate(frame, [s2_04.from, s2.from + s2.durationInFrames], [1.02, 1.08], {
    easing: Easings.easeOutQuad,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const wireColor = isJammed ? COLORS.accentRed : (switchClosed ? '#58D1FF' : '#4E5D70');

  return (
    <Group>
      {/* === Part A: 電気リレーの仕組み図解（ブループリント風・疎で明快） === */}
      {toDiorama < 1 ? (
        <Group opacity={1 - toDiorama}>
          <Rect width={CANVAS.width} height={CANVAS.height} fill="#12161E" />

          {/* 背景の極細設計図グリッド */}
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
            <Line
              key={`gv-${i}`}
              x1={i * 120}
              y1={0}
              x2={i * 120}
              y2={CANVAS.height}
              stroke="#58D1FF12"
              strokeWidth={1}
            />
          ))}
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((i) => (
            <Line
              key={`gh-${i}`}
              x1={0}
              y1={i * 150}
              x2={CANVAS.width}
              y2={i * 150}
              stroke="#58D1FF12"
              strokeWidth={1}
            />
          ))}

          {/* 上部見出し */}
          <Group x={cx} y={240}>
            <Text
              x={0}
              y={-34}
              anchorX={0.5}
              anchorY={0.5}
              fontFamily={FONT.mono}
              fontSize={22}
              fontWeight={600}
              color="#58D1FF"
              style={{ align: 'center', letterSpacing: 4 }}
            >
              HARVARD MARK II · 1947
            </Text>
            <Text
              x={0}
              y={22}
              anchorX={0.5}
              anchorY={0.5}
              fontFamily={FONT.serif}
              fontSize={48}
              fontWeight={700}
              color="#F2F5FA"
              style={{ align: 'center' }}
            >
              電気で動くスイッチ「リレー」
            </Text>
          </Group>

          {/* 回路図解本体（中心 y=760 — ジオラマの蛾と同じ中心座標に揃えてマッチカット！） */}
          <Group x={cx} y={760} scale={diagramZoom}>
            {/* 左：電磁コイル */}
            <Rect
              x={-280}
              y={0}
              anchorX={0.5}
              anchorY={0.5}
              width={140}
              height={210}
              cornerRadius={12}
              fill="#1E2530"
              stroke={{ paint: { type: 'solid', color: '#D48A45' }, width: 4 }}
            />
            {[-70, -42, -14, 14, 42, 70].map((cy) => (
              <Line
                key={cy}
                x1={-338}
                y1={cy}
                x2={-222}
                y2={cy}
                stroke="#E89E54"
                strokeWidth={5}
                cap="round"
              />
            ))}
            <Text
              x={-280}
              y={144}
              anchorX={0.5}
              anchorY={0.5}
              fontFamily={FONT.sans}
              fontSize={24}
              fontWeight={700}
              color="#E8B878"
              style={{ align: 'center' }}
            >
              電磁コイル
            </Text>

            {/* 入力線（左 → 接点） */}
            <Line x1={-160} y1={0} x2={-48} y2={0} stroke={wireColor} strokeWidth={7} cap="round" />
            {/* 出力線（接点 → 右） */}
            <Line x1={96} y1={0} x2={340} y2={0} stroke={wireColor} strokeWidth={7} cap="round" />

            {/* 電流パルス粒子（通電中のみ流れる） */}
            {switchClosed && !isJammed ? (
              <>
                <Circle
                  x={-160 + pulsePos * 500}
                  y={0}
                  anchorX={0.5}
                  anchorY={0.5}
                  radius={11}
                  fill="#8CE8FF"
                />
                <Circle
                  x={-160 + ((pulsePos + 0.5) % 1) * 500}
                  y={0}
                  anchorX={0.5}
                  anchorY={0.5}
                  radius={11}
                  fill="#8CE8FF"
                />
              </>
            ) : null}

            {/* 接点ピボット（左）と固定接点（右） */}
            <Circle x={-48} y={0} anchorX={0.5} anchorY={0.5} radius={16} fill="#DCE6F2" stroke="#12161E" strokeWidth={3} />
            <Circle x={96} y={0} anchorX={0.5} anchorY={0.5} radius={16} fill="#DCE6F2" stroke="#12161E" strokeWidth={3} />

            {/* 可動スイッチアーム */}
            <Group x={-48} y={0} rotation={armAngle}>
              <Line x1={0} y1={0} x2={144} y2={0} stroke="#F5F8FC" strokeWidth={9} cap="round" />
            </Group>

            {/* 状態インジケーター（ON / OFF / ERROR） */}
            <Group x={240} y={-110}>
              <Rect
                anchorX={0.5}
                anchorY={0.5}
                width={200}
                height={56}
                cornerRadius={8}
                fill={isJammed ? '#4A1212' : (switchClosed ? '#0D384F' : '#1E242E')}
                stroke={{ paint: { type: 'solid', color: isJammed ? COLORS.accentRed : (switchClosed ? '#58D1FF' : '#5E6C7E') }, width: 2.5 }}
              />
              <Text
                anchorX={0.5}
                anchorY={0.5}
                fontFamily={FONT.mono}
                fontSize={24}
                fontWeight={700}
                color={isJammed ? '#FF7A70' : (switchClosed ? '#8CE8FF' : '#9AA8BA')}
                style={{ align: 'center' }}
              >
                {isJammed ? 'ERROR: HALT' : (switchClosed ? 'SWITCH: ON' : 'SWITCH: OFF')}
              </Text>
            </Group>

            {/* 接点の隙間に挟まる蛾の象徴図形（s2_02 で登場） */}
            {isJammed ? (
              <Group x={38} y={-14}>
                <Circle anchorX={0.5} anchorY={0.5} radius={74} fill="#C8372D28" stroke={COLORS.accentRed} strokeWidth={4} dash={[14, 10]} />
                <Polyline points={[[-28, -14], [0, 0], [-24, 18]]} stroke="#F6E28B" strokeWidth={6} cap="round" />
                <Polyline points={[[28, -14], [0, 0], [24, 18]]} stroke="#F6E28B" strokeWidth={6} cap="round" />
                <Circle anchorX={0.5} anchorY={0.5} radius={10} fill="#F6E28B" />
              </Group>
            ) : null}

            <Text
              x={38}
              y={144}
              anchorX={0.5}
              anchorY={0.5}
              fontFamily={FONT.sans}
              fontSize={24}
              fontWeight={700}
              color={isJammed ? '#FF7A70' : '#DCE6F2'}
              style={{ align: 'center' }}
            >
              {isJammed ? '接点の隙間に蛾が挟まった！' : '金属接点（ON / OFF）'}
            </Text>
          </Group>
        </Group>
      ) : null}

      {/* === Part B: マッチカット → リレー盤ジオラマの蛾 === */}
      {toDiorama > 0 && toLogbook < 1 ? (
        <Group opacity={toDiorama * (1 - toLogbook)}>
          <Rect width={CANVAS.width} height={CANVAS.height} fill="#14110E" />
          {/* relay-board.jpg の蛾 (0.54, 0.49) が画面中央 (cx, 760) に来るよう配置 */}
          <Group x={cx} y={760} scale={dioramaZoom}>
            <Image
              src="./assets/relay-board.jpg"
              x={-(0.54 - 0.5) * 1280}
              y={-(0.49 - 0.5) * 960}
              anchorX={0.5}
              anchorY={0.5}
              width={1280}
              height={960}
              fit="cover"
            />
            {/* 蛾の中央にピタッと合うターゲットリング */}
            <Circle
              anchorX={0.5}
              anchorY={0.5}
              radius={108}
              rotation={frame * 0.8}
              fill="#00000000"
              stroke={COLORS.marisaAccent}
              strokeWidth={3.5}
              dash={[20, 12]}
              cap="round"
            />
            <Rect
              x={0}
              y={-148}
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
              y={-148}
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
        </Group>
      ) : null}

      {/* === Part C: 1947年実写日誌（静かに証拠を見せる） === */}
      {toLogbook > 0 ? (
        <Group opacity={toLogbook}>
          <Image src="./assets/desk-1947.jpg" width={CANVAS.width} height={CANVAS.height} fit="cover" />
          <Group x={cx} y={760} scale={logZoom}>
            <Rect x={10} y={16} anchorX={0.5} anchorY={0.5} width={960} height={760} cornerRadius={6} fill="#00000066" />
            <Image
              src="./assets/logbook-nh96566.jpg"
              anchorX={0.5}
              anchorY={0.5}
              width={960}
              height={760}
              fit="cover"
            />
            {/* 書き込み位置に付箋をポンポンと重ねる */}
            <StickyNote
              x={-960 / 2 + 0.14 * 960}
              y={-760 / 2 + 0.48 * 760}
              text="15:45"
              enterFrame={s2_04.from + 18}
              rotation={-3.2}
              width={150}
              fontSize={24}
            />
            <StickyNote
              x={-960 / 2 + 0.65 * 960}
              y={-760 / 2 + 0.46 * 760}
              text="Relay #70 Panel F"
              enterFrame={s2_04.from + 30}
              rotation={2.0}
              width={300}
              fontSize={22}
            />
          </Group>
        </Group>
      ) : null}
    </Group>
  );
}
