[![lang-en](https://img.shields.io/badge/lang-en-blue.svg?style=flat-square)](README.md)
[![lang-ja](https://img.shields.io/badge/lang-ja-red.svg?style=flat-square)](README.ja.md)
![Version](https://img.shields.io/badge/version-v0.1.2--preview-orange.svg?style=flat-square)
[![Pages](https://github.com/RobToxx/ztmy-tv-tracker/actions/workflows/pages/pages-build-deployment/badge.svg)](https://robtoxx.github.io/ztmy-tv-tracker/)

# ZTMY TV コミュニティトラッカー

> 本サイトはファンによる非公式コミュニティトラッカーです。ずっと真夜中でいいのに。・ACAね・ユニバーサル ミュージック合同会社とは一切関係ありません。再生予定時刻は有志のデータに基づく目安です。
>
> Unofficial fan-made project. Not affiliated with ZUTOMAYO (ずっと真夜中でいいのに。), ACAね, or Universal Music Japan. Timestamps and rotations are community-maintained estimates.

ZTMY TV は、ずっと真夜中でいいのに。の公式 YouTube 公開動画およびステーション限定映像を24時間配信している YouTube ライブストリーム（YouTube Station）です。

**ZTMY TV コミュニティトラッカー**は、ずとまろ（ファン）がお目当ての楽曲がいつ再生されるかを簡単に確認できるようにするための非公式トラッカーです。

公開サイト: [robtoxx.github.io/ztmy-tv-tracker](https://robtoxx.github.io/ztmy-tv-tracker/)

## 主な機能

- **Now Playing（再生中）:** 現在ステーションで再生中の楽曲と進行状況を表示します。
- **Up Next（次の曲）:** これから再生予定の楽曲リストを表示します。
- **Day Schedule（1日のスケジュール）:** 指定した日付に再生された楽曲・再生予定の楽曲をタイムスタンプ付きで一覧表示します。
- **Current Catalog（現在のカタログ）:** 現在のローテーションに含まれている全楽曲の検索・絞り込みができます。
- **About Track（楽曲詳細）:** 選択した楽曲の収録元情報や次回の再生予定時刻を確認できます。

## ローカル環境での実行

本プロジェクトは純粋な静的サイトで構成されており、バンドラーやビルドツールは不要です。ただし、ES モジュールおよび `fetch()` による JSON データの読み込みを行うため、HTTP サーバー経由で配信する必要があります。

任意のローカル HTTP サーバーをご利用ください。例：

```bash
# Python
python3 -m http.server 8080

# Node.js (npx)
npx serve .
```

起動後、ブラウザで http://localhost:8080 にアクセスしてください。

## プロジェクト構成

```text
data/
    schemas/            # JSON スキーマ定義
    catalog.json        # 楽曲およびソース（収録元）データセット
    playlists.json      # ステーションのプレイリスト履歴
    strings.json        # UI 多言語化文字列
src/
    controllers/        # ウィジェットコントローラー
    data/               # データアクセスおよびローカライズ管理モジュール
    scheduling/         # 再生位置・タイムテーブル計算ロジック
    utils/              # JSON・テーマ・フォーマット・不変性ユーティリティ
    main.js             # アプリケーション初期化および UI 更新ループ
styles/                 # CSS スタイルシート
index.html              # エントリーポイント
```

## コントリビューション

カタログ情報やローテーション履歴の維持・改善へのご協力は大歓迎です。

- **プレイリスト・楽曲データの更新:** ステーションのローテーション変更や楽曲の再生時間の誤差を見つけた場合は、Issue の作成または `data/catalog.json`・`data/playlists.json` を更新する Pull Request をお送りください（変更時は `data/schemas/` 内のスキーマに準拠しているかご確認ください）。

- **コード・UI の改善:** 新機能の追加やバグ修正を行う場合は、`dev` ブランチからフィーチャーブランチを作成し、変更内容を明記した上で Pull Request を送信してください。

- **AI ツールの利用方針（AI 支援は可・バイブコーディングは不可）:** 設計の相談、デバッグ、コードレビューなどの補助として AI を活用することは問題ありませんが、提出されるコードはすべて投稿者自身が意図を持って記述・理解・検証したものに限ります。既存の設計や規約を無視した未検証の AI 生成コード（いわゆる「バイブコーディング」）は受け付けません。

## 免責事項

本プロジェクトはファン有志によって運営されている非公式ツールであり、ずっと真夜中でいいのに。・ACAね・ユニバーサル ミュージック合同会社とは一切関係ありません。すべての楽曲タイトル、アートワーク、および映像・音源コンテンツの権利は各権利者に帰属します。