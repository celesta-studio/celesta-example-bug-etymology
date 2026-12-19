import { Easings, Group, Image, Rect, Span, Text, interpolate, spring, useCurrentFrame } from '@celesta.studio/react';
import { CANVAS, COLORS, FONT, FPS } from '../theme.ts';
import type { VoiceBundle } from '../voice.ts';

export interface SceneProps {
  voice: VoiceBundle;
}

/**
 * S6 締め（1:50–2:09）
 * 1) 1878 × 1947 上下スプリット比較 ＋ 70 YEARS エンブレム
 * 2) 「言葉が先、蛾はあと。」の発話に合わせて、大胆な余白の特大ミニマル・タイポグラフィへ一転（決めカット）
 * 3) 最後の1行で暗がりから実写日誌の蛾が静かに浮かび上がり、S1 と対になる円環の余韻で締める
 */
export function Scene6Finale({ voice }: SceneProps) {
  const frame = useCurrentFrame();
  const { plan } = voice;

  const s6 = plan.scene('s6');
  const s6_02 = plan.range('s6_02');
  const s6_03 = plan.range('s6_03');
  const s6_04 = plan.range('s6_04');

  const cx = CANVAS.width / 2;

  // s6_02 の後半（「言葉が先、蛾はあと。」のタイミング）で特大ミニマル決めカットへ切り替える
  const punchFrame = s6_02.from + Math.round(s6_02.durationInFrames * 0.36);
  const toMinimal = interpolate(frame, [punchFrame - 4, punchFrame + 8], [0, 1], {
    easing: Easings.easeOutExpo,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // s6_04 で静かな実写の蛾の余韻へ
  const toEpilogue = interpolate(frame, [s6_04.from - 6, s6_04.from + 14], [0, 1], {
    easing: Easings.easeInOutCubic,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const splitEnter = spring({
    frame: Math.max(0, frame - s6.from),
    fps: FPS,
    config: { stiffness: 240, damping: 24 },
  });

  const line1Pop = frame >= punchFrame
    ? spring({ frame: frame - punchFrame, fps: FPS, config: { stiffness: 320, damping: 22 } })
    : 0;
  const line2Pop = frame >= punchFrame + 16
    ? spring({ frame: frame - (punchFrame + 16), fps: FPS, config: { stiffness: 320, damping: 22 } })
    : 0;

  const yearsPop = frame >= s6_03.from
    ? spring({ frame: frame - s6_03.from, fps: FPS, config: { stiffness: 260, damping: 22 } })
    : 0;

  const epilogueZoom = interpolate(frame, [s6_04.from, plan.durationInFrames], [1.0, 1.09], {
    easing: Easings.easeOutQuad,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <Group>
      {/* === Phase 1: 1878 × 1947 上下スプリット比較 === */}
      {toMinimal < 1 ? (
        <Group opacity={1 - toMinimal}>
          <Rect width={CANVAS.width} height={CANVAS.height} fill="#120E0B" />

          {/* 上半分：1878 エジソン（言葉が先） */}
          <Group x={0} y={140 + (1 - splitEnter) * -30} clip={{ width: CANVAS.width, height: 500 }}>
            <Image src="./assets/edison-lab-1870s.jpg" x={0} y={-280} width={CANVAS.width} height={1400} fit="cover" />
            <Rect width={CANVAS.width} height={500} fill="#160F09A8" />
            <Text x={90} y={120} anchorX={0} anchorY={0.5} fontFamily={FONT.latinSerif} fontSize={88} fontWeight={700} color="#F2DCA6">
              1878
            </Text>
            <Text x={90} y={220} anchorX={0} anchorY={0.5} fontFamily={FONT.serif} fontSize={44} fontWeight={700} color="#FAF3E6">
              言葉としての「バグ」
            </Text>
            <Text x={90} y={288} anchorX={0} anchorY={0.5} fontFamily={FONT.latinSerif} fontSize={32} color="#E8C996">
              “Bugs”—little faults and difficulties
            </Text>
          </Group>

          {/* 下半分：1947 Mark II 実写日誌（蛾はあと） */}
          <Group x={0} y={660 + (1 - splitEnter) * 30} clip={{ width: CANVAS.width, height: 520 }}>
            <Image src="./assets/logbook-nh96566.jpg" x={0} y={-140} width={CANVAS.width} height={855} fit="cover" />
            <Rect width={CANVAS.width} height={520} fill="#0F0C0AE8" opacity={0.68} />
            <Text x={90} y={145} anchorX={0} anchorY={0.5} fontFamily={FONT.latinSerif} fontSize={88} fontWeight={700} color="#FF7A70">
              1947
            </Text>
            <Text x={90} y={245} anchorX={0} anchorY={0.5} fontFamily={FONT.serif} fontSize={44} fontWeight={700} color="#FAF3E6">
              本物の虫だった第1号
            </Text>
            <Text x={90} y={312} anchorX={0} anchorY={0.5} fontFamily={FONT.latinSerif} fontSize={32} color="#FAF0D7">
              First actual case of bug being found.
            </Text>
          </Group>

          {/* 中央の分割ゴールドライン＋70 YEARS エンブレム */}
          <Rect x={0} y={648} width={CANVAS.width} height={4} fill="#DFBE75" />
          <Group x={cx} y={650}>
            <Rect anchorX={0.5} anchorY={0.5} width={330} height={82} cornerRadius={41} fill="#18120DF5" stroke={{ paint: { type: 'solid', color: '#DFBE75' }, width: 3 }} />
            <Text anchorX={0.5} anchorY={0.5} fontFamily={FONT.latinSerif} fontSize={42} fontWeight={700} color="#FAF0D7" style={{ align: 'center', letterSpacing: 3 }}>
              70 YEARS
            </Text>
          </Group>
        </Group>
      ) : null}

      {/* === Phase 2: 特大ミニマル決めカット「言葉が先、蛾はあと。」 === */}
      {toMinimal > 0 && toEpilogue < 1 ? (
        <Group opacity={toMinimal * (1 - toEpilogue)}>
          <Rect width={CANVAS.width} height={CANVAS.height} fill="#0B0908" />

          <Group x={cx} y={690}>
            <Text
              x={0}
              y={-180}
              anchorX={0.5}
              anchorY={0.5}
              fontFamily={FONT.mono}
              fontSize={24}
              fontWeight={600}
              color="#D6B16A"
              style={{ align: 'center', letterSpacing: 8 }}
            >
              1878 ─── 1947
            </Text>

            {/* 1行目：言葉が先、 */}
            <Text
              x={0}
              y={-52 + (1 - line1Pop) * 24}
              anchorX={0.5}
              anchorY={0.5}
              opacity={Math.min(1, line1Pop)}
              fontFamily={FONT.serif}
              fontSize={106}
              fontWeight={700}
              color="#FAF3E6"
              style={{ align: 'center', letterSpacing: 6 }}
            >
              言葉が先、
            </Text>

            {/* 2行目：蛾はあと。 */}
            <Text
              x={0}
              y={96 + (1 - line2Pop) * 24}
              anchorX={0.5}
              anchorY={0.5}
              opacity={Math.min(1, line2Pop)}
              fontFamily={FONT.serif}
              fontSize={106}
              fontWeight={700}
              color="#F0B94B"
              style={{ align: 'center', letterSpacing: 6 }}
            >
              蛾はあと。
            </Text>

            {/* ずんだもん「70年越しの言葉遊びだったのだ！」で下のサブコピーが静かに点灯 */}
            {yearsPop > 0 ? (
              <Group y={230} opacity={Math.min(1, yearsPop)}>
                <Rect anchorX={0.5} anchorY={0.5} width={440} height={58} cornerRadius={29} fill="#1D1610" stroke={{ paint: { type: 'solid', color: '#D6B16A88' }, width: 2 }} />
                <Text anchorX={0.5} anchorY={0.5} fontFamily={FONT.serif} fontSize={28} fontWeight={700} color="#E8D6B5" style={{ align: 'center' }}>
                  70年越しの言葉遊び
                </Text>
              </Group>
            ) : null}
          </Group>
        </Group>
      ) : null}

      {/* === Phase 3: 暗がりから実写の蛾が静かに浮かび上がる余韻（S1と対になる円環） === */}
      {toEpilogue > 0 ? (
        <Group opacity={toEpilogue}>
          <Rect width={CANVAS.width} height={CANVAS.height} fill="#0B0908" />

          {/* 実写日誌の蛾（NH 96566-KN）を中央に静かに大きく据える */}
          <Group x={cx} y={660} scale={epilogueZoom}>
            <Group x={-460} y={-340} clip={{ width: 920, height: 680, cornerRadius: 12 }}>
              <Image
                src="./assets/logbook-nh96566.jpg"
                x={-80}
                y={-380}
                width={1580}
                height={1250}
                fit="cover"
              />
            </Group>
            <Rect anchorX={0.5} anchorY={0.5} width={920} height={680} cornerRadius={12} fill="#00000000" stroke={{ paint: { type: 'solid', color: '#D6B16A55' }, width: 2 }} />
          </Group>

          {/* 控えめなアーカイブ結び */}
          <Group x={cx} y={1100}>
            <Text x={0} y={-20} anchorX={0.5} anchorY={0.5} fontFamily={FONT.serif} fontSize={30} fontWeight={700} color="#FAF3E6" style={{ align: 'center' }}>
              スミソニアン国立アメリカ歴史博物館 所蔵<Span color="#B8A994">（現在は非展示）</Span>
            </Text>
            <Text x={0} y={32} anchorX={0.5} anchorY={0.5} fontFamily={FONT.sans} fontSize={24} fontWeight={500} color="#D6B16A" style={{ align: 'center', letterSpacing: 4 }}>
              出典は概要欄に
            </Text>
          </Group>
        </Group>
      ) : null}
    </Group>
  );
}
