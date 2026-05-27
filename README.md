# ミスログ 📝

同じミスを記録して可視化するWebアプリ

## 公開する手順

### 1. StackBlitzでプロジェクトを開く
1. https://stackblitz.com にアクセス
2. GitHubアカウントでログイン
3. 「New Project」→「Vite + React」を選択

### 2. このフォルダの中身を全部アップロード
- 左のファイルツリーから既存ファイルを削除
- このフォルダ内のファイルをドラッグ＆ドロップ

### 3. GitHubに保存
- StackBlitz画面の上部「Connect Repository」をクリック
- リポジトリ名は `miss-log` などお好みで

### 4. Vercelで公開
1. https://vercel.com にGitHubアカウントでログイン
2. 「Add New...」→「Project」
3. さっき作ったGitHubリポジトリを選択 →「Import」
4. そのまま「Deploy」をクリック
5. 数十秒待つとURLが発行される 🎉

そのURLを友達や家族に送ればOK！

## ローカルで開発したい場合
```bash
npm install
npm run dev
```
