import {
  Assets,
  Audio,
  Composition,
  Font,
  Group,
  Rect,
  Sequence,
  googleFont,
  useCurrentFrame,
} from '@celesta.studio/react';
import { Camera } from '@celesta.studio/layout';
import { random } from '@celesta.studio/math';
import { Circle } from '@celesta.studio/shapes';
import { ScoreAudio } from '@celesta-plugin/score';

import { cameraAt } from './src/camera.ts';
import { getScore, getSfxScore, prepareMusic } from './src/music.ts';
import { SCENE_META, UI_STRINGS } from './src/script.ts';
import type { SceneId } from './src/script.ts';
import { CANVAS, COLORS, FONT, FPS } from './src/theme.ts';
import { BigCaption } from './src/ui/BigCaption.tsx';
import { CreditBar } from './src/ui/CreditBar.tsx';
import { DialogueSub } from './src/ui/DialogueSub.tsx';
import { QTag } from './src/ui/QTag.tsx';
import { getVoiceBundle, prepareVoices } from './src/voice.ts';
import { DeskWorld } from './src/world/DeskWorld.tsx';

const ASCII = Array.from({ length: 0x7f - 0x20 }, (_, i) => String.fromCharCode(0x20 + i)).join('');
const JA_SUBSET = Array.from(new Set((UI_STRINGS.join('') + ASCII).split(''))).join('');

const FONT_URLS = [
  googleFont(FONT.serif, { weights: [500, 700], text: JA_SUBSET }),
  googleFont(FONT.sans, { weights: [500, 700, 800], text: JA_SUBSET }),
  googleFont(FONT.latinSerif, { weights: [400, 700] }),
  googleFont(FONT.mono, { weights: [400, 600, 700] }),
];

export async function prepare() {
  const voice = await prepareVoices();
  await prepareMusic(voice);
}

const DUST_PARTICLES = Array.from({ length: 22 }, (_, i) => ({
  x: random(`dust-x-${i}`) * CANVAS.width,
  y: random(`dust-y-${i}`) * CANVAS.height,
  r: 2 + random(`dust-r-${i}`) * 3.5,
  vx: (random(`dust-vx-${i}`) - 0.5) * 0.55,
  vy: -0.25 - random(`dust-vy-${i}`) * 0.45,
  phase: random(`dust-p-${i}`) * Math.PI * 2,
  alpha: 0.14 + random(`dust-a-${i}`) * 0.22,
}));

function AmbientDust({ frame }: { frame: number }) {
  return (
    <Group>
      {DUST_PARTICLES.map((p, idx) => {
        const px = ((p.x + frame * p.vx + Math.sin(frame * 0.02 + p.phase) * 18) % CANVAS.width + CANVAS.width) % CANVAS.width;
        const py = ((p.y + frame * p.vy) % CANVAS.height + CANVAS.height) % CANVAS.height;
        const flicker = 0.65 + 0.35 * Math.sin(frame * 0.05 + p.phase);
        return (
          <Circle
            key={idx}
            x={px}
            y={py}
            anchorX={0.5}
            anchorY={0.5}
            radius={p.r}
            fill="#F9E8C8"
            opacity={p.alpha * flicker}
          />
        );
      })}
    </Group>
  );
}

function Stage() {
  const frame = useCurrentFrame();
  const voice = getVoiceBundle();
  const cam = cameraAt(frame, voice);
  const progressRatio = Math.max(0, Math.min(1, frame / Math.max(1, voice.plan.durationInFrames)));

  // S3 "actual" 停止時の四隅フォーカスブラケット
  const { actualStopFrame, actualResumeFrame } = voice.cues;
  const bracketOpacity = frame >= actualStopFrame - 2 && frame <= actualResumeFrame + 24
    ? Math.min(
        1,
        Math.max(0, (frame - (actualStopFrame - 2)) / 8),
        Math.max(0, (actualResumeFrame + 24 - frame) / 14),
      )
    : 0;

  return (
    <>
      {/* 真上視点の連続作業机ジオラマ（インパクト時の瞬間シェイク付き） */}
      <Camera x={cam.x} y={cam.y} zoom={cam.zoom} rotation={cam.rotation} shake={cam.shake} shakeFrequency={18}>
        <DeskWorld voice={voice} />
      </Camera>

      {/* 書斎の空気感を出す極小の浮遊光粒子 */}
      <AmbientDust frame={frame} />

      {/* S3 "actual" 停止時の集中フォーカスブラケット */}
      {bracketOpacity > 0 ? (
        <Group opacity={bracketOpacity * 0.85}>
          <Rect x={140} y={480} width={72} height={6} fill={COLORS.accentRed} />
          <Rect x={140} y={480} width={6} height={72} fill={COLORS.accentRed} />
          <Rect x={868} y={480} width={72} height={6} fill={COLORS.accentRed} />
          <Rect x={934} y={480} width={6} height={72} fill={COLORS.accentRed} />
          <Rect x={140} y={1020} width={72} height={6} fill={COLORS.accentRed} />
          <Rect x={140} y={954} width={6} height={72} fill={COLORS.accentRed} />
          <Rect x={868} y={1020} width={72} height={6} fill={COLORS.accentRed} />
          <Rect x={934} y={954} width={6} height={72} fill={COLORS.accentRed} />
        </Group>
      ) : null}

      {/* S4 (1870年代) のセピア色調オーバーレイ */}
      {cam.sepiaOpacity > 0.005 ? (
        <Rect
          width={CANVAS.width}
          height={CANVAS.height}
          fill={COLORS.sepiaWash}
          opacity={cam.sepiaOpacity}
          blendMode="multiply"
        />
      ) : null}

      {/* 上部の柔らかいビネット（Q.札の視認性確保） */}
      <Rect
        x={0}
        y={0}
        width={CANVAS.width}
        height={320}
        opacity={cam.vignetteOpacity + 0.25}
        fill={{
          type: 'linear',
          start: { x: 0, y: 0 },
          end: { x: 0, y: 320 },
          stops: [
            { offset: 0, color: '#0B0806C8' },
            { offset: 1, color: '#0B080600' },
          ],
        }}
      />

      {/* 下3分の1のシネマティック暗幕（大字幕・会話字幕・クレジットの高コントラスト確保） */}
      <Rect
        x={0}
        y={1040}
        width={CANVAS.width}
        height={880}
        opacity={0.82 + cam.vignetteOpacity * 0.3}
        fill={{
          type: 'linear',
          start: { x: 0, y: 0 },
          end: { x: 0, y: 880 },
          stops: [
            { offset: 0, color: '#0C090700' },
            { offset: 0.32, color: '#0C0907C4' },
            { offset: 1, color: '#0C0907F4' },
          ],
        }}
      />

      {/* 画面固定 UI オーバーレイ */}
      <QTag voice={voice} />
      <BigCaption voice={voice} />
      <DialogueSub voice={voice} />
      <CreditBar voice={voice} />

      {/* 画面最上部の極細プログレスバー（ショート動画の視聴リズム可視化） */}
      <Rect x={0} y={0} width={CANVAS.width} height={7} fill="#00000055" />
      <Rect
        x={0}
        y={0}
        width={CANVAS.width * progressRatio}
        height={7}
        fill={{
          type: 'linear',
          start: { x: 0, y: 0 },
          end: { x: CANVAS.width, y: 0 },
          stops: [
            { offset: 0, color: '#2EA44F' },
            { offset: 0.5, color: '#F0B94B' },
            { offset: 1, color: '#D4427A' },
          ],
        }}
      />
    </>
  );
}

export default function Root() {
  const voice = getVoiceBundle();
  const score = getScore();
  const sfx = getSfxScore();

  const chapters = voice.plan.scenes.map((s) => ({
    id: s.id,
    title: SCENE_META[s.id as SceneId]?.title ?? s.id,
    from: s.from,
    durationInFrames: s.durationInFrames,
  }));

  return (
    <Composition
      width={CANVAS.width}
      height={CANVAS.height}
      fps={FPS}
      durationInFrames={voice.plan.durationInFrames}
      chapters={chapters}
      lang="ja-JP"
    >
      <Assets>
        {FONT_URLS.map((src) => (
          <Font key={src} src={src} />
        ))}
      </Assets>

      <Stage />

      {/* 全セリフ音声 */}
      {voice.plan.lines.map((planned) => (
        <Sequence key={planned.id} from={planned.from} durationInFrames={planned.durationInFrames}>
          <Audio src={planned.line.audio!} volume={planned.line.volume ?? 1} />
        </Sequence>
      ))}

      {/* BGM：ローカルに外部 BGM があれば再生、無ければ @celesta-plugin/score に自動フォールバック */}
      {voice.externalBgm ? (
        <Audio src={voice.externalBgm} volume={voice.bgmVolume} fadeIn={0.3} fadeOut={2.0} loop />
      ) : (
        <ScoreAudio score={score} volume={voice.bgmVolume} />
      )}
      {/* 効果音（BGM とは別トラック。ダッキングしない） */}
      <ScoreAudio score={sfx} volume={0.9} />
    </Composition>
  );
}
