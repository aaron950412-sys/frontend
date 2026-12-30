# 個人飲食與熱量管理系統（前端）

Vue 3 + Vite + Vue Router + Chart.js。後端在另一個 `backend` 儲存庫 (FastAPI)。

## 環境需求

Node.js 22.18 以上或 24.12 以上。

## 啟動方式

先啟動後端（http://127.0.0.1:8000），再執行：

```sh
npm install
npm run dev
```

開啟 http://127.0.0.1:5173。開發時 `/api` 會由 Vite 轉給後端（見 `vite.config.js`）。

## 打包

```sh
npm run build
```

## 頁面

| 路徑 | 內容 |
|---|---|
| `/login` | 登入、註冊 |
| `/` | 今日總覽 |
| `/records` | 飲食紀錄、食物搜尋 |
| `/weight` | 體重紀錄與折線圖 |
| `/reports` | 分析報表、PDF 匯出 |
| `/profile` | 個人資料與目標 |
