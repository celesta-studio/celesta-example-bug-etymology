# 【バグの語源】Celesta 公式デモ

「最初のバグは蛾だった」という有名な逸話を、その蛾が貼られた運用日誌（1947年9月9日）の一文 *“First actual case of bug being found.”* から紐解く、縦 9:16（`1080×1920`, `30fps`, 約2分）の Celesta デモ動画プロジェクトです。

## 特徴

- **連続トップダウン・ジオラマ空間**：左（1870年代の机）— 中央（1947年 Mark II 日誌）— 右（Mark II リレー盤）の 1 枚の仮想空間を `<Camera>` のドリーイン・横移動・ズームアウトで繋ぎます。
- **一次資料 × コード演出**：パブリックドメインの実写日誌写真（`NH 96566-KN`）上に、セリフ同期で 1 語ずつ下線を走らせ、`"actual"` でピタッと止めて BGM を切る見せ場を実装しています。
- **音声パイプライン抽象化**：デフォルトでは `@celesta-plugin/voicevox` で仮音声（ずんだもん＝魔理沙役／四国めたん＝霊夢役）を自動合成・キャッシュします。あとからゆっくり音声（WAV + TXT フォルダ）へ最小変更で差し替え可能です。
- **プロシージャル音楽＆SE**：`@celesta-plugin/score` により、BGM・紙めくり風スウィッシュ・付箋クリック・S3 の無音ブレイクをフレーム同期で決定論的に合成します。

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
Celesta-export --json --react film.tsx out/bug-etymology.mp4
```

### 品質チェック・コンタクトシート確認
```sh
Celesta-export --json --react film.tsx --check-quality
Celesta-export --json --react film.tsx --every 120 --contact-sheet /tmp/bug-sheet.png
```

---

## BGM の差し替え（フリー BGM 等）

`assets/bgm.mp3`（または `.wav` / `.m4a`）をローカルに配置すると、自動的にその音源が BGM として再生されます（セリフ中の自動ダッキング・フェードイン／アウト付き）。再配布不可の音源が誤って公開されないよう、`assets/*.mp3` / `*.wav` / `*.m4a` は `.gitignore` に登録済みです。

外部 BGM が配置されていない環境では、自動的に `@celesta-plugin/score` によるプロシージャル BGM へフォールバックします（効果音は常に `@celesta-plugin/score` で合成されます）。

---

## 音声の差し替え（ゆっくり魔理沙・霊夢など）

1. 各セリフの `.wav` と `.txt`（または `manifest.json`）を `voices/yukkuri/` に配置するか、環境変数 `CELESTA_VOICE_DIR` でフォルダパスを指定します。
2. `src/voice.ts` が自動で `@celesta.studio/character` の `importVoiceFolder()` へ切り替わり、音量均一化・タイムライン再計算・BGM ダッキング・S3 無音ブレイクの位置まで自動追従します。

---

## 出典・ライセンス

- **Mark II 運用日誌写真（`assets/logbook-nh96566.jpg`）**
  - 米海軍歴史遺産司令部（U.S. Naval History and Heritage Command）`NH 96566-KN`
  - Wikimedia Commons [`File:First_Computer_Bug,_1947.jpg`](https://commons.wikimedia.org/wiki/File:First_Computer_Bug,_1947.jpg)
  - ライセンス：**Public Domain**（米国連邦政府職員の職務著作）
- **机・リレー盤・古紙テクスチャ（`assets/desk-1947.jpg`, `assets/relay-board.jpg`, `assets/desk-1870s.jpg`, `assets/paper-1870s.jpg`）**
  - 本デモ用に生成したオリジナルのイメージ素材です。
- **エジソン文書の引用テキスト（1877–1878）**
  - 原本文書は著作権保護期間満了（Public Domain）。スキャン画像は同梱せず、引用文のみを古紙テクスチャ上に組版しています。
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
▶ 中盤（“actual” の解釈）
・記事「コンピュータのバグの話に潜むバグ」
  原題: The Bug in the Computer Bug Story
  JSTOR Daily
  https://daily.jstor.org/the-bug-in-the-computer-bug-story

━━━━━━
▶ 後半（1870年代のエジソンの記録）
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
資料の確認日: 2026年12月20日

▼ 補足
※機械の小さな不具合を「バグ」と呼ぶ言い方は、1947年より前からありました。誰が最初に使ったかは記録から分からないため扱っていません。
※エジソンの手紙は早くから使われていた例として紹介しており、エジソンが作った言葉だという意味ではありません。
※蛾を見つけた人・日誌を書いた人は確定していません。スミソニアンは「この日誌はおそらくグレース・ホッパーのものではない」としています。
※日誌は2026年12月時点で展示されていません。
※机、継電器の板、1870年代の机・便箋の画はイメージです。

▼ 画像・音声クレジット
・Mark II の運用日誌の頁（1947年）：米海軍歴史遺産司令部 NH 96566-KN（Public Domain / 切り出し・色調調整あり）
・その他の背景・図・音楽：自作（Celesta）
・仮音声：VOICEVOX:ずんだもん / VOICEVOX:四国めたん
```
