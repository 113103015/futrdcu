# 第一批原始美術素材備份

來源：使用者提供的「遊戲圖像.zip」。保留其中全部 10 張 JPEG 原始位元組及檔名；遊戲不載入本目錄。
原始 ZIP SHA-256：`6aa5bad1dfa2ccdb775bec18efb55fff04c81f316abfb2f95432b95609c484bf`。

本次僅轉檔並整合 IMG-01、02、04、05、06、07。IMG-03、08、09 留待後續工作；不因收到原圖而自動整合。
REF-SHIELD-01 保留為徽記與材質參考，尖底盾外形尚未取代美術規範中的圓盾設定，也未加入盾牌資訊視窗。

| 對應 | 原始檔名（位於 `sources/initial-scenes/`） | 位元組 | SHA-256 |
|---|---|---:|---|
| IMG-04 | [Gemini_Generated_Image_191dfe87955befb6.jpeg](sources/initial-scenes/Gemini_Generated_Image_191dfe87955befb6.jpeg) | 2,618,535 | `cfe8eb0b5cb8caaf144d0ff30d3e3238ce7c9ab33472a6062c5842d29f625627` |
| IMG-08（僅備份，未整合） | [Gemini_Generated_Image_1f250df44dc47855.jpeg](sources/initial-scenes/Gemini_Generated_Image_1f250df44dc47855.jpeg) | 2,584,981 | `aa8f93ded99c049dd6c3cc850d160cf0c6ce1789c22aac39d73affd6d428d54f` |
| IMG-02 | [Gemini_Generated_Image_1fc332b0df22ccd6.jpeg](sources/initial-scenes/Gemini_Generated_Image_1fc332b0df22ccd6.jpeg) | 2,699,737 | `7aa9fc1d9aaa2ee454f76d23dac08e523feb75bc583c4fe58d8fbeabe9bc8054` |
| IMG-07 | [Gemini_Generated_Image_22db4a487cca07f1.jpeg](sources/initial-scenes/Gemini_Generated_Image_22db4a487cca07f1.jpeg) | 2,675,577 | `31d488b948ee9fe5191f7af1e02150861fbf42ba49648b30c20cf935e80a6ec8` |
| IMG-06 | [Gemini_Generated_Image_661074b78cb3a157.jpeg](sources/initial-scenes/Gemini_Generated_Image_661074b78cb3a157.jpeg) | 2,760,702 | `58ffaa5b86f1fe390571a79094a70b571560f390d495dca1d73991d9af60650f` |
| REF-SHIELD-01（僅美術參考，未整合） | [Gemini_Generated_Image_6ba241d568d3aff0.jpeg](sources/initial-scenes/Gemini_Generated_Image_6ba241d568d3aff0.jpeg) | 3,686,562 | `e2b2edaab5570adaaf1e285e5b8fcfe05beda79675eb6d7314fa02d45d35fab2` |
| IMG-05 | [Gemini_Generated_Image_6cdcffa1d38f0855.jpeg](sources/initial-scenes/Gemini_Generated_Image_6cdcffa1d38f0855.jpeg) | 2,563,171 | `71621f6c26ae0015948528431c3153c52412989cd2dfe0dca77e993228056288` |
| IMG-01 | [Gemini_Generated_Image_908dd9d98d96fafd.jpeg](sources/initial-scenes/Gemini_Generated_Image_908dd9d98d96fafd.jpeg) | 2,362,227 | `00d65197f3627d585c1b3db5029c2be2602558e84c3932311d20f5d349056d1b` |
| IMG-09（僅備份，未整合） | [Gemini_Generated_Image_986464b8d6cdf364.jpeg](sources/initial-scenes/Gemini_Generated_Image_986464b8d6cdf364.jpeg) | 2,843,747 | `1f4b54fdc1acde3b8e0abbbeb070f234f8ded0b3fbfe0fdaf6fc89e0decaba6e` |
| IMG-03（僅備份，未整合） | [Gemini_Generated_Image_b972f5980ce18f3e.jpeg](sources/initial-scenes/Gemini_Generated_Image_b972f5980ce18f3e.jpeg) | 3,050,587 | `42a2765d51195ca37413ec35de3f267666a43ece7e8aa4147a42db6946ab70ee` |

## 轉檔設定與輸出

Pillow：RGB、LANCZOS 等比例縮小，2688×1512 → 1536×864；WebP `quality=92, method=6`，未拉伸、裁切、銳化或重新繪製。
不將原始 JPEG 的中繼資料寫入網頁衍生檔。既有 `images/grace.jpg` 保留不變。

| 編號 | 網頁路徑 | 原始 JPEG bytes | WebP bytes | 減少 |
|---|---|---:|---:|---:|
| IMG-01 | `images/title_castle.webp` | 2,362,227 | 161,996 | 93.1% |
| IMG-02 | `images/ch1_awakening_hall.webp` | 2,699,737 | 230,510 | 91.5% |
| IMG-04 | `images/ch1_guardian_hound.webp` | 2,618,535 | 228,406 | 91.3% |
| IMG-05 | `images/ch1_corridor_cleared.webp` | 2,563,171 | 212,302 | 91.7% |
| IMG-06 | `images/ch2_bronze_gate.webp` | 2,760,702 | 230,514 | 91.7% |
| IMG-07 | `images/ch2_royal_crypt.webp` | 2,675,577 | 235,754 | 91.2% |


全章節最新進度、後段原圖保管與狀態切換見 [SCENE_ART_INVENTORY.md](SCENE_ART_INVENTORY.md)。本文件保留第一批的來源紀錄。
