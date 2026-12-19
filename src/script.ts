export type SceneId = 's1' | 's2' | 's3' | 's4' | 's5' | 's6';
export type SpeakerId = 'marisa' | 'reimu';

export interface ScriptLine {
  id: string;
  scene: SceneId;
  speaker: SpeakerId;
  text: string;
  spokenText?: string;
  gap?: number;
}

export interface SceneMeta {
  id: SceneId;
  title: string;
  qTag?: string;
}

export const SCENE_META: Record<SceneId, SceneMeta> = {
  s1: { id: 's1', title: '掴み：最初のバグは蛾' },
  s2: { id: 's2', title: 'Q. 本当に蛾？', qTag: '本当に蛾？' },
  s3: { id: 's3', title: 'Q. “actual” って？', qTag: '“actual” って？' },
  s4: { id: 's4', title: 'Q. じゃあ誰が言い出した？', qTag: 'じゃあ誰が言い出した？' },
  s5: { id: 's5', title: 'Q. 見つけたのはホッパー？', qTag: '見つけたのはホッパー？' },
  s6: { id: 's6', title: '締め：洒落が成り立つ理由' },
};

export const SPEAKER_META: Record<SpeakerId, { label: string }> = {
  marisa: { label: '魔理沙' },
  reimu: { label: '霊夢' },
};

/**
 * 脚本 v1 の全セリフ。
 * spokenText は VOICEVOX での読み上げ精度を高めるための読み指定。
 */
export const SCRIPT: ScriptLine[] = [
  // S1 掴み
  {
    id: 's1_01',
    scene: 's1',
    speaker: 'marisa',
    text: 'プログラムの不具合を「バグ」って言うだろ？',
    gap: 0.2,
  },
  {
    id: 's1_02',
    scene: 's1',
    speaker: 'reimu',
    text: '虫が機械に入り込んで壊れたから、でしょ。有名な話じゃない。',
    gap: 0.28,
  },
  {
    id: 's1_03',
    scene: 's1',
    speaker: 'marisa',
    text: 'その「証拠」の日誌に、違うって書いてあるんだぜ。',
    gap: 0.5,
  },

  // S2 Q. 本当に蛾？
  {
    id: 's2_01',
    scene: 's2',
    speaker: 'marisa',
    text: '1947年、ハーバード大学の計算機「Mark II」。電気で動くスイッチ、リレーがずらりと並んだ機械だ。',
    spokenText: '1947ねん、ハーバードだいがくのけいさんき、マークツー。でんきでうごくスイッチ、リレーがずらりとならんだきかいだ。',
    gap: 0.22,
  },
  {
    id: 's2_02',
    scene: 's2',
    speaker: 'marisa',
    text: 'その部品の中から、本物の蛾が見つかった。',
    spokenText: 'そのぶひんのなかから、ほんもののががみつかった。',
    gap: 0.22,
  },
  {
    id: 's2_03',
    scene: 's2',
    speaker: 'reimu',
    text: 'ほら、やっぱり虫じゃない。',
    gap: 0.25,
  },
  {
    id: 's2_04',
    scene: 's2',
    speaker: 'marisa',
    text: '技術者たちは蛾を運用日誌にテープで貼った。「午後3時45分、70番のリレー」って記録付きでな。',
    spokenText: 'ぎじゅつしゃたちはがをうんようにっしにテープではった。ごごさんじよんじゅうごふん、ななじゅうばんのリレーってきろくつきでな。',
    gap: 0.2,
  },
  {
    id: 's2_05',
    scene: 's2',
    speaker: 'reimu',
    text: '几帳面ねえ。',
    spokenText: 'きちょうめんねえ。',
    gap: 0.45,
  },

  // S3 Q. “actual” って？ ※見せ場
  {
    id: 's3_01',
    scene: 's3',
    speaker: 'marisa',
    text: '蛾の横に添えた一文がこれだ。',
    spokenText: 'がのよこにそえたいちぶんがこれだ。',
    gap: 0.35,
  },
  {
    id: 's3_02',
    scene: 's3',
    speaker: 'marisa',
    text: '「バグが見つかった、本物の事例の第1号」。',
    spokenText: 'バグがみつかった、ほんもののじれいのだいいちごう。',
    gap: 0.65,
  },
  {
    id: 's3_03',
    scene: 's3',
    speaker: 'reimu',
    text: '……「本物の」？',
    spokenText: 'ほんものの？',
    gap: 0.45,
  },
  {
    id: 's3_04',
    scene: 's3',
    speaker: 'marisa',
    text: 'そう。わざわざ「本物の」って付けてる。',
    gap: 0.25,
  },
  {
    id: 's3_05',
    scene: 's3',
    speaker: 'reimu',
    text: 'ってことは、本物じゃないバグが、もう普通にあったってこと？',
    gap: 0.28,
  },
  {
    id: 's3_06',
    scene: 's3',
    speaker: 'marisa',
    text: 'そう読める。機械の不具合をバグと呼ぶのは、技術者の間ではとっくに当たり前だったんだ。',
    gap: 0.22,
  },
  {
    id: 's3_07',
    scene: 's3',
    speaker: 'marisa',
    text: 'だから本当に虫が出てきたのが珍しくて、日誌に残した。そう考えると、この一文の意味が通るんだぜ。',
    gap: 0.55,
  },

  // S4 Q. じゃあ誰が言い出した？
  {
    id: 's4_01',
    scene: 's4',
    speaker: 'marisa',
    text: '時代を70年ほど戻すぜ。発明家エジソンのメモや手紙には、もう「バグ」が出てくる。',
    gap: 0.25,
  },
  {
    id: 's4_02',
    scene: 's4',
    speaker: 'marisa',
    text: '1878年の手紙では、電話の試作機の呼び出し装置に「バグ」を見つけた、って書いてる。',
    gap: 0.2,
  },
  {
    id: 's4_03',
    scene: 's4',
    speaker: 'reimu',
    text: '電話に虫？',
    gap: 0.22,
  },
  {
    id: 's4_04',
    scene: 's4',
    speaker: 'marisa',
    text: '本物じゃないぜ。不具合のことを、虫の学名みたいにして冗談めかしてるんだ。',
    gap: 0.28,
  },
  {
    id: 's4_05',
    scene: 's4',
    speaker: 'marisa',
    text: '同じ年の別の手紙では、こう説明してる。「小さな欠陥や困難は、バグと呼ばれている」。',
    gap: 0.28,
  },
  {
    id: 's4_06',
    scene: 's4',
    speaker: 'reimu',
    text: '「呼ばれている」……エジソンが作った言葉じゃないの？',
    gap: 0.28,
  },
  {
    id: 's4_07',
    scene: 's4',
    speaker: 'marisa',
    text: 'この書き方だと、周りで通じる言葉だったと読めるな。誰が最初に言い出したかは、分かってないんだ。',
    gap: 0.55,
  },

  // S5 Q. 見つけたのはホッパー？
  {
    id: 's5_01',
    scene: 's5',
    speaker: 'reimu',
    text: 'でも、蛾を見つけたのはグレース・ホッパーって人だって聞いたことあるわよ。',
    spokenText: 'でも、がをみつけたのはグレース・ホッパーってひとだってきいたことあるわよ。',
    gap: 0.24,
  },
  {
    id: 's5_02',
    scene: 's5',
    speaker: 'marisa',
    text: 'よく言われるな。ホッパーは Mark II のチームにいて、のちに海軍の少将になった人だ。',
    spokenText: 'よくいわれるな。ホッパーはマークツーのチームにいて、のちにかいぐんのしょうしょうになったひとだ。',
    gap: 0.24,
  },
  {
    id: 's5_03',
    scene: 's5',
    speaker: 'marisa',
    text: 'ただ、日誌を持ってるスミソニアン博物館は「この日誌はおそらく彼女のものではない」と説明してる。',
    gap: 0.26,
  },
  {
    id: 's5_04',
    scene: 's5',
    speaker: 'marisa',
    text: '誰が蛾を見つけて、誰が書いたかははっきりしない。ホッパーたちはこの話を広めた側、っていうのが博物館の説明だぜ。',
    spokenText: 'だれががをみつけて、だれがかいたかははっきりしない。ホッパーたちはこのはなしをひろめたがわ、っていうのがはくぶつかんのせつめいだぜ。',
    gap: 0.55,
  },

  // S6 締め
  {
    id: 's6_01',
    scene: 's6',
    speaker: 'reimu',
    text: 'つまり、あの蛾は「最初のバグ」じゃなくて……',
    spokenText: 'つまり、あのがは、さいしょのバグじゃなくて……',
    gap: 0.22,
  },
  {
    id: 's6_02',
    scene: 's6',
    speaker: 'marisa',
    text: '「本物の虫だったバグ」の第1号。言葉が先にあったから、この一文が洒落として通じたんだぜ。',
    spokenText: 'ほんもののむしだったバグのだいいちごう。ことばがさきにあったから、このいちぶんがしゃれとしてつうじたんだぜ。',
    gap: 0.26,
  },
  {
    id: 's6_03',
    scene: 's6',
    speaker: 'reimu',
    text: '70年越しの言葉遊びだったのね。',
    gap: 0.28,
  },
  {
    id: 's6_04',
    scene: 's6',
    speaker: 'marisa',
    text: 'その蛾は、今もスミソニアンが日誌ごと保管してる。展示はされてないけどな。',
    spokenText: 'そのがは、いまもスミソニアンがにっしごとほかんしてる。てんじはされてないけどな。',
    gap: 1.5,
  },
];

/** フォントサブセット生成用に、画面描画される全日本語文字列を集める */
export const UI_STRINGS: readonly string[] = [
  ...SCRIPT.map((l) => l.text),
  ...Object.values(SCENE_META).flatMap((m) => [m.title, m.qTag ?? '']),
  ...Object.values(SPEAKER_META).map((s) => s.label),
  '最初のバグは、本物の蛾',
  '「バグが見つかった、本物の事例の第1号」',
  '小さな欠陥や困難は、「バグ」と呼ばれている',
  '言葉が先、蛾はあと',
  '出典は概要欄に',
  '1877年のメモ：bug traps',
  '1878年3月の手紙',
  '1878年11月の手紙',
  '誰が最初に使ったかは不明',
  '所蔵：スミソニアン国立アメリカ歴史博物館',
  'Mark II チーム',
  '出典：米海軍歴史遺産司令部 NH 96566-KN（Public Domain）',
  '引用：Thomas A. Edison Papers（1877–1878）',
];
