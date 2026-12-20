# 全章節場景素材盤點與整合對照

最新補圖基底：main `343ec13e6726b682058c7e2c7b14f8e4f7fe9c1c`，PR #21、#22 均已合併。檢視原始圖片後，逐張按內容對應，非依 Gemini 隨機檔名猜測。

## 原始素材保管

- 第一批 10 張原始 JPEG：專案 `art/sources/initial-scenes/`，沿用已提交的位元組，未刪改。
- 後段 12 張原始 JPEG：本次「遊戲圖像後段帳節.zip」，另在交付工作區保留 `/workspace/art-backups/later-scenes-originals.zip`（可下載）。原 ZIP SHA-256：`e2ff493cb4339599ab0aeaaef04c48f8504fe66513be4d0d615d40acb603e7b7`。
- 後段原圖未加入公開 Pages；未使用的 IMG-11 也未製作網頁衍生檔。前兩批 22 張原圖內容雜湊互不重複；最終補圖另保留兩張原圖。
- 已收到的原圖皆為 JPEG、2688×1512、16:9。正式衍生圖皆為 RGB WebP、1536×864；Pillow LANCZOS 等比例縮小，quality 92、method 6，未裁切、拉伸、重繪或強制放大。

## 原圖與正式輸出

下表原始檔名於上述第一批目錄、後段 ZIP 或本次最終 ZIP 內；路徑皆保留原名。切換條件另見 ASSET_PLAN.md 的最新交付節。

| 編號 | 原始 JPEG 檔名／bytes | 正式輸出／bytes | 審核與狀態 |
|---|---|---|---|
| IMG-01 | `Gemini_Generated_Image_908dd9d98d96fafd.jpeg`<br>2,362,227 | `images/title_castle.webp`<br>161,996 | 正式場景，已整合 |
| IMG-02 | `Gemini_Generated_Image_1fc332b0df22ccd6.jpeg`<br>2,699,737 | `images/ch1_awakening_hall.webp`<br>230,510 | 正式場景，已整合 |
| IMG-03 | `Gemini_Generated_Image_b972f5980ce18f3e.jpeg`<br>3,050,587 | `images/ch1_fallen_guard_sword.webp`<br>335,756 | 正式場景，已整合 |
| IMG-04 | `Gemini_Generated_Image_191dfe87955befb6.jpeg`<br>2,618,535 | `images/ch1_guardian_hound.webp`<br>228,406 | 正式場景，已整合 |
| IMG-05 | `Gemini_Generated_Image_6cdcffa1d38f0855.jpeg`<br>2,563,171 | `images/ch1_corridor_cleared.webp`<br>212,302 | 正式場景，已整合 |
| IMG-06 | `Gemini_Generated_Image_661074b78cb3a157.jpeg`<br>2,760,702 | `images/ch2_bronze_gate.webp`<br>230,514 | 正式場景，已整合 |
| IMG-07 | `Gemini_Generated_Image_22db4a487cca07f1.jpeg`<br>2,675,577 | `images/ch2_royal_crypt.webp`<br>235,754 | 正式場景，已整合 |
| IMG-08 | `Gemini_Generated_Image_1f250df44dc47855.jpeg`<br>2,584,981 | `images/ch2_underground_altar.webp`<br>238,592 | 正式場景，已整合 |
| IMG-09 | `Gemini_Generated_Image_986464b8d6cdf364.jpeg`<br>2,843,747 | `images/ch2_npc_loth.webp`<br>284,550 | 正式場景，已整合 |
| IMG-10 | `Gemini_Generated_Image_fa8c44caa9b1c5b1.jpeg`<br>2,514,739 | `images/ch3_oath_corridor.webp`<br>222,564 | 正式場景，已整合 |
| IMG-11 | `Gemini_Generated_Image_cd7eaff5a5d8445c.jpeg`<br>2,639,359 | 無 | 修正版仍可辨認鼻口，依指示忽略／未整合 |
| IMG-12 | `Gemini_Generated_Image_2f4b746c1b811bc0.jpeg`<br>3,018,063 | `images/ch3_stone_court_peace.webp`<br>335,544 | 正式場景，已整合 |
| IMG-13 | `Gemini_Generated_Image_d00289528c4f9644.jpeg`<br>3,053,416 | `images/ch3_stone_court_burning.webp`<br>336,938 | 正式場景，已整合 |
| IMG-14 | `Gemini_Generated_Image_edbdc3fe91df4e75.jpeg`<br>2,606,997 | `images/ch3_war_memorial_gate.webp`<br>214,570 | 正式場景，已整合 |
| IMG-15 | `Gemini_Generated_Image_3e59ba1710fc9642.jpeg`<br>2,819,632 | `images/ch4_war_memorial_hall.webp`<br>281,262 | 正式場景，已整合 |
| IMG-16 | `Gemini_Generated_Image_9a187c99082e4868.jpeg`<br>3,011,544 | `images/ch4_city_fall_narrow_gate.webp`<br>327,800 | 正式場景，已整合 |
| IMG-17 | `Gemini_Generated_Image_2d8cfc6996a4a6f4.jpeg`<br>2,496,801 | `images/ch4_broken_throne_queens.webp`<br>214,576 | 正式場景，已整合 |
| IMG-18 | `Gemini_Generated_Image_4e912ee0500e144a.jpeg`<br>2,655,769 | `images/ch4_last_seal_chamber.webp`<br>216,232 | 正式場景，已整合 |
| IMG-19 | `Gemini_Generated_Image_dba0e0707a8163f8.jpeg`<br>2,717,037 | `images/ch5_captain_vaeltha.webp`<br>274,788 | 正式場景，已整合 |
| IMG-20 | `Gemini_Generated_Image_202439b60e7b40e7.jpeg`<br>2,077,542 | `images/ch5_queen_reliquary.webp`<br>159,298 | 正式場景，已整合 |
| IMG-21 | `Gemini_Generated_Image_33a123a745e03100.jpeg`<br>2,656,798 | `images/ending_keeper.webp`<br>218,638 | 正式場景，已整合 |
| IMG-22 | `Gemini_Generated_Image_d2eba8f14fa7b653.jpeg`<br>2,747,828 | `images/ending_messenger.webp`<br>272,204 | 正式場景，已整合 |
| REF-SHIELD-01 | `Gemini_Generated_Image_6ba241d568d3aff0.jpeg`<br>3,686,562 | 無 | 盾牌設計參考，非場景，不加入背包圖片功能 |

## 章節與實際節點

| 範圍 | 圖片／實際節點與狀態 |
|---|---|
| 首頁 | IMG-01：titlePanel、introductionPanel、instructions-dialog 背景。 |
| 第一章 | IMG-02：start／items；IMG-03：get_sword 首次拾取；IMG-04：corridor 未勝利及戰鬥；IMG-05：win／戰後 corridor；grace_1 沿用 grace.jpg。 |
| 第二章 | IMG-06：open_gate；IMG-07：royal_crypt／crypt_inscription／crypt_archive；IMG-08：grace_2；IMG-09：全部 npc_loth*。 |
| 第三章 | IMG-10：oath_corridor／oath_token_altar；IMG-12：memory_stone_court／peace；IMG-13：fire／battle；IMG-14：war_memorial_gate 尚未開門。IMG-11 的兩個調查節點保留文字。 |
| 第四章 | IMG-16：未選擇前的 memory_city_fall；IMG-17：memory_blackflame_bequest；IMG-18：memory_seal_awakening。選後、早期對話、未接受封印時不提前顯示相應圖片。IMG-15：war_memorial_hall／conquest_stele／guard_war_record，文書室內不共用主廳圖。 |
| 第五章 | IMG-19：未擊敗的 final_throne_approach／captain_training／captain_encounter；IMG-20：密函未取得前 queen_reliquary／blackflame_vessel；告別、取信後、讀信與最終抉擇保留文字。 |
| 結局 | IMG-21／22：本輪對應 ending_keeper／ending_messenger，受實際結局旗標控制。 |

## SHA-256

| 編號 | 原圖 SHA-256 |
|---|---|
| IMG-01 | `00d65197f3627d585c1b3db5029c2be2602558e84c3932311d20f5d349056d1b` |
| IMG-02 | `7aa9fc1d9aaa2ee454f76d23dac08e523feb75bc583c4fe58d8fbeabe9bc8054` |
| IMG-03 | `42a2765d51195ca37413ec35de3f267666a43ece7e8aa4147a42db6946ab70ee` |
| IMG-04 | `cfe8eb0b5cb8caaf144d0ff30d3e3238ce7c9ab33472a6062c5842d29f625627` |
| IMG-05 | `71621f6c26ae0015948528431c3153c52412989cd2dfe0dca77e993228056288` |
| IMG-06 | `58ffaa5b86f1fe390571a79094a70b571560f390d495dca1d73991d9af60650f` |
| IMG-07 | `31d488b948ee9fe5191f7af1e02150861fbf42ba49648b30c20cf935e80a6ec8` |
| IMG-08 | `aa8f93ded99c049dd6c3cc850d160cf0c6ce1789c22aac39d73affd6d428d54f` |
| IMG-09 | `1f4b54fdc1acde3b8e0abbbeb070f234f8ded0b3fbfe0fdaf6fc89e0decaba6e` |
| IMG-10 | `357992bc9a926df1b3af836d356d09e682eb006ef1f07723cdf315c85639cc5f` |
| IMG-11（最新修正版，仍忽略） | `1de28403b6f654f6e4bdfbd94dfdc76f6f68f7995b4316b579a3e59fa095125a` |
| IMG-12 | `6a639aaba1b569c9457a5895bbde824ca60ea1060fa8207885f2837ef5a2636d` |
| IMG-13 | `3c39a1754085f863cdf6ed136f54e3bedd098db919a6c6e6e26c4f5e3a4bdfd9` |
| IMG-14 | `26481195adf462d81aa295e68630429f1dbcc29e829cd32d05e0b9120d6d4614` |
| IMG-15 | `49d48d0cfbba40526eb00183e9b60146db5f2301c6a302ed216003e559baf0e5` |
| IMG-16 | `b52479455706acdd0d74ec52eb84f07d52a06bce84383c1e146eeea0be6bea1c` |
| IMG-17 | `18c6355902d3679889c670ed99d9816527453e46f037a627371edee488abae54` |
| IMG-18 | `8600e7782b9c9c7cf5ce9d8544d73dc1b56e0ad96627e77273002afef6acde0d` |
| IMG-19 | `8b946c37e24f50843ec9f8a8db553a2a2c697368da8f4849ad6c527022c15ccd` |
| IMG-20 | `dcf7ab874c8e092edb9f628f1c03a0ab3ecd6dadfc2672cf047079a792538866` |
| IMG-21 | `74a67acf85f3ea1cf89d241ed53f2d0833097f6fbf1b4554b135c14bc0b3de71` |
| IMG-22 | `6a478373a2d205994c27df008a25216649600de98645d9b57d2738815253e6e3` |
| REF-SHIELD-01 | `e2b2edaab5570adaaf1e285e5b8fcfe05beda79675eb6d7314fa02d45d35fab2` |

## 容量與尚存限制

- 正式場景 **21／22** 張已整合；僅 IMG-11 待適用素材。
- 21 張 WebP：**5,232,794 bytes**，相對應原始 JPEG 為 **56,535,430 bytes**，減少 **90.7%**。
- 保留 grace.jpg（1200×1200、JPEG、343,668 bytes）後，遊戲正式圖片共 **22 個檔案、5,576,462 bytes**。備份原圖不納入執行時圖片總量，也不預載。
- 多張提供圖片採尖底盾，部分火把／光源與文字美術規範仍有細節差異；本次保留提供圖內容，不改動盾牌數值或其他故事。後續宜人工統一圖像設計。
- 第五章前庭原有靜態文字在 Boss 擊敗後仍提到站立人影；本次只撤下備戰圖片，未修改該既有文本。女王密藏原有靜態文字在取信後也仍提及石匣上的信；同樣未擴大修正文案。


最終補圖原始備份：交付工作區 `/workspace/art-backups/final-submitted-originals.zip`，含兩張 JPEG，未加入公開 Pages。原 ZIP SHA-256：`5abb0cab13e399f8dee2bfdc1fc6ac4ca683fcf737e96861fc036db34f4743c3`。先前後段原圖及其備份保留不動；上表 IMG-11 更新為最新修正版的審核結果。
