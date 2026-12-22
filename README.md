# tofulab.org

張紘輔（hongfu553 / tofu）的個人網站：工程作品集、技術筆記與 /uses 清單，中英雙語。

以 Jekyll 建置，由 GitHub Pages 直接產生，不需要 GitHub Actions。

## 結構

```
_config.yml          網站設定；聯絡信箱、GitHub、Instagram 帳號只在這裡改
_data/               所有內容（中英共用一份資料）
  profile.yml        自我介紹、定位、目標
  projects.yml       專案（痛點 / 技術架構 / 成果、分類、是否精選、mark 烙印字）
  certs.yml          證照徽章牆（credly 欄位填網址後顯示驗證按鈕）
  timeline.yml       競賽、社群、領導與進修經歷
  skills.yml         技術棧分類清單
  uses.yml           /uses 硬體與軟體
  now.yml            /now 近況（記得更新 updated）
  blog_topics.yml    /blog 撰寫中的主題
  i18n.yml           介面文字
  categories.yml     專案分類名稱
_includes/slab.html  首頁的豆腐板，依 projects.yml 自動產生（一塊一個專案）
_includes/cube.html  單塊豆腐圖示
_includes/pages/     每一頁的版型，依 page.lang 輸出中文或英文
_layouts/            共用外框（導覽列、頁尾）與文章版型
_posts/              技術筆記文章，檔名 YYYY-MM-DD-slug.md
assets/css, js       樣式與互動（主題切換、豆腐板、專案篩選、GitHub 資料、搜尋）
index.html ...       中文頁面（/、/projects/ ...）
en/                  英文頁面（/en/、/en/projects/ ...）
search.json          站內搜尋索引（建置時產生）
```

## 新增一篇筆記

在 `_posts/` 新增 `2027-01-01-wayland-ime.md`：

```markdown
---
title: Linux 桌面與 Wayland 排錯指南
description: 一句話摘要
tag: Linux
lang: zh        # 英文文章用 en
---

內文…
```

發布後會自動出現在 /blog、站內搜尋與 `/feed.xml`。

## 本機預覽

```bash
bundle install
bundle exec jekyll serve
```
