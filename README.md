# 【バグの語源】Celesta 公式デモ

「最初のバグは蛾だった」という有名な逸話を、その蛾が貼られた運用日誌（1947年9月9日）の一文 *“First actual case of bug being found.”* から紐解く、縦 9:16（`1080×1920`, `30fps`, 約2分）の Celesta デモ動画プロジェクトです。

## 特徴

- **6つの場面**　蛾の標本、リレー盤、実物の日誌、エジソンの手紙、タイプライターを使い、最後に蛾の貼られた日誌を収納します。紙面・切り抜き・赤鉛筆の共通部品は `src/scenes/Print.tsx` にあります。
- **日誌の読み解き**　写真（NH 96566-KN）の英文に下線を引き、「本物の」で “actual” に寄ります。聞き返しの間も音楽を流し続けます。0:31 の章切り替えは `src/scenes/Print.tsx` の `followLogbook` を `false` にするとカットで切り替わります。
- **電気とことば**　リレーの接点が閉じる場合と、閉じない場合を同じ模式図で見比べます。年表を巻き戻し、手紙の筆記体を追いながら “bug” の用例を読みます。
- **ホッパーと日誌**　活字の位置を固定して名前を打ち、[博物館の解説](https://www.americanhistory.si.edu/collections/object/nmah_334663)の “probably” に下線を引きます。虫眼鏡で蛾と筆跡を追ったあと、ホッパーたちが普及に貢献した “computer bug” と “debug” を紙テープに印字します。
- **音声と字幕**　VOICEVOX の四国めたん（解説）とずんだもん（聞き手）を使用します。字幕、カメラ、効果音の同期には `src/voice.ts` の発話位置を使います。

---

## 使い方（プレビュー・書き出し）

### 前提
- [Celesta](https://github.com/celesta-studio/Celesta)（`celesta` / `Celesta-export`）
- [VOICEVOX Engine](https://voicevox.hiroshiba.jp/)（初回のみ `http://127.0.0.1:50021` で起動。一度 `.celesta/voices/` にキャッシュされれば、以後は Engine 未起動でもプレビュー・書き出し可能です）

### プラグインのインストール
```sh
celesta plugin install --locked
```

### 動画の書き出し（MP4）
```sh
Celesta-export --json --react film.tsx --loudness streaming out/bug-etymology.mp4
```

### 品質チェック・コンタクトシート確認
```sh
Celesta-export --json --react film.tsx --check-quality
Celesta-export --json --react film.tsx --every 120 --contact-sheet /tmp/bug-sheet.png
```

---

## BGM の差し替え（フリー BGM 等）

ローカルの `assets/Aha!.mp3`（Suno v6-mini）を優先し、なければ `assets/bgm.mp3`、`.wav`、`.m4a` の順に探します（セリフ中の自動ダッキング・フェードイン／アウト付き）。再配布不可の音源が誤って公開されないよう、`assets/*.mp3` / `*.wav` / `*.m4a` は `.gitignore` に登録済みです。

外部 BGM が配置されていない環境では、自動的に `@celesta-plugin/score` によるプロシージャル BGM へフォールバックします（効果音は常に `@celesta-plugin/score` で合成されます）。

---

## 音声の差し替え（ゆっくり魔理沙・霊夢など）

1. 各セリフの `.wav` と `.txt`（または `manifest.json`）を `voices/yukkuri/` に配置するか、環境変数 `CELESTA_VOICE_DIR` でフォルダパスを指定します。
2. `src/voice.ts` が自動で `@celesta.studio/character` の `importVoiceFolder()` へ切り替わり、音量均一化・タイムライン再計算・BGM ダッキングまで自動追従します。

---

## 出典・ライセンス

- **Mark II 運用日誌写真（`assets/logbook-nh96566.jpg`）**
  - 米海軍歴史遺産司令部（U.S. Naval History and Heritage Command）`NH 96566-KN`
  - Wikimedia Commons [`File:First_Computer_Bug,_1947.jpg`](https://commons.wikimedia.org/wiki/File:First_Computer_Bug,_1947.jpg)
  - ライセンス：**Public Domain**（米国連邦政府職員の職務著作）
- **机・リレー盤・古紙テクスチャ・蛾の標本・研究室（一覧は [assets/ATTRIBUTIONS.md](assets/ATTRIBUTIONS.md)）**
  - 本デモ用に生成したオリジナルのイメージ素材です。
- **電話の挿絵と特許図**
  - [B. Bonnafoux の挿絵（1880年）](https://commons.wikimedia.org/wiki/File:Ordinary_Bell_telephone_(1880).jpg) は当時のベル式電話の使用例です。[エジソンの米国特許 US 203,017](https://patents.google.com/patent/US203017A/en) は呼び出し装置の参考図です。手紙で言及した試作機との同一性や故障箇所を示すものではありません。
- **エジソン文書の引用テキスト（1877–1878）**
  - 原本文書は著作権保護期間満了（Public Domain）。スキャン画像は同梱せず、引用文のみを古紙テクスチャ上に組版しています。
- **肩章の参考図（`assets/navy-o7.png`）**
  - [米海軍 O-7 肩章](https://commons.wikimedia.org/wiki/File:US_Navy_O7_infobox.svg)（Public Domain）。ホッパーの階級は[米海軍の解説](https://www.navsea.navy.mil/Media/News/Article-View/Article/4445544/enterprise-solutions-at-scale-why-carderock-honors-rear-adm-grace-hopper/)を参照しています。
- **仮音声クレジット（VOICEVOX 使用時）**
  - VOICEVOX:ずんだもん / VOICEVOX:四国めたん

---

## YouTube 概要欄テキスト（下書き）

```markdown
▼ 出典・参考資料
参照した資料を、時刻順に載せています。
海外の資料の題は当チャンネルの和訳です。
━━━━━━
▶ 0:00〜（Mark II 運用日誌・スミソニアン所蔵情報）
・所蔵品の解説「コンピュータのバグが貼られた運用日誌」
  原題: Log Book With Computer Bug
  スミソニアン国立アメリカ歴史博物館
  https://www.si.edu/object/log-book-computer-bug:nmah_334663

・今日の出来事「9月9日」
  原題: This Day in History: September 9
  コンピュータ歴史博物館
  https://www.computerhistory.org/tdih/september/9/

・写真「Mark II の運用日誌の頁（1947年9月9日）」NH 96566-KN
  米海軍歴史遺産司令部（Public Domain）

━━━━━━
▶ 0:31〜（“actual” の解釈）
・記事「コンピュータのバグの話に潜むバグ」
  原題: The Bug in the Computer Bug Story
  JSTOR Daily
  https://daily.jstor.org/the-bug-in-the-computer-bug-story

━━━━━━
▶ 0:57〜（1870年代のエジソンの記録）
・技術メモ（1877年5月10日）NS7704ZAQ
  トーマス・A・エジソン文書（ラトガース大学）
  https://edisondigital.rutgers.edu/document/NS7704ZAQ

・手紙「エジソンからウィリアム・オートンへ」（1878年3月）
  Atlas Obscura 紹介記事
  https://www.atlasobscura.com/articles/who-coined-term-bug-thomas-edison

・手紙「エジソンからテオドール・プスカシュへ」（1878年11月13日）LB003487
  トーマス・A・エジソン文書（ラトガース大学）
  https://edisondigital.rutgers.edu/document/LB003487

━━━━━━
▶ 1:30〜（ホッパーと日誌）
・日誌の所有者に関する記述と “computer bug” “debug” の普及
  スミソニアン国立アメリカ歴史博物館　資料番号 1994.0191.01
  https://www.americanhistory.si.edu/collections/object/nmah_334663
・ホッパーの階級に関する米海軍の解説
  https://www.navsea.navy.mil/Media/News/Article-View/Article/4445544/enterprise-solutions-at-scale-why-carderock-honors-rear-adm-grace-hopper/

━━━━━━
資料の確認日: 2026年12月20日

▼ 補足
※機械の小さな不具合を「バグ」と呼ぶ言い方は、1947年より前からありました。誰が最初に使ったかは記録から分からないため扱っていません。
※エジソンの手紙は早くから使われていた例として紹介しており、エジソンが作った言葉だという意味ではありません。
※蛾を見つけた人・日誌を書いた人は確定していません。スミソニアンは「この日誌はおそらくグレース・ホッパーのものではない」としています。
※日誌は2026年12月時点で展示されていません。
※不具合の例として示したリレーの動き、机、便箋、タイプライター、紙テープ、収納箱は演出です。
※博物館の解説では、ホッパーと Mark II チームは「コンピュータのバグ」「デバッグ」という言葉の普及に貢献したとされています。

▼ 画像・音声クレジット
・Mark II の運用日誌の頁（1947年）：米海軍歴史遺産司令部 NH 96566-KN（Public Domain / 切り出し・色調調整あり）
・電話の挿絵　B. Bonnafoux（1880年、ベル式電話の使用例）
  https://commons.wikimedia.org/wiki/File:Ordinary_Bell_telephone_(1880).jpg
・呼び出し装置の参考図　T. A. Edison（1878年4月30日、米国特許 US 203,017）
  https://patents.google.com/patent/US203017A/en
・米海軍 O-7 肩章（参考図、Public Domain）
  https://commons.wikimedia.org/wiki/File:US_Navy_O7_infobox.svg
・背景と標本はイメージ、手紙は再構成。リレーの模式図と効果音は Celesta で作成
・BGM：Aha!（Suno v6-mini）
・仮音声：VOICEVOX:ずんだもん / VOICEVOX:四国めたん
```
