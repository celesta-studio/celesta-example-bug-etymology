export type SceneId = 's1' | 's2' | 's3' | 's4' | 's5' | 's6';
export type SpeakerId = 'metan' | 'zunda';

export interface ScriptLine {
  id: string;
  scene: SceneId;
  speaker: SpeakerId;
  text: string;
  /** 1行に収まる短いひとまとまり（テンポ良く切り替える） */
  chunks?: readonly string[];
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
  metan: { label: '四国めたん' },
  zunda: { label: 'ずんだもん' },
};

/**
 * 脚本 v3（解説：四国めたん／聞き手：ずんだもん）
 * - 全セリフを1行の短いひとまとまり（chunks）に細分化
 * - S6 まとめに「言葉が先、蛾はあと。」の発話を組み込み
 */
export const SCRIPT: ScriptLine[] = [
  // S1 掴み
  {
    id: 's1_01',
    scene: 's1',
    speaker: 'metan',
    text: 'プログラムの不具合を「バグ」って呼ぶわよね？',
    chunks: ['プログラムの不具合を', '「バグ」って呼ぶわよね？'],
    gap: 0.08,
  },
  {
    id: 's1_02',
    scene: 's1',
    speaker: 'zunda',
    text: '虫が機械に入り込んで壊れたから、なのだ！有名な話なのだ！',
    chunks: ['虫が機械に入り込んで', '壊れたから、なのだ！', '有名な話なのだ！'],
    gap: 0.12,
  },
  {
    id: 's1_03',
    scene: 's1',
    speaker: 'metan',
    text: 'でもね、その「証拠」の日誌に、違うって書いてあるのよ。',
    chunks: ['でもね、', 'その「証拠」の日誌に、', '違うって書いてあるのよ。'],
    gap: 0.24,
  },

  // S2 Q. 本当に蛾？
  {
    id: 's2_01',
    scene: 's2',
    speaker: 'metan',
    text: '1947年、ハーバード大学の計算機「Mark II」。電気で動くスイッチ、リレーがずらりと並んだ機械よ。',
    chunks: ['1947年、', 'ハーバード大学の計算機', '「Mark II」。', '電気で動くスイッチ、', 'リレーがずらりと並んだ', '機械よ。'],
    spokenText: '1947ねん、ハーバードだいがくのけいさんき、マークツー。でんきでうごくスイッチ、リレーがずらりとならんだきかいよ。',
    gap: 0.08,
  },
  {
    id: 's2_02',
    scene: 's2',
    speaker: 'metan',
    text: 'その部品の中から、本物の蛾が見つかったの。',
    chunks: ['その部品の中から、', '本物の蛾が', '見つかったの。'],
    spokenText: 'そのぶひんのなかから、ほんもののががみつかったの。',
    gap: 0.08,
  },
  {
    id: 's2_03',
    scene: 's2',
    speaker: 'zunda',
    text: 'ほら、やっぱり虫なのだ！',
    chunks: ['ほら、', 'やっぱり虫なのだ！'],
    gap: 0.1,
  },
  {
    id: 's2_04',
    scene: 's2',
    speaker: 'metan',
    text: '技術者たちは蛾を運用日誌にテープで貼ったわ。「午後3時45分、70番のリレー」って記録付きでね。',
    chunks: ['技術者たちは蛾を', '運用日誌にテープで貼ったわ。', '「午後3時45分、', '70番のリレー」って', '記録付きでね。'],
    spokenText: 'ぎじゅつしゃたちはがをうんようにっしにテープではったわ。ごごさんじよんじゅうごふん、ななじゅうばんのリレーってきろくつきでね。',
    gap: 0.08,
  },
  {
    id: 's2_05',
    scene: 's2',
    speaker: 'zunda',
    text: '几帳面なのだ。',
    spokenText: 'きちょうめんなのだ。',
    gap: 0.2,
  },

  // S3 Q. “actual” って？ ※見せ場
  {
    id: 's3_01',
    scene: 's3',
    speaker: 'metan',
    text: '蛾の横に添えた一文が、これよ。',
    chunks: ['蛾の横に添えた一文が、', 'これよ。'],
    spokenText: 'がのよこにそえたいちぶんが、これよ。',
    gap: 0.18,
  },
  {
    id: 's3_02',
    scene: 's3',
    speaker: 'metan',
    text: '「バグが見つかった、本物の事例の第1号」。',
    chunks: ['「バグが見つかった、', '本物の事例の', '第1号」。'],
    spokenText: 'バグがみつかった、ほんもののじれいのだいいちごう。',
    gap: 0.42,
  },
  {
    id: 's3_03',
    scene: 's3',
    speaker: 'zunda',
    text: '……「本物の」、なのだ？',
    spokenText: 'ほんものの、なのだ？',
    gap: 0.24,
  },
  {
    id: 's3_04',
    scene: 's3',
    speaker: 'metan',
    text: 'そう。わざわざ「本物の」って付けてるの。',
    chunks: ['そう。', 'わざわざ「本物の」って', '付けてるの。'],
    gap: 0.1,
  },
  {
    id: 's3_05',
    scene: 's3',
    speaker: 'zunda',
    text: 'ってことは、本物じゃないバグが、もう普通にあったってことなのだ！？',
    chunks: ['ってことは、', '本物じゃないバグが、', 'もう普通にあったって', 'ことなのだ！？'],
    gap: 0.12,
  },
  {
    id: 's3_06',
    scene: 's3',
    speaker: 'metan',
    text: 'そう読めるわね。機械の不具合をバグと呼ぶのは、技術者の間ではとっくに当たり前だったのよ。',
    chunks: ['そう読めるわね。', '機械の不具合を', 'バグと呼ぶのは、', '技術者の間では', 'とっくに当たり前だったのよ。'],
    gap: 0.1,
  },
  {
    id: 's3_07',
    scene: 's3',
    speaker: 'metan',
    text: 'だから本当に虫が出てきたのが珍しくて、日誌に残した。そう考えると、この一文の意味が通るわね。',
    chunks: ['だから本当に虫が', '出てきたのが珍しくて、', '日誌に残した。', 'そう考えると、', 'この一文の意味が通るわね。'],
    gap: 0.26,
  },

  // S4 Q. じゃあ誰が言い出した？
  {
    id: 's4_01',
    scene: 's4',
    speaker: 'metan',
    text: '時代を70年ほど戻すわよ。発明家エジソンのメモや手紙には、もう「バグ」が出てくるの。',
    chunks: ['時代を70年ほど戻すわよ。', '発明家エジソンの', 'メモや手紙には、', 'もう「バグ」が出てくるの。'],
    gap: 0.1,
  },
  {
    id: 's4_02',
    scene: 's4',
    speaker: 'metan',
    text: '1878年の手紙では、電話の試作機の呼び出し装置に「バグ」を見つけた、って書いてあるわ。',
    chunks: ['1878年の手紙では、', '電話の試作機の', '呼び出し装置に', '「バグ」を見つけた、', 'って書いてあるわ。'],
    gap: 0.08,
  },
  {
    id: 's4_03',
    scene: 's4',
    speaker: 'zunda',
    text: '電話に虫なのだ！？',
    gap: 0.08,
  },
  {
    id: 's4_04',
    scene: 's4',
    speaker: 'metan',
    text: '本物じゃないわよ。不具合のことを、虫の学名みたいにして冗談めかしてるの。',
    chunks: ['本物じゃないわよ。', '不具合のことを、', '虫の学名みたいにして', '冗談めかしてるの。'],
    gap: 0.12,
  },
  {
    id: 's4_05',
    scene: 's4',
    speaker: 'metan',
    text: '同じ年の別の手紙では、こう説明してるわ。「小さな欠陥や困難は、バグと呼ばれている」。',
    chunks: ['同じ年の別の手紙では、', 'こう説明してるわ。', '「小さな欠陥や困難は、', 'バグと呼ばれている」。'],
    gap: 0.12,
  },
  {
    id: 's4_06',
    scene: 's4',
    speaker: 'zunda',
    text: '「呼ばれている」……エジソンが作った言葉じゃないのだ？',
    chunks: ['「呼ばれている」……', 'エジソンが作った言葉', 'じゃないのだ？'],
    gap: 0.12,
  },
  {
    id: 's4_07',
    scene: 's4',
    speaker: 'metan',
    text: 'この書き方だと、周りで通じる言葉だったと読めるわね。誰が最初に言い出したかは、分かっていないの。',
    chunks: ['この書き方だと、', '周りで通じる言葉だった', 'と読めるわね。', '誰が最初に言い出したかは、', '分かっていないの。'],
    gap: 0.26,
  },

  // S5 Q. 見つけたのはホッパー？
  {
    id: 's5_01',
    scene: 's5',
    speaker: 'zunda',
    text: 'でも、蛾を見つけたのはグレース・ホッパーって人だって聞いたことあるのだ！',
    chunks: ['でも、蛾を見つけたのは', 'グレース・ホッパーって人だって', '聞いたことあるのだ！'],
    spokenText: 'でも、がをみつけたのはグレース・ホッパーってひとだってきいたことあるのだ！',
    gap: 0.1,
  },
  {
    id: 's5_02',
    scene: 's5',
    speaker: 'metan',
    text: 'よく言われるわね。ホッパーは Mark II のチームにいて、のちに海軍の少将になった人よ。',
    chunks: ['よく言われるわね。', 'ホッパーは Mark II の', 'チームにいて、', 'のちに海軍の少将になった', '人よ。'],
    spokenText: 'よくいわれるわね。ホッパーはマークツーのチームにいて、のちにかいぐんのしょうしょうになったひとよ。',
    gap: 0.1,
  },
  {
    id: 's5_03',
    scene: 's5',
    speaker: 'metan',
    text: 'ただ、日誌を持ってるスミソニアン博物館は「この日誌はおそらく彼女のものではない」と説明してるの。',
    chunks: ['ただ、日誌を持ってる', 'スミソニアン博物館は', '「この日誌はおそらく', '彼女のものではない」と', '説明してるの。'],
    gap: 0.1,
  },
  {
    id: 's5_04',
    scene: 's5',
    speaker: 'metan',
    text: '誰が蛾を見つけて、誰が書いたかははっきりしない。ホッパーたちはこの話を広めた側、っていうのが博物館の説明よ。',
    chunks: ['誰が蛾を見つけて、', '誰が書いたかははっきりしない。', 'ホッパーたちは', 'この話を広めた側、', 'っていうのが博物館の説明よ。'],
    spokenText: 'だれががをみつけて、だれがかいたかははっきりしない。ホッパーたちはこのはなしをひろめたがわ、っていうのがはくぶつかんのせつめいよ。',
    gap: 0.26,
  },

  // S6 締め（まとめ「言葉が先、蛾はあと。」を発話）
  {
    id: 's6_01',
    scene: 's6',
    speaker: 'zunda',
    text: 'つまり、あの蛾は「最初のバグ」じゃなくて……',
    chunks: ['つまり、あの蛾は', '「最初のバグ」じゃなくて……'],
    spokenText: 'つまり、あのがは、さいしょのバグじゃなくて……',
    gap: 0.08,
  },
  {
    id: 's6_02',
    scene: 's6',
    speaker: 'metan',
    text: '「本物の虫だったバグ」の第1号。言葉が先、蛾はあと。だから、この一文が洒落として通じたのよ。',
    chunks: ['「本物の虫だったバグ」の', '第1号。', '言葉が先、蛾はあと。', 'だから、この一文が', '洒落として通じたのよ。'],
    spokenText: 'ほんもののむしだったバグのだいいちごう。ことばがさき、がはあと。だから、このいちぶんがしゃれとしてつうじたのよ。',
    gap: 0.1,
  },
  {
    id: 's6_03',
    scene: 's6',
    speaker: 'zunda',
    text: '70年越しの言葉遊びだったのだ！',
    chunks: ['70年越しの', '言葉遊びだったのだ！'],
    gap: 0.12,
  },
  {
    id: 's6_04',
    scene: 's6',
    speaker: 'metan',
    text: 'その蛾は、今もスミソニアンが日誌ごと保管してるわ。展示はされてないけどね。',
    chunks: ['その蛾は、今も', 'スミソニアンが日誌ごと', '保管してるわ。', '展示はされてないけどね。'],
    spokenText: 'そのがは、いまもスミソニアンがにっしごとほかんしてるわ。てんじはされてないけどね。',
    gap: 1.0,
  },
];

/** フォントサブセット生成用に、画面描画される全日本語文字列を集める */
export const UI_STRINGS: readonly string[] = [
  ...SCRIPT.map((l) => l.text),
  ...SCRIPT.flatMap((l) => l.chunks ?? []),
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
  '比喩の「バグ」＝当たり前',
  '本物の虫が出た！',
  '出典：米海軍歴史遺産司令部 NH 96566-KN（Public Domain）',
  '引用：Thomas A. Edison Papers（1877–1878）',
  '70年',
];

/**
 * 字幕に出すひとまとまりを返す。
 * カギ括弧「」が2つ以上のチャンクにまたがる場合は、閉じ括弧までを1つにまとめて1文で表示する。
 */
export function displayChunks(line: ScriptLine): string[] {
  const chunks = line.chunks ?? [line.text];
  const out: string[] = [];
  let buf = '';
  let depth = 0;
  for (const chunk of chunks) {
    buf += chunk;
    for (const ch of chunk) {
      if (ch === '「') depth++;
      else if (ch === '」') depth = Math.max(0, depth - 1);
    }
    if (depth === 0) {
      out.push(buf);
      buf = '';
    }
  }
  if (buf) out.push(buf);
  return out;
}
