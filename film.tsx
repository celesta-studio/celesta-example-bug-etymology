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
import { ScoreAudio } from '@celesta-plugin/score';

import { getScore, getSfxScore, prepareMusic } from './src/music.ts';
import { Scene1Hook } from './src/scenes/Scene1Hook.tsx';
import { Scene2Relay } from './src/scenes/Scene2Relay.tsx';
import { Scene3Actual } from './src/scenes/Scene3Actual.tsx';
import { Scene4Edison } from './src/scenes/Scene4Edison.tsx';
import { Scene5Hopper } from './src/scenes/Scene5Hopper.tsx';
import { Scene6Finale } from './src/scenes/Scene6Finale.tsx';
import { SCENE_META, UI_STRINGS } from './src/script.ts';
import type { SceneId } from './src/script.ts';
import { CANVAS, FONT, FPS } from './src/theme.ts';
import { CreditBar } from './src/ui/CreditBar.tsx';
import { DialogueSub } from './src/ui/DialogueSub.tsx';
import { QTag } from './src/ui/QTag.tsx';
import { getVoiceBundle, prepareVoices } from './src/voice.ts';

const ASCII = Array.from({ length: 0x7f - 0x20 }, (_, i) => String.fromCharCode(0x20 + i)).join('');
const JA_SUBSET = Array.from(new Set((UI_STRINGS.join('') + ASCII).split(''))).join('');

const FONT_URLS = [
  googleFont(FONT.serif, { weights: [500, 700], text: JA_SUBSET }),
  googleFont(FONT.sans, { weights: [500, 700, 800], text: JA_SUBSET }),
  googleFont(FONT.latinSerif, { weights: [400, 700] }),
  googleFont(FONT.handwriting, { weights: [500, 700] }),
  googleFont(FONT.mono, { weights: [400, 600, 700] }),
];

export async function prepare() {
  const voice = await prepareVoices();
  await prepareMusic(voice);
}

const SCENES = {
  s1: Scene1Hook, s2: Scene2Relay, s3: Scene3Actual,
  s4: Scene4Edison, s5: Scene5Hopper, s6: Scene6Finale,
};

function Stage() {
  const frame = useCurrentFrame();
  const voice = getVoiceBundle();
  // 章間の無音でも直前の画を保持。紙面と写真の切り替えでは文字を二重露光しない。
  const chapter = voice.plan.scenes.filter(s => s.from <= frame).at(-1);
  const Scene = SCENES[(chapter?.id ?? 's1') as SceneId];
  return (
    <>
      <Rect width={CANVAS.width} height={CANVAS.height} fill="#100E0C" />
      <Scene voice={voice} />
      <QTag voice={voice} />
      <DialogueSub voice={voice} />
      <CreditBar voice={voice} />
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
