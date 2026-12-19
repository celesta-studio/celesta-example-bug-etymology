import {
  Assets,
  Audio,
  Composition,
  Font,
  Rect,
  Sequence,
  googleFont,
  useCurrentFrame,
} from '@celesta.studio/react';
import { Camera } from '@celesta.studio/layout';
import { ScoreAudio } from '@celesta-plugin/score';

import { cameraAt } from './src/camera.ts';
import { getScore, prepareMusic } from './src/music.ts';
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

function Stage() {
  const frame = useCurrentFrame();
  const voice = getVoiceBundle();
  const cam = cameraAt(frame, voice);

  return (
    <>
      {/* 真上視点の連続作業机ジオラマ */}
      <Camera x={cam.x} y={cam.y} zoom={cam.zoom} rotation={cam.rotation}>
        <DeskWorld voice={voice} />
      </Camera>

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
    </>
  );
}

export default function Root() {
  const voice = getVoiceBundle();
  const score = getScore();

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

      {/* プロシージャル BGM & SE（セリフ中は自動ダッキング、S3 "actual" で無音ブレイク） */}
      <ScoreAudio score={score} volume={voice.bgmVolume} />
    </Composition>
  );
}
