import { Easings, Group, Image, Rect, Text, interpolate, spring, useCurrentFrame } from '@celesta.studio/react';
import { Circle, Line, Path, parseSvgPath } from '@celesta.studio/shapes';
import { COLORS, FONT, FPS, WORLD, logbookPoint } from '../theme.ts';
import { StickyNote } from '../ui/StickyNote.tsx';
import type { VoiceBundle } from '../voice.ts';

// 手書き風の赤丸囲みパス（相対座標、中心 (0, 0)）
const HAND_CIRCLE_ACTUAL = parseSvgPath(
  'M -56 -16 C -52 -32, 50 -34, 58 -12 C 64 12, 46 28, -4 26 C -54 24, -64 4, -50 -18',
);

export interface LogbookAreaProps {
  voice: VoiceBundle;
}

export function LogbookArea({ voice }: LogbookAreaProps) {
  const frame = useCurrentFrame();
  const { plan, cues } = voice;

  const s2_04 = plan.range('s2_04');
  const s3 = plan.scene('s3');
  const s3_05 = plan.range('s3_05');
  const s3_06 = plan.range('s3_06');
  const s3_07 = plan.range('s3_07');
  const s5 = plan.scene('s5');
  const s6 = plan.scene('s6');

  const lb = WORLD.logbook;
  const lbLeft = lb.centerX - lb.width / 2;
  const lbTop = lb.centerY - lb.height / 2;

  const bugWord = lb.wordsNorm[4]; // "bug"
  const bugHighlight = interpolate(
    frame,
    [s3_05.from + 4, s3_05.from + 18],
    [0, 1],
    { easing: Easings.easeOutCubic, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  // S3 "First" -> "actual" の1語ずつ下線進行
  const underlineSpan = Math.max(12, cues.actualStopFrame - cues.actualUnderlineStart);
  const firstWord = lb.wordsNorm[0];
  const actualWord = lb.wordsNorm[1];
  const restWords = lb.wordsNorm.slice(2);

  // 0..0.42 で "First"、0.48..1.0 で "actual" を引く
  const firstProg = interpolate(
    frame,
    [cues.actualUnderlineStart, cues.actualUnderlineStart + underlineSpan * 0.42],
    [0, 1],
    { easing: Easings.easeOutCubic, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const actualProg = interpolate(
    frame,
    [cues.actualUnderlineStart + underlineSpan * 0.48, cues.actualStopFrame],
    [0, 1],
    { easing: Easings.easeOutCubic, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  // "actual" 停止時の強調ハイライト
  const actualHighlight = interpolate(
    frame,
    [cues.actualStopFrame - 2, cues.actualStopFrame + 10],
    [0, 1],
    { easing: Easings.easeOutCubic, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  // S4 に入ったら S3 の下線は静かに消す
  const s3FadeOut = interpolate(
    frame,
    [s3.from + s3.durationInFrames - 18, s3.from + s3.durationInFrames],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const s3Active = frame >= cues.actualUnderlineStart && frame <= s3.from + s3.durationInFrames + 5;

  // S3 後半で残りの単語にも薄い下線を引いて文全体を見せる
  const restStart = cues.actualResumeFrame + 8;

  // S2 の付箋位置
  const timePos = logbookPoint(lb.timeNorm.x, lb.timeNorm.y);
  const relayNotePos = logbookPoint(lb.relayNoteNorm.x, lb.relayNoteNorm.y);

  // S5 Mark II チーム名札の出現
  const nameplateEnter = frame >= s5.from + 12 && frame <= s6.from + 45
    ? spring({ frame: frame - (s5.from + 12), fps: FPS, config: { stiffness: 220, damping: 22 } })
    : 0;
  const nameplateExit = frame > s6.from + 15
    ? Math.max(0, 1 - (frame - (s6.from + 15)) / 24)
    : 1;
  const nameplateOpacity = Math.min(1, nameplateEnter) * nameplateExit;

  return (
    <Group>
      {/* 1947年ヴィンテージ作業机（S6 ズームアウト時にも上下が途切れない縦幅） */}
      <Image
        src="./assets/desk-1947.jpg"
        x={lb.deskX}
        y={-1200}
        width={lb.deskWidth}
        height={4600}
        fit="cover"
      />

      {/* Mark II 運用日誌（NH 96566-KN, Public Domain） */}
      <Group x={lb.centerX} y={lb.centerY}>
        {/* 日誌のドロップシャドウ */}
        <Rect
          x={14}
          y={20}
          anchorX={0.5}
          anchorY={0.5}
          width={lb.width + 16}
          height={lb.height + 16}
          cornerRadius={6}
          fill="#00000066"
        />
        {/* 紙の厚み縁 */}
        <Rect
          anchorX={0.5}
          anchorY={0.5}
          width={lb.width + 10}
          height={lb.height + 10}
          cornerRadius={4}
          fill="#DDD2BC"
        />
        {/* 実写日誌ページ */}
        <Image
          src="./assets/logbook-nh96566.jpg"
          anchorX={0.5}
          anchorY={0.5}
          width={lb.width}
          height={lb.height}
          fit="cover"
        />
        {/* 机の照明と馴染ませる極薄い暖色ティント */}
        <Rect
          anchorX={0.5}
          anchorY={0.5}
          width={lb.width}
          height={lb.height}
          fill="#3A281414"
        />
      </Group>

      {/* S2: 日誌の書き込み位置に付箋を重ねる */}
      <StickyNote
        x={timePos.x + 96}
        y={timePos.y - 72}
        text="15:45"
        enterFrame={s2_04.from + 24}
        exitFrame={s3.from - 6}
        rotation={-3.5}
        width={150}
        fontSize={24}
      />
      <StickyNote
        x={relayNotePos.x + 40}
        y={relayNotePos.y - 84}
        text="Relay #70 Panel F"
        enterFrame={s2_04.from + 36}
        exitFrame={s3.from - 6}
        rotation={2.2}
        width={300}
        fontSize={22}
      />

      {/* S1: 冒頭フックで日誌の蛾にサッと手書き風ハイライトリングを灯す */}
      {frame >= 18 && frame <= plan.scene('s2').from ? (
        <Group
          x={lbLeft + lb.mothNorm.x * lb.width}
          y={lbTop + lb.mothNorm.y * lb.height}
          opacity={
            interpolate(frame, [18, 30], [0, 0.9], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) *
            interpolate(frame, [plan.scene('s2').from - 12, plan.scene('s2').from], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
          }
        >
          <Circle
            anchorX={0.5}
            anchorY={0.5}
            radius={82 + Math.sin(frame * 0.16) * 5}
            rotation={frame * 1.1}
            fill="#00000000"
            stroke={COLORS.accentRed}
            strokeWidth={4}
            dash={[20, 12]}
            cap="round"
          />
        </Group>
      ) : null}

      {/* S3: 見せ場 — 1語ずつ下線が走り、"actual" で止まって手書き赤丸でグルッと囲む */}
      {s3Active ? (
        <Group opacity={s3FadeOut}>
          {/* "actual" ハイライトマーカー帯 */}
          {actualHighlight > 0 ? (
            <Rect
              x={lbLeft + actualWord.x0 * lb.width - 6}
              y={lbTop + (actualWord.y - 0.036) * lb.height}
              width={(actualWord.x1 - actualWord.x0) * lb.width + 12}
              height={0.044 * lb.height}
              cornerRadius={4}
              fill={COLORS.accentRedSoft}
              opacity={actualHighlight}
            />
          ) : null}

          {/* "actual" 停止の瞬間にグルッと描かれる手書き風赤丸囲み */}
          {actualHighlight > 0 ? (
            <Group
              x={lbLeft + ((actualWord.x0 + actualWord.x1) / 2) * lb.width}
              y={lbTop + (actualWord.y - 0.014) * lb.height}
            >
              <Path
                commands={HAND_CIRCLE_ACTUAL}
                stroke={COLORS.accentRed}
                strokeWidth={5}
                cap="round"
                progress={actualHighlight}
              />
            </Group>
          ) : null}

          {/* "First" の下線 */}
          {firstProg > 0 ? (
            <Line
              x1={lbLeft + firstWord.x0 * lb.width}
              y1={lbTop + firstWord.y * lb.height}
              x2={lbLeft + (firstWord.x0 + (firstWord.x1 - firstWord.x0) * firstProg) * lb.width}
              y2={lbTop + firstWord.y * lb.height}
              stroke="#4A3828CC"
              strokeWidth={3.5}
              cap="round"
            />
          ) : null}

          {/* "actual" の強調赤下線（ここで止まる！） */}
          {actualProg > 0 ? (
            <Line
              x1={lbLeft + actualWord.x0 * lb.width}
              y1={lbTop + actualWord.y * lb.height + 2}
              x2={lbLeft + (actualWord.x0 + (actualWord.x1 - actualWord.x0) * actualProg) * lb.width}
              y2={lbTop + actualWord.y * lb.height + 2}
              stroke={COLORS.accentRed}
              strokeWidth={5.5}
              cap="round"
            />
          ) : null}

          {/* S3後半 (s3_05): "bug" の語を鮮やかなゴールドマーカーで強調 */}
          {bugHighlight > 0 ? (
            <Group opacity={bugHighlight}>
              <Rect
                x={lbLeft + bugWord.x0 * lb.width - 6}
                y={lbTop + (bugWord.y - 0.036) * lb.height}
                width={((bugWord.x1 - bugWord.x0) * lb.width + 12) * bugHighlight}
                height={0.044 * lb.height}
                cornerRadius={4}
                fill="#F0B94B48"
              />
              <Line
                x1={lbLeft + bugWord.x0 * lb.width}
                y1={lbTop + bugWord.y * lb.height + 2}
                x2={lbLeft + (bugWord.x0 + (bugWord.x1 - bugWord.x0) * bugHighlight) * lb.width}
                y2={lbTop + bugWord.y * lb.height + 2}
                stroke="#D98A1A"
                strokeWidth={5.5}
                cap="round"
              />
            </Group>
          ) : null}

          {/* 後半解説で残りの語にも控えめな下線を引く */}
          {restWords.map((w, idx) => {
            const p = interpolate(
              frame,
              [restStart + idx * 6, restStart + idx * 6 + 10],
              [0, 1],
              { easing: Easings.easeOutCubic, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
            );
            if (p <= 0) return null;
            return (
              <Line
                key={w.word}
                x1={lbLeft + w.x0 * lb.width}
                y1={lbTop + w.y * lb.height}
                x2={lbLeft + (w.x0 + (w.x1 - w.x0) * p) * lb.width}
                y2={lbTop + w.y * lb.height}
                stroke="#4A3828AA"
                strokeWidth={3}
                cap="round"
              />
            );
          })}
        </Group>
      ) : null}

      {/* S3後半 (s3_06〜s3_07): 比喩のバグ vs 本物の虫の比較付箋ポップアップ */}
      <StickyNote
        x={lb.centerX + 180}
        y={lb.centerY - 120}
        text="比喩の「バグ」＝当たり前"
        enterFrame={s3_06.from + 12}
        exitFrame={s3.from + s3.durationInFrames - 8}
        rotation={2.2}
        width={330}
        tone="yellow"
        fontSize={22}
      />
      <StickyNote
        x={lb.centerX - 180}
        y={lb.centerY - 110}
        text="本物の虫が出た！"
        enterFrame={s3_07.from + 4}
        exitFrame={s3.from + s3.durationInFrames - 8}
        rotation={-2.6}
        width={250}
        tone="alert"
        fontSize={22}
      />

      {/* S5: 日誌の横に「Mark II チーム」の名札（人物写真は使わない） */}
      {nameplateOpacity > 0 ? (
        <Group
          x={lb.nameplate.x}
          y={lb.nameplate.y + (1 - nameplateEnter) * 20}
          rotation={lb.nameplate.rotation}
          opacity={nameplateOpacity}
        >
          <Rect
            x={8}
            y={12}
            anchorX={0.5}
            anchorY={0.5}
            width={lb.nameplate.width}
            height={lb.nameplate.height}
            cornerRadius={6}
            fill="#00000055"
          />
          <Rect
            anchorX={0.5}
            anchorY={0.5}
            width={lb.nameplate.width}
            height={lb.nameplate.height}
            cornerRadius={6}
            fill={COLORS.paperCream}
            stroke={{ paint: { type: 'solid', color: '#8A7B63' }, width: 2 }}
          />
          {/* 上部ネイビー帯 */}
          <Rect
            x={0}
            y={-lb.nameplate.height / 2 + 24}
            anchorX={0.5}
            anchorY={0.5}
            width={lb.nameplate.width - 16}
            height={32}
            cornerRadius={3}
            fill="#24344D"
          />
          <Text
            x={0}
            y={-lb.nameplate.height / 2 + 24}
            anchorX={0.5}
            anchorY={0.5}
            fontFamily={FONT.mono}
            fontSize={14}
            fontWeight={600}
            color="#F4EBD9"
            style={{ align: 'center', letterSpacing: 1.5 }}
          >
            HARVARD COMPUTATION LAB · 1947
          </Text>
          <Text
            x={0}
            y={16}
            anchorX={0.5}
            anchorY={0.5}
            fontFamily={FONT.serif}
            fontSize={34}
            fontWeight={700}
            color={COLORS.inkDark}
            style={{ align: 'center' }}
          >
            Mark II チーム
          </Text>
          <Text
            x={0}
            y={56}
            anchorX={0.5}
            anchorY={0.5}
            fontFamily={FONT.mono}
            fontSize={15}
            color={COLORS.inkMuted}
            style={{ align: 'center' }}
          >
            AIKEN RELAY CALCULATOR
          </Text>
        </Group>
      ) : null}

      {/* S5 付箋: 所蔵：スミソニアン国立アメリカ歴史博物館 */}
      <StickyNote
        x={lb.centerX + 40}
        y={lb.centerY + lb.height / 2 - 140}
        text="所蔵：スミソニアン国立アメリカ歴史博物館"
        enterFrame={plan.range('s5_03').from + 12}
        exitFrame={s6.from - 6}
        rotation={-1.2}
        width={480}
        tone="cream"
        fontSize={21}
      />
    </Group>
  );
}
