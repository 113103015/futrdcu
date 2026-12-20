# 《受詛咒的王城：未熄黑焰》圖片生成清單與批次規劃（ASSET_PLAN.md）

> **對應版本**：`origin/main`（commit `bf96355`，完整五章主線 + 首頁介面 + 多重結局）  
> **總計規劃**：共 **22 張** 原創 16:9 WebP 場景圖（**P0：14 張**、**P1：8 張**），既有 `./images/grace.jpg` 保留沿用不重複生成。  
> **規格統一**：`16:9`、建議生成尺寸 `1536×864`、輸出 `./images/*.webp`（目標 `150～400 KB`）。

---

## 一、圖片總覽與章節統計

| 分類 | 預計生成張數 | 優先級分布 | 說明 |
| :--- | :---: | :--- | :--- |
| 首頁 / 標題畫面 | 1 | P0: 1 | `#introScreen` 全螢幕背景 |
| 第一章：甦醒與深淵長廊 | 4 | P0: 2, P1: 2 | `grace_1` 沿用既有 `images/grace.jpg` |
| 第二章：被抹去的王朝 | 4 | P0: 2, P1: 2 | 青銅大門、王族墓室、地底祭壇、洛斯 |
| 第三章：兩位女王 | 5 | P0: 3, P1: 2 | 含和平／燃燒石庭同格局雙時期對照 |
| 第四章：王城的最後一日 | 4 | P0: 2, P1: 2 | 紀念廳、窄門撤離、破碎王座、最後封印 |
| 第五章：未熄的黑焰與結局 | 4 | P0: 4 | 維爾薩戰前／戰鬥、女王密藏、雙結局 |
| **合計** | **22** | **P0: 14, P1: 8** | 控制於 20～25 張內，涵蓋全主線關鍵節點 |

---

## 二、詳細圖片生成清單（IMG-01 至 IMG-22）

### 首頁（1 張）

#### IMG-01｜首頁：受詛咒的王城遠景
- **所屬章節**：首頁
- **實際場景 ID**：`#introScreen`（CSS `--original-title-background`）
- **場景名稱**：受詛咒的王城遠景
- **預定檔名與路徑**：`./images/title_castle.webp`
- **對應劇情文字摘要**：「王朝已然覆滅，誓言卻未曾消亡。在被遺忘的王城深處，你將尋回失落的記憶，並決定那段歷史最終的歸宿。」
- **觸發條件及劇情狀態**：進入標題畫面（`#titlePanel`）與首頁介紹（`#introductionPanel`）時顯示。
- **畫面主體**：高聳卻破損的古老石造王城剪影，籠罩於低垂灰霧與熄滅餘燼之間。
- **建築與環境細節**：風化尖塔、斷裂高架石橋、殘破城牆；遠處地底縫隙透出一絲極克制的暗金餘暉。
- **人物或物品細節**：無人物，留白深暗區域供標題文字疊加閱讀。
- **光線及氣氛**：冷冽陰鬱的暮灰天光，低對比炭黑前景，沉重、孤寂。
- **不應出現的元素**：文字、Logo、UI 框、鮮豔金色光柱、動漫風格。
- **需要參考的既有圖片**：無（作為 Batch 1 基準風格圖之一）。
- **可共用此圖片的其他節點**：`#titlePanel`、`#introductionPanel` 共用。
- **中文生成提示詞**：原創暗黑奇幻電影概念美術，遠景視角下的古老石造王城廢墟，破損尖塔與斷裂石橋隱沒在深灰薄霧與飄散灰燼中，深沉陰鬱的天光下遠處城牆裂縫透出微弱暗金餘暉，寫實油畫質感，低彩度深灰與炭黑色調，前景預留較暗構圖空間，無任何文字與人物，16:9。
- **英文生成提示詞**：Original dark fantasy cinematic concept art, distant view of a ruined ancient stone royal citadel shrouded in low charcoal mist and drifting ash, weathered spires and broken stone bridges, overcast twilight with a faint muted dark-gold ember glow deep within the lower battlements, realistic oil painting texture, restrained desaturated palette of slate gray and charcoal black, dark negative space in center for readability, no text, no watermark, no characters, 16:9.
- **優先級**：P0｜**狀態**：已整合（第一批；1536×864 WebP）

---

### 第一章：甦醒與深淵長廊（4 張）

#### IMG-02｜石板大廳（甦醒大廳）
- **所屬章節**：第一章
- **實際場景 ID**：`start`
- **場景名稱**：石板大廳
- **預定檔名與路徑**：`./images/ch1_awakening_hall.webp`
- **對應劇情文字摘要**：「頭痛欲裂。你在冰冷的石板大廳中甦醒。前方有一閃而過的微弱金光。」
- **觸發條件及劇情狀態**：新遊戲開場或位於起點大廳；尚未揭露主角守誓者身分。
- **畫面主體**：空曠冰冷的巨石大廳，地面佈滿裂紋與積灰，遠方門廊深處有一縷極微弱的金色微光。
- **建築與環境細節**：厚重方石柱、風化拱頂、散落碎石與潮濕反光的石板地。
- **人物或物品細節**：畫面前景隱約可見半掩於灰塵中的一角褪色金屬反光（不特寫人臉，不劇透身分）。
- **光線及氣氛**：高處破損石窗透入極低照度的冷灰自然天光，僅遠處門洞有微弱金光引導視線，營造上層荒廢大廳的孤寂感。
- **不應出現的元素**：現代物品、華麗地毯、鮮明魔法陣、文字。
- **需要參考的既有圖片**：`title_castle.webp`（風格一致性）。
- **可共用此圖片的其他節點**：`items`（隨身遺物）。
- **中文生成提示詞**：原創暗黑奇幻概念美術，冰冷荒廢的古代石板大廳內部，裂開的巨石地面與高聳斑駁石柱，空氣中浮動微塵，遠方陰暗拱門盡頭透出一絲微弱金光，寫實油畫筆觸，冷灰與炭黑色調，孤寂醒來的氛圍，無人物與文字，16:9。
- **英文生成提示詞**：Original dark fantasy concept art, interior of a cold abandoned stone slab hall, cracked flagstones and towering weathered stone pillars, subtle dust motes, a faint distant warm-gold shimmer through a dark archway at the far end, realistic oil painting texture, desaturated cold slate and charcoal palette, quiet oppressive atmosphere, no characters, no text, 16:9.
- **優先級**：P0｜**狀態**：已整合（第一批；1536×864 WebP）

#### IMG-03｜長廊旁的遺骸（生鏽直劍）
- **所屬章節**：第一章
- **實際場景 ID**：`get_sword`
- **場景名稱**：長廊旁的遺骸
- **預定檔名與路徑**：`./images/ch1_fallen_guard_sword.webp`
- **對應劇情文字摘要**：「你在屍體手中找到了一把『生鏽的直劍』……內彎的劍鍔下，劍脊旁留著一道與鏽斑不同的淡金燒灼痕。」
- **觸發條件及劇情狀態**：僅限首次調查 `grace_1` 旁的守衛屍體取得武器時顯示；取得直劍後的 `afterAcquisition` 狀態於程式整合時須設為 `image: null`，避免重訪時仍顯示屍體握劍的矛盾。
- **畫面主體**：靠牆坐倒的古代守衛枯骨，手中仍握著一把布滿鐵鏽的無裝飾直劍。
- **建築與環境細節**：昏暗石牆牆角、碎裂石磚、薄薄灰燼覆蓋遺骸。
- **人物或物品細節**：直劍具備**內彎劍鍔**與**劍脊處一道細微淡金燒灼痕**（與第四、三章黑焰鍛劍呼應），無華麗寶石裝飾。
- **光線及氣氛**：側方微弱賜福餘光斜照劍身與枯骨，沉靜肅穆。
- **不應出現的元素**：血腥內臟誇張描寫、發光神劍、文字。
- **需要參考的既有圖片**：`ch1_awakening_hall.webp`、既有 `./images/grace.jpg`。
- **可共用此圖片的其他節點**：無。
- **中文生成提示詞**：原創暗黑奇幻概念美術，昏暗石牆角落一具靠牆的古代守衛枯骨遺骸，枯手緊握一把無裝飾的生鏽直劍，直劍具有微內彎劍鍔，劍脊處隱約留有一道淡金燒灼痕跡，身旁覆蓋灰燼，寫實油畫質感，低彩度冷灰與鏽鐵色調，16:9。
- **英文生成提示詞**：Original dark fantasy concept art, skeletal remains of an ancient castle guard slumped against a damp stone wall corner, bony fingers gripping a plain rusted straight sword with a subtly inward-curved crossguard and a faint pale-gold scorch mark along the blade ridge, dust and ash, dim side light, realistic oil painting, muted iron and slate tones, no text, 16:9.
- **優先級**：P1｜**狀態**：已整合（全章節批次；1536×864 WebP）

#### IMG-04｜深淵長廊・守靈犬
- **所屬章節**：第一章
- **實際場景 ID**：`corridor`（戰前及戰鬥中）
- **場景名稱**：深淵長廊（守靈犬遭遇）
- **預定檔名與路徑**：`./images/ch1_guardian_hound.webp`
- **對應劇情文字摘要**：「長廊盡頭，一隻身形扭曲的『守靈犬』發出低吼，擋住了去路。牠的雙眼透著猩紅的兇光。」
- **觸發條件及劇情狀態**：`!hasCompletedEvent('boss:guardian_hound:defeated')`，取代目前缺失的 `./images/beast.png`。
- **畫面主體**：狹長幽暗的石造長廊深處，一頭身形扭曲枯瘦、被詛咒侵蝕的石像／骸骨獵犬低伏咆哮，雙眼透出暗紅微光。
- **建築與環境細節**：長廊兩側粗獷石壁、拱門盡頭隱約可見厚重的青銅大門輪廓。
- **人物或物品細節**：守靈犬肌骨糾結、毛皮與灰石焦痕混雜，比例寫實駭人但不誇張卡通化。
- **光線及氣氛**：壓迫感強烈的縱深構圖，自然天光幾乎斷絕，僅靠牆面一兩支將熄未熄的**古老魔法黑焰火把**（低調暗紅炭邊包裹微黑焰心）、獸瞳猩紅微光與遠處門縫冷光照亮長廊。
- **不應出現的元素**：UI 血條、動漫獸耳、過大光效、文字。
- **需要參考的既有圖片**：`ch1_awakening_hall.webp`。
- **可共用此圖片的其他節點**：守靈犬戰鬥畫面共用。
- **中文生成提示詞**：原創暗黑奇幻概念美術，幽暗狹長的古代石造長廊深處，一頭身形扭曲枯瘦的受詛咒守靈犬低伏擋路，毛皮焦黑沾滿灰石傷痕，雙眼透出微弱猩紅兇光，後方陰影中隱約可見沉重青銅大門，寫實油畫質感，壓迫感與低彩度炭黑色調，無文字，16:9。
- **英文生成提示詞**：Original dark fantasy concept art, deep perspective of a narrow gloomy stone corridor, a twisted gaunt cursed guardian hound crouching aggressively in the middle path with charred fur and faint crimson glowing eyes, heavy bronze gate dimly visible in the shadow behind it, realistic oil painting texture, oppressive desaturated charcoal and dark bronze palette, no text, 16:9.
- **優先級**：P0｜**狀態**：已整合（第一批；1536×864 WebP）

#### IMG-05｜戰後的深淵長廊與守衛遺骸
- **所屬章節**：第一章
- **實際場景 ID**：`corridor`（`afterDefeat`）
- **場景名稱**：深淵長廊（戰後）
- **預定檔名與路徑**：`./images/ch1_corridor_cleared.webp`
- **對應劇情文字摘要**：「深淵長廊一片寂靜。守靈犬已不復存在，石板上只剩乾涸的黑血與戰鬥留下的痕跡。」
- **觸發條件及劇情狀態**：`hasCompletedEvent('boss:guardian_hound:defeated')` 時切換顯示。
- **畫面主體**：同一條深淵長廊恢復寂靜，守靈犬已消失，石板上留有乾涸黑血與抓痕，盡頭青銅門已暢通。畫面不直接繪製靠牆盾牌本體，以避免玩家取得 `old_royal_shield` 後重訪長廊產生道具穿幫矛盾。
- **建築與環境細節**：保持與 `IMG-04` 一致的長廊拱門與盡頭青銅門。
- **人物或物品細節**：僅留戰鬥痕跡與遠處青銅門，不繪製可拾取之盾牌。
- **光線及氣氛**：冷清寂靜的微光，戰鬥結束後的餘韻。
- **不應出現的元素**：守靈犬活體、靠牆可拾取的盾牌、文字、亮閃特效。
- **需要參考的既有圖片**：`ch1_guardian_hound.webp`（完全一致的長廊結構）。
- **可共用此圖片的其他節點**：`win`（擊敗守靈犬結算畫面）。
- **中文生成提示詞**：原創暗黑奇幻概念美術，與前一張相同格局的幽暗石造長廊，戰鬥已結束，守靈犬不復存在，石板地面留有乾涸黑血與劍痕，盡頭青銅門清晰可見且道路暢通，無武器或盾牌遺留於牆邊，寫實油畫質感，冷灰低彩度，無文字，16:9。
- **英文生成提示詞**：Original dark fantasy concept art, same narrow stone corridor as before now completely silent and empty of the hound, dried dark blood and blade gouges on the flagstones, clear path leading to the heavy bronze door ahead, no weapons or shields resting by the wall, realistic oil painting, cold muted slate tones, no text, 16:9.
- **優先級**：P1｜**狀態**：已整合（第一批；1536×864 WebP）

---

### 第二章：被抹去的王朝（4 張）

#### IMG-06｜青銅大門開啟
- **所屬章節**：第二章
- **實際場景 ID**：`open_gate`
- **場景名稱**：青銅大門
- **預定檔名與路徑**：`./images/ch2_bronze_gate.webp`
- **對應劇情文字摘要**：「地下室鑰匙在鏽蝕的鎖孔中轉動，沉重的青銅大門緩緩推開。門後是一道通往地底深處的石階，潮濕的灰燼氣息與微弱的黑焰餘溫撲面而來。」
- **觸發條件及劇情狀態**：持有 `gate_key` 開啟青銅大門後顯示。
- **畫面主體**：半推開的巨型青銅雙開大門，露出門後盤旋向下的幽深地下石階。
- **建築與環境細節**：鏽綠與炭黑交錯的青銅浮雕門板、潮濕石階與飄散的微弱灰燼。
- **人物或物品細節**：無人物，僅大門與向下的階梯。
- **光線及氣氛**：冷冽微光從門縫落向階梯深處，深處隱含極淡的餘燼暖意。
- **不應出現的元素**：文字、明亮燈籠、現代鎖具。
- **需要參考的既有圖片**：`ch1_corridor_cleared.webp`。
- **可共用此圖片的其他節點**：無。
- **中文生成提示詞**：原創暗黑奇幻概念美術，沉重鏽蝕的巨大青銅雙開門緩緩推開一條縫隙，門後露出通往地底深處的潮濕石階，微弱灰燼氣息從階梯下方浮起，寫實油畫質感，青銅鏽暗綠與深灰炭黑色調，幽深神秘，無人物與文字，16:9。
- **英文生成提示詞**：Original dark fantasy concept art, massive oxidized bronze double doors pushed partway open, revealing worn damp stone stairs descending into a dark subterranean depth, subtle drifting ash and faint ember warmth rising from below, realistic oil painting texture, dark bronze patina and charcoal slate palette, no characters, no text, 16:9.
- **優先級**：P1｜**狀態**：已整合（第一批；1536×864 WebP）

#### IMG-07｜王族墓室
- **所屬章節**：第二章
- **實際場景 ID**：`royal_crypt`
- **場景名稱**：王族墓室
- **預定檔名與路徑**：`./images/ch2_royal_crypt.webp`
- **對應劇情文字摘要**：「冰冷的地下穹頂下排列著無數石棺。牆面刻有古老的黑焰徽紋，卻處處可見後來被人強行鑿毀與塗改的痕跡。」
- **觸發條件及劇情狀態**：進入 `royal_crypt` 及其內部探索子節點。
- **畫面主體**：莊嚴而陰冷的地下石造穹頂墓室，成排古舊石棺與遭人蓄意鑿毀姓名的石碑、燒毀的木製文書架殘骸。
- **建築與環境細節**：牆面保留古老**銀灰火焰與暗金日輪交疊**的雙族徽記殘雕，其中火焰紋樣多處可見後世鑿刀刮除痕跡。
- **人物或物品細節**：石碑鑿痕明顯，角落有焦黑傾倒的文書架。
- **光線及氣氛**：**完全無自然光**的地底空間，僅靠牆柱上零星長明的**古老魔法黑焰火把**（低調暗紅炭邊與微黑焰心）以及遠方通路透出的一點微弱金光照明，幽深肅穆。
- **不應出現的元素**：清楚可讀的現代文字、完好無損的新墓碑。
- **需要參考的既有圖片**：`ch2_bronze_gate.webp`。
- **可共用此圖片的其他節點**：`crypt_inscription`、`crypt_archive`。
- **中文生成提示詞**：原創暗黑奇幻概念美術，地下王族穹頂墓室，排列整齊的風化石棺、一面遭利器鑿毀姓名與塗改的石碑，角落有燒焦傾倒的木質文書架，石牆上殘留銀灰火焰與暗金日輪交疊的古老徽記雕刻與被刮除的痕跡，深處透出微弱金光，寫實油畫質感，冷灰與炭黑色調，16:9。
- **英文生成提示詞**：Original dark fantasy concept art, subterranean royal crypt beneath vaulted stone arches, rows of weathered stone sarcophagi, a defaced stone stele with names chiseled away, charred collapsed wooden archive shelves in the corner, ancient carved reliefs of an intertwined silver-gray flame and tarnished dark-gold sun ring scarred by deliberate chiseling, faint distant golden shimmer, realistic oil painting, cold gray and ash palette, no readable text, 16:9.
- **優先級**：P0｜**狀態**：已整合（第一批；1536×864 WebP）

#### IMG-08｜地底祭壇
- **所屬章節**：第二章
- **實際場景 ID**：`grace_2`
- **場景名稱**：地底祭壇
- **預定檔名與路徑**：`./images/ch2_underground_altar.webp`
- **對應劇情文字摘要**：「中央盛放黑焰的石盆早已熄滅，石盆旁卻另行立起了一座黃金律法的賜福。陰影中的石柱旁，一名雙眼纏著灰布的老騎士靜靜駐足。」
- **觸發條件及劇情狀態**：進入 `grace_2` 或在祭壇旁與封印門互動。
- **畫面主體**：荒廢祭壇中央熄滅冷卻的黑焰石盆，以及旁邊後來增設的微弱黃金賜福微光；遠處石柱陰影中有老騎士模糊靜立身影，盡頭是一道緊閉的封印石門。
- **建築與環境細節**：雙層歷史疊加痕跡——舊黑焰石壇與新立的黃金賜福形成克制對比。
- **人物或物品細節**：石柱旁老騎士僅作遠景剪影（雙眼纏灰布），不搶主視覺。
- **光線及氣氛**：灰冷石室與一縷溫潤賜福微光，安靜而帶有歷史傷痕。
- **不應出現的元素**：熾熱燃燒的大火盆、誇張金色光柱。
- **需要參考的既有圖片**：`ch2_royal_crypt.webp`、`images/grace.jpg`。
- **可共用此圖片的其他節點**：`oath_corridor_door`。
- **中文生成提示詞**：原創暗黑奇幻概念美術，王族墓室深處的荒廢地底祭壇，中央巨大黑焰石盆早已熄滅只餘冷灰，石盆旁另立一縷微弱柔和的金色賜福光芒，遠處石柱陰影中隱約站著一名雙眼纏灰布的老騎士剪影，盡頭有刻紋封印石門，寫實油畫質感，16:9。
- **英文生成提示詞**：Original dark fantasy concept art, abandoned subterranean altar deep in the royal crypt, a cold extinguished black-flame stone brazier in the center with a small gentle golden grace light beside it, silhouette of an old blindfolded knight resting in the shadow of a stone pillar in the background, a sealed carved stone door at the far end, realistic oil painting, restrained dark fantasy tones, no text, 16:9.
- **優先級**：P0｜**狀態**：已整合（全章節批次；1536×864 WebP）

#### IMG-09｜守誓騎士・洛斯
- **所屬章節**：第二章（跨第三、四章對話共用）
- **實際場景 ID**：`npc_loth`
- **場景名稱**：守誓騎士・洛斯
- **預定檔名與路徑**：`./images/ch2_npc_loth.webp`
- **對應劇情文字摘要**：「洛斯：『失明的雙眼雖看不見光，卻仍記得舊日誓言的重量。』」
- **觸發條件及劇情狀態**：與守誓騎士・洛斯交談時顯示。
- **畫面主體**：中近景人物構圖——年邁但肩背仍直的守誓老騎士洛斯倚在祭壇石柱旁，雙眼纏繞灰舊亞麻布。
- **建築與環境細節**：背後為地底祭壇石柱與微弱賜福餘光。
- **人物或物品細節**：身穿磨損褪色的深灰暗鐵殘甲，無華麗披風，手扶石柱或舊劍柄，神情克制沉靜。
- **光線及氣氛**：柔和側逆光勾勒出布條與殘甲邊緣，歷史感與滄桑感濃厚。
- **不應出現的元素**：現代繃帶、發光義眼、誇張肩甲、動漫美型臉。
- **需要參考的既有圖片**：`ch2_underground_altar.webp`。
- **可共用此圖片的其他節點**：`npc_loth_castle`、`npc_loth_order`、`npc_loth_pendant`、`npc_loth_edict`、`npc_loth_seal`、`npc_loth_queens`、`npc_loth_burning_court`、`npc_loth_city_fall`。
- **中文生成提示詞**：原創暗黑奇幻概念美術，中近景人物描繪，年邁的古代守誓騎士洛斯倚靠在地下祭壇石柱陰影中，雙眼纏繞粗糙灰舊亞麻布條，身穿磨損暗鐵殘甲與褪色布衣，寫實比例與滄桑面容，背景微弱賜福側光照亮盔甲邊緣，油畫質感，低彩度，無文字，16:9。
- **英文生成提示詞**：Original dark fantasy concept art, medium portrait of aging oathkeeper knight Loth leaning against a subterranean stone pillar, weathered face with worn gray linen blindfold over his eyes, battered dark iron armor and faded cloth, restrained realistic proportions, subtle side rim light from a distant faint grace, oil painting texture, muted dark palette, no text, 16:9.
- **優先級**：P1｜**狀態**：已整合（全章節批次；1536×864 WebP）

---

### 第三章：兩位女王（5 張）

#### IMG-10｜誓言迴廊
- **所屬章節**：第三章
- **實際場景 ID**：`oath_corridor`
- **場景名稱**：誓言迴廊
- **預定檔名與路徑**：`./images/ch3_oath_corridor.webp`
- **對應劇情文字摘要**：「兩側石壁的雕刻一層疊著一層，古老的雙重徽紋旁，覆刻的黃金線條已經剝落。幾處徽記被人刻意刮去，細碎的金箔卻仍卡在鑿痕裡。」
- **觸發條件及劇情狀態**：開啟封印門後進入誓言迴廊探索。
- **畫面主體**：深邃莊嚴的地下石造迴廊，兩側牆面佈滿層疊覆刻的石雕與剝落金箔；中央小祭壇上放置一枚褪金信物凹槽。
- **建築與環境細節**：可見早期**銀灰火焰與暗金日輪交疊**的雙族徽記被後世金箔線條覆蓋又再度剝落的雙層歷史痕跡。
- **人物或物品細節**：迴廊中段小祭壇整潔無神像。
- **光線及氣氛**：**完全無自然光**，依靠石壁上微弱的古老黑焰壁燈與暗金剝落反光照亮浮雕鑿痕，冷風穿過長廊，神祕而莊嚴。
- **不應出現的元素**：完好金色大殿、現代地板、文字。
- **需要參考的既有圖片**：`ch2_underground_altar.webp`。
- **可共用此圖片的其他節點**：`oath_token_altar`。
- **中文生成提示詞**：原創暗黑奇幻概念美術，王城深處幽深的古代石造誓言迴廊，兩側石壁刻有層層疊加的銀灰火焰與暗金日輪交疊徽記雕刻，覆刻的暗金線條已斑駁剝落，細碎金箔卡在鑿痕中，中央有一座無神像的小型石祭壇，冷風與微光穿過長廊，寫實油畫質感，16:9。
- **英文生成提示詞**：Original dark fantasy concept art, deep ancient stone oath corridor, carved stone walls showing overlapping layers of intertwined silver-gray flame and tarnished dark-gold sun ring reliefs with flaking muted gold leaf caught in chisel marks, a small unadorned stone altar in the foreground, cold draft and dim ambient light, realistic oil painting, desaturated stone and faded gold palette, no text, 16:9.
- **優先級**：P0｜**狀態**：已整合（全章節批次；1536×864 WebP）

#### IMG-11｜雙王石壁與破碎神諭碑
- **所屬章節**：第三章
- **實際場景 ID**：`twin_queens_mural`
- **場景名稱**：雙王石壁與神諭碑
- **預定檔名與路徑**：`./images/ch3_mural_and_oracle.webp`
- **對應劇情文字摘要**：「石壁上，兩名女子並肩站在同一座庭門前。她們的面孔都被刮毀，只餘衣襟上兩枚不同的古老徽記。」
- **觸發條件及劇情狀態**：調查迴廊內的雙王石壁或破碎神諭碑。
- **畫面主體**：特寫構圖的古老浮雕石壁：兩名並肩女子浮雕（面孔已被刻意刮毀，衣襟分別保留**銀灰火焰**與**暗金日輪**徽記，手臂彼此靠近），旁側立著一道出現裂痕的金色神諭石碑。
- **建築與環境細節**：石壁與碑側留有細刃補刻的刮痕。
- **人物或物品細節**：兩人面容必須是「被刮毀的空白石面」，切忌畫出清晰現代人臉。
- **光線及氣氛**：低斜側光凸顯浮雕鑿痕與裂紋的歷史感。
- **不應出現的元素**：清晰可辨的漢字／英文字母、完整無損的人臉浮雕。
- **需要參考的既有圖片**：`ch3_oath_corridor.webp`。
- **可共用此圖片的其他節點**：`broken_oracle`。
- **中文生成提示詞**：原創暗黑奇幻概念美術，迴廊石壁浮雕特寫，兩名古代女子並肩站在庭門前的石刻浮雕，她們的臉部已被利器徹底刮毀成粗糙石面，衣襟各自留有銀灰火焰與暗金日輪的古老家族徽記且手臂靠近，旁側有一塊裂開的褪色暗金神諭石碑，側光凸顯鑿痕，寫實油畫質感，16:9。
- **英文生成提示詞**：Original dark fantasy concept art, close view of an ancient stone relief mural in a dark corridor depicting two royal women standing side by side before a courtyard gate, their faces deliberately chiseled off into rough blank stone while their robes retain distinct silver-gray flame and tarnished dark-gold sun ring crests and their hands rest near each other, a cracked tarnished-gold oracle stele beside it, raking side light, realistic oil painting, no readable text, 16:9.
- **優先級**：P1｜**狀態**：新修正版已檢視；鼻口仍可辨認，依使用者指示忽略並保留文字備援

#### IMG-12｜和平時期的石庭（記憶）
- **所屬章節**：第三章（記憶場景）
- **實際場景 ID**：`memory_stone_court`（含 `memorySession.stage === 'peace'`）
- **場景名稱**：和平石庭
- **預定檔名與路徑**：`./images/ch3_stone_court_peace.webp`
- **對應劇情文字摘要**：「完好的石庭沐在日光裡，兩名年輕女子並肩低語。一人把雙族信物放在另一人掌中，沒有戒備。庭門旁，一面完整古盾映出兩枚相扣的家徽。」
- **觸發條件及劇情狀態**：閱讀 `faded_oath_token` 後進入石庭記憶（和平階段）。
- **畫面主體**：潔白完好的古典石造庭院與圓拱廊道，兩名年輕女子並肩坐在庭中矮階上低語交談（側影／背影，不過度特寫五官），庭門旁靠放著一面**完好無損的雙族盟誓古盾（銀灰火焰與暗金日輪交疊徽記）**。
- **建築與環境細節**：與 `IMG-13` 完全相同的石廊拱門、石柱排列與矮階格局，但建築完整無損。
- **人物或物品細節**：一名女子深色長袍帶**銀灰火焰**暗紋，另一人素雅淺袍帶**暗金日輪**邊飾；盾牌完好閃著溫潤鐵光。
- **光線及氣氛**：**暖色柔和自然日光**穿透石廊，安靜、清朗、尚未染上戰火。
- **不應出現的元素**：火焰、濃煙、血跡、現代服飾。
- **需要參考的既有圖片**：無（建立石庭基準建築格局，供 `IMG-13` 嚴格對照）。
- **可共用此圖片的其他節點**：`memorySession.stage === 'peace'`。
- **中文生成提示詞**：原創暗黑奇幻概念美術，和平時期的古老王城潔白石庭，陽光溫柔穿過完好無損的古典石廊拱門與石柱，兩名年輕女子並肩坐在庭中矮階上輕聲交談（克制側影），一人深色長袍帶銀灰火焰暗紋、一人淺色長袍帶暗金日輪邊飾，庭門旁靠放一面完好刻有銀灰火焰與暗金日輪交疊徽記的古盾，暖色自然日光，細膩油畫質感，無文字，16:9。
- **英文生成提示詞**：Original dark fantasy concept art, peaceful era of the royal stone courtyard bathed in warm natural sunlight streaming through intact classical stone archways and pillars, two young women seated side by side on low stone steps in quiet conversation shown in restrained side-back silhouette, one in dark robes with subtle silver-gray flame trim and one in pale robes with muted dark-gold sun ring trim, an undamaged round iron shield bearing an intertwined silver-gray flame and dark-gold sun ring crest resting by the gate, realistic oil painting, serene warm daylight, no text, 16:9.
- **優先級**：P0｜**狀態**：已整合（全章節批次；1536×864 WebP）

#### IMG-13｜燃燒的石庭與黃金軍先鋒（記憶戰鬥）
- **所屬章節**：第三章（記憶戰鬥）
- **實際場景 ID**：`memorySession.stage === 'fire'`（含 `vanguard` 戰鬥中）
- **場景名稱**：戰火中的石庭
- **預定檔名與路徑**：`./images/ch3_stone_court_burning.webp`
- **對應劇情文字摘要**：「你低頭，看見自己握著一把完好精良的王城長劍。黑焰沿著劍脊無聲流動……石庭另一端，黃金軍先鋒拖著長兵逼近，火焰已封住你身後的廊柱。」
- **觸發條件及劇情狀態**：僅限在石庭記憶追隨火光進入戰火階段（`fire`）與迎戰黃金軍先鋒（`vanguard`）時顯示；戰勝後的 `won` 與 `recap` 階段於整合時改為隱藏或清除敵人逼近圖，避免已擊敗敵人仍持械逼近的矛盾。
- **畫面主體**：**同一座石庭**陷入戰火與濃煙，廊柱焦黑斷裂；石庭對面一名身披暗金戰甲的「黃金軍先鋒」持長柄武器逼近；前景邊緣可見舉起的**完好黑焰鍛劍（內彎劍鍔、劍脊微暗黑焰）**與**完整雙族盟誓盾（銀灰火焰與暗金日輪交疊徽記）**。
- **建築與環境細節**：保留 `IMG-12` 相同的石廊拱門與矮階位置，加入燃燒木架、碎石與煙塵。
- **人物或物品細節**：先鋒盔甲寫實厚重不浮誇；前景長劍與盾牌形狀須呼應第一章的 `rusted_sword` 與 `old_royal_shield`。
- **光線及氣氛**：橘紅火光與刺目金輝在濃煙中交錯，緊迫肅殺。
- **不應出現的元素**：UI 介面、浮誇光翼、卡通火焰。
- **需要參考的既有圖片**：**必須參考 `ch3_stone_court_peace.webp`**（保持石庭格局一致）、`ch1_fallen_guard_sword.webp`、`art/sources/initial-scenes/Gemini_Generated_Image_6ba241d568d3aff0.jpeg`（REF-SHIELD-01；盾型待確認）。
- **可共用此圖片的其他節點**：無（限 `fire` 與 `vanguard` 戰鬥中使用）。
- **中文生成提示詞**：原創暗黑奇幻概念美術，與和平石庭完全相同的石造庭院建築格局，此刻卻被戰火與濃煙吞沒，廊柱焦黑碎裂，庭院對面一名身穿厚重暗金甲冑的黃金軍先鋒拖著長柄武器逼近，畫面前景邊緣隱約可見握持中的完好黑焰鍛劍（內彎劍鍔）與刻有銀灰火焰和暗金日輪交疊徽記的圓盾，火光與煙塵交錯，寫實油畫質感，無文字，16:9。
- **英文生成提示詞**：Original dark fantasy concept art, exact same stone courtyard architecture as the peaceful courtyard now engulfed in fire, smoke, and shattered pillars, an armored Golden Vanguard soldier in heavy muted gold-plate advancing with a polearm from across the burning yard, subtle foreground edge showing an intact forged sword with inward-curved crossguard and faint dark flame along the ridge alongside a round shield bearing the intertwined silver-gray flame and dark-gold sun ring crest, realistic oil painting, dramatic firelight and ash, no text, 16:9.
- **優先級**：P0｜**狀態**：已整合（全章節批次；1536×864 WebP）

#### IMG-14｜戰爭紀念廳門前
- **所屬章節**：第三章（轉入第四章門扉）
- **實際場景 ID**：`war_memorial_gate`
- **場景名稱**：戰爭紀念廳門前
- **預定檔名與路徑**：`./images/ch3_war_memorial_gate.webp`
- **對應劇情文字摘要**：「迴廊盡頭的重門緊緊閉合，黑焰灼燒的痕跡穿過兩族曾經並立的徽紋。門旁散落著未刻完姓名的紀念石。」
- **觸發條件及劇情狀態**：取得迴廊線索後抵達重門前。
- **畫面主體**：高大厚重的石銅雙開重門，門扉中央**銀灰火焰與暗金日輪交疊**的雙族徽紋被一道焦黑焰痕貫穿；門階旁散落幾塊只刻了一半的無名紀念石。
- **建築與環境細節**：焦黑牆痕與冷灰石階。
- **人物或物品細節**：門上黑焰灼痕呈現低調暗紅焦碳感，未開門前顯得沉重封閉。
- **光線及氣氛**：幽暗冷光與門縫極細微的暗火反光。
- **不應出現的元素**：文字、明亮魔法陣。
- **需要參考的既有圖片**：`ch3_oath_corridor.webp`。
- **可共用此圖片的其他節點**：無。
- **中文生成提示詞**：原創暗黑奇幻概念美術，幽深迴廊盡頭一扇緊閉的巨大石銅重門，門扉上並列著兩族古老徽記卻被一道黑色焦灼火痕貫穿，門前石階散落著未刻完姓名的殘破紀念石塊，寫實油畫質感，低彩度炭黑與冷灰石色，16:9。
- **英文生成提示詞**：Original dark fantasy concept art, massive sealed stone-and-bronze gate at the end of a dark corridor, twin royal crests on the doors scarred across by a black-flame burn mark, unfinished nameless memorial stones scattered along the threshold, realistic oil painting, cold muted slate and soot tones, no readable text, 16:9.
- **優先級**：P1｜**狀態**：已整合（全章節批次；1536×864 WebP）

---

### 第四章：王城的最後一日（4 張）

#### IMG-15｜戰爭紀念廳
- **所屬章節**：第四章
- **實際場景 ID**：`war_memorial_hall`
- **場景名稱**：戰爭紀念廳
- **預定檔名與路徑**：`./images/ch4_war_memorial_hall.webp`
- **對應劇情文字摘要**：「整齊的新石砌在舊牆上，將一道道黑焰裂痕遮進牆縫。廳中央的征服碑覆著金箔，碑後卻有守衛用短劍刻下的細字。北側的禁衛軍文書室半掩著門，灰燼從門檻下緩緩流出。」
- **觸發條件及劇情狀態**：進入戰爭紀念廳及其分支調查。
- **畫面主體**：寬闊嚴肅的紀念大廳，新砌的整齊石牆勉強遮蓋底層裂痕，中央矗立覆著金箔的征服方尖碑；側面半掩的文書室門檻正流出灰燼。
- **建築與環境細節**：新石與舊牆交界處刻意保留的接縫，旁側倒塌的矛架與無徽記殘旗。
- **人物或物品細節**：無人物，強調「被改寫的官方歷史」與「牆後殘存的真相」對比。
- **光線及氣氛**：冷硬高窗灰光斜落金箔碑面，顯得冰冷而不真實。
- **不應出現的元素**：清晰可讀碑文文字、華麗雕像。
- **需要參考的既有圖片**：`ch3_war_memorial_gate.webp`。
- **可共用此圖片的其他節點**：`conquest_stele`、`guard_war_record`、`royal_guard_archive`、`city_fall_return`。
- **中文生成提示詞**：原創暗黑奇幻概念美術，古代王城戰爭紀念廳內部，整齊的新砌石牆覆蓋著底層焦黑裂縫，大廳中央矗立一座覆有薄金箔的冷硬征服紀念碑，側旁半掩著一扇禁衛軍文書室石門，門檻下流出細碎灰燼與垂落的無徽殘旗，冷冽高窗天光，寫實油畫質感，16:9。
- **英文生成提示詞**：Original dark fantasy concept art, interior of a solemn war memorial hall, newly laid smooth stone masonry covering older scorched cracks beneath, a cold gold-leafed conquest obelisk in the center, a half-open archive doorway to the side with ash spilling over the threshold and a faded crestless banner, cold shaft of overcast light, realistic oil painting, no readable text, 16:9.
- **優先級**：P1｜**狀態**：已整合（最終補圖；1536×864 WebP）

#### IMG-16｜王城陷落・窄門撤離（記憶）
- **所屬章節**：第四章（記憶場景）
- **實際場景 ID**：`memory_city_fall`
- **場景名稱**：王城陷落・窄門
- **預定檔名與路徑**：`./images/ch4_city_fall_narrow_gate.webp`
- **對應劇情文字摘要**：「遠處城牆從中折斷，黃金軍的旗幟越過守軍最後的盾列……就在窄門旁，一名受傷的守衛被坍塌石柱壓住。他認出你的盾，伸出沾滿灰的手。火正沿著散落的紙頁爬近。」
- **觸發條件及劇情狀態**：閱讀 `last_oath_order` 後重返王城陷落記憶。
- **畫面主體**：崩塌的城牆與混亂窄門通道，遠方黃金軍旗幟在火煙中推進；近處窄門石柱壓住一名伸手求援的受傷守衛，地上散落著正被火舌舔舐的王族文書卷束。
- **建築與環境細節**：傾頹石門、燃燒的黑焰王族旗幟與漫天飛舞的火灰。
- **人物或物品細節**：受傷守衛伸出沾灰的手（不過度血腥），卷束紙頁邊緣起火。
- **光線及氣氛**：劇烈火光、濃煙與末日般的暮色。
- **不應出現的元素**：現代消防或誇張爆炸特效、文字。
- **需要參考的既有圖片**：`ch3_stone_court_burning.webp`。
- **可共用此圖片的其他節點**：`memory_fall_aftermath`。
- **中文生成提示詞**：原創暗黑奇幻概念美術，王城陷落當日的窄門撤離現場，遠方城牆折斷且黃金軍旗幟在濃煙與火光中逼近，近處一名受傷王城守衛被倒塌石柱壓住、向通道伸出沾滿灰燼的手，地面散落著邊緣正被火舌引燃的成束羊皮紙文書，悲壯緊迫的火光與煙塵，寫實油畫質感，16:9。
- **英文生成提示詞**：Original dark fantasy concept art, chaotic narrow gate during the fall of the royal city, shattered city walls and Golden Army banners advancing through smoke in the distance, in the foreground a wounded castle guard pinned beneath a fallen stone pillar reaching out an ash-covered hand while bound parchment documents catch fire on the ground beside him, intense firelight and falling embers, realistic oil painting, no text, 16:9.
- **優先級**：P0｜**狀態**：已整合（全章節批次；1536×864 WebP）

#### IMG-17｜破碎王座・兩位女王最後相見（記憶）
- **所屬章節**：第四章（記憶場景）
- **實際場景 ID**：`memory_broken_throne`
- **場景名稱**：破碎王座與殘火託付
- **預定檔名與路徑**：`./images/ch4_broken_throne_queens.webp`
- **對應劇情文字摘要**：「王座前，宵眼女王的長刃斷成兩截……瑪莉卡踏進滿地碎石，在曾經的友人面前停下……宵眼女王主動攤開掌心，將殘存黑焰從傷口引出。」
- **觸發條件及劇情狀態**：穿過側門進入破碎王座廳記憶，見證兩位女王最後對話與黑焰託付。
- **畫面主體**：從斷裂石柱後方窺視的構圖（守誓者視角）——碎裂的王座前，重傷倒坐的宵眼女王身旁橫著斷裂長刃，瑪莉卡蹲下身伸手停在她掌心間那縷微弱搖曳的黑焰殘火邊緣。
- **建築與環境細節**：崩毀的王座高台、滿地碎石與屋頂飄落的微灰。
- **人物或物品細節**：延續 `IMG-12` 兩名女子的服飾輪廓（深色長袍帶銀灰火焰紋與淺色長袍帶暗金日輪邊），保持剪影／側背影的克制處理；黑焰是一縷極細弱卻未熄滅的暗紅白邊餘火。
- **光線及氣氛**：灰暗廢墟中唯獨兩人掌間的殘火照亮衣襟上的兩枚家徽，悲傷而靜謐。
- **不應出現的元素**：誇張魔法爆發、華麗特效、明確五官特寫、文字。
- **需要參考的既有圖片**：`ch3_stone_court_peace.webp`（兩位女王服飾與氣質延續）。
- **可共用此圖片的其他節點**：`memory_queens_last_words`、`memory_blackflame_bequest`。
- **中文生成提示詞**：原創暗黑奇幻概念美術，從斷裂石柱後方窺視的破碎王座廳，碎石滿地與斷裂長刃橫陳，重傷的深色長袍女王倒坐於空王座前，另一名淺色金邊長袍女子蹲在她的面前，兩人掌心之間漂浮著一縷極微弱卻未熄滅的黑焰殘火，微光僅照亮彼此衣襟與飄落灰塵，悲傷克制的油畫質感，無文字，16:9。
- **英文生成提示詞**：Original dark fantasy concept art, view from behind a broken stone pillar into a ruined throne hall, shattered throne and a broken long blade among rubble, a wounded queen in dark-trimmed robes seated before the throne while another woman in pale gold-trimmed robes kneels before her, a single tiny delicate wisp of unextinguished black flame hovering softly between their palms, illuminating only their crests and falling ash, deeply restrained somber oil painting, no text, 16:9.
- **優先級**：P0｜**狀態**：已整合（全章節批次；1536×864 WebP）

#### IMG-18｜最後的封印（自願封存）
- **所屬章節**：第四章（記憶場景）
- **實際場景 ID**：`memory_last_seal`
- **場景名稱**：最後的封印
- **預定檔名與路徑**：`./images/ch4_last_seal_chamber.webp`
- **對應劇情文字摘要**：「洛斯把封存記錄的石匣推入牆後，又依你的請求在護符與石臺之間刻下封印。你清醒地看著他完成最後一筆，隨後自行放下盾，躺進無光的石室。」
- **觸發條件及劇情狀態**：見證守誓者將記憶與文書一同封存的片段。
- **畫面主體**：狹小幽暗的地下封存石室，石壁暗格石匣已封上，石臺旁靠放著**銀灰火焰與暗金日輪交疊徽記圓盾**與護符；畫面保留洛斯刻畫封印線的背影／剪影與靜默石臺。
- **建築與環境細節**：粗糙冷硬的封存石室，刻有細微封印紋路的石臺。
- **人物或物品細節**：護符與圓盾輪廓呼應第一章開局物品。
- **光線及氣氛**：極微弱的油燈或殘火即將熄滅，沉入漫長睡眠的靜止感。
- **不應出現的元素**：發光魔法符文陣、文字。
- **需要參考的既有圖片**：`ch2_npc_loth.webp`、`art/sources/initial-scenes/Gemini_Generated_Image_6ba241d568d3aff0.jpeg`（REF-SHIELD-01；盾型待確認）。
- **可共用此圖片的其他節點**：`memory_seal_awakening`。
- **中文生成提示詞**：原創暗黑奇幻概念美術，狹小無光的地下封存石室，老騎士洛斯的背影正將一隻石匣推入牆後暗格，石臺上放置一枚護符與一面靠牆的雙族徽記圓盾，微弱將熄的燭火在冷石室中投下長影，沉靜告別的氛圍，寫實油畫質感，16:9。
- **英文生成提示詞**：Original dark fantasy concept art, small lightless underground sealing chamber, back silhouette of knight Loth pushing a stone coffer into a hidden wall recess, a small pendant on a stone slab beside a round twin-crest shield leaning against the wall, a single dying candle casting long quiet shadows, solemn stillness, realistic oil painting, no text, 16:9.
- **優先級**：P1｜**狀態**：已整合（全章節批次；1536×864 WebP）

---

### 第五章：未熄的黑焰與結局（4 張）

#### IMG-19｜舊王座前庭・黑焰禁衛長・維爾薩
- **所屬章節**：第五章
- **實際場景 ID**：`final_throne_approach` / `captain_encounter`（戰前與戰鬥中）
- **場景名稱**：黑焰禁衛長・維爾薩
- **預定檔名與路徑**：`./images/ch5_captain_vaeltha.webp`
- **對應劇情文字摘要**：「空甲沿著前庭排成最後一道盾列，只有王座門前仍站著一個人。他的披風早已化作灰，甲縫裡的火卻替他守住了輪廓。」
- **觸發條件及劇情狀態**：進入舊王座前庭及迎戰最終 Boss「黑焰禁衛長・維爾薩」。
- **畫面主體**：舊王座前庭門前，兩側排滿空洞的古代騎士空甲盾列，中央門前矗立著高大沉重的「黑焰禁衛長・維爾薩」，手持黑焰長劍阻攔去路。
- **建築與環境細節**：牆面被黑焰燻黑的巨大拱門與遭刮除的王族徽記。
- **人物或物品細節**：維爾薩身穿燻黑重型板甲，披風只剩焦灰殘片，僅甲縫與劍刃間滲出低調暗紅黑焰微光，姿態威嚴悲壯而非狂暴怪物。
- **光線及氣氛**：**完全無自然光**，僅靠前庭石柱微弱黑焰壁燈與維爾薩甲縫滲出的暗沉黑焰餘燼照亮空甲盾列，終局對決的莊重張力十足。
- **不應出現的元素**：誇張大翅膀、鮮豔紫焰、UI 血條、文字。
- **需要參考的既有圖片**：`ch2_npc_loth.webp`（古代王城騎士甲冑系譜一致）。
- **可共用此圖片的其他節點**：`final_throne_approach`、`captain_training`、`captain_encounter`（戰鬥中）。
- **中文生成提示詞**：原創暗黑奇幻概念美術，舊王座前庭的宏偉石門前，兩側排列著空洞的古代騎士空甲，門前中央矗立著高大沉重的黑焰禁衛長維爾薩，身穿經火燻黑的重型鐵甲、披風已化為灰燼殘片，甲縫與手中長劍僅透出微弱克制的黑焰餘燼，莊嚴孤絕的守門姿態，寫實油畫質感，無文字，16:9。
- **英文生成提示詞**：Original dark fantasy concept art, grand stone gate of the old throne antechamber lined on both sides by hollow empty suits of ancient knight armor, standing alone before the door is Black Flame Captain Vaeltha in tall heavy soot-blackened iron plate, cloak reduced to tattered ash, only faint restrained dark-crimson embers glowing within armor seams and along his greatsword, tragic dignified guardian stance, realistic oil painting, no text, 16:9.
- **優先級**：P0｜**狀態**：已整合（全章節批次；1536×864 WebP）

#### IMG-20｜女王密藏
- **所屬章節**：第五章
- **實際場景 ID**：`queen_reliquary`
- **場景名稱**：女王密藏
- **預定檔名與路徑**：`./images/ch5_queen_reliquary.webp`
- **對應劇情文字摘要**：「密藏沒有金銀。封存裝置的薄壁裡只有殘留火光，旁邊的石匣壓著一封未曾公開的密函。」
- **觸發條件及劇情狀態**：擊敗維爾薩並聽完告別後進入女王密藏，直到讀取密函與最終抉擇前。
- **畫面主體**：潔淨卻寂靜的密室中央，一座**已經空置的薄壁黑焰封存器**（內裡僅剩餘燼與一枚細小金環），旁邊石匣上靜放著一封以黑焰封蠟封緘的私函。
- **建築與環境細節**：密室無任何金銀財寶，僅有厚重石壁與二次開啟過的封印門框。
- **人物或物品細節**：封蠟與信封上隱約可見**銀灰火焰與暗金日輪交疊**的雙族徽記，不得提前顯示梅琳娜的影像或名字。
- **光線及氣氛**：極為安靜、抽離塵世的微光，秘密終點前的沉思感。
- **不應出現的元素**：財寶堆、文字特寫、人物。
- **需要參考的既有圖片**：`ch4_broken_throne_queens.webp`。
- **可共用此圖片的其他節點**：`captain_farewell`、`blackflame_vessel`、`claim_marika_letter`、`marika_letter_1`、`marika_letter_2`、`marika_letter_3`、`final_choice`。
- **中文生成提示詞**：原創暗黑奇幻概念美術，幽靜無任何金銀財寶的王城密藏石室，中央石臺上有一具已經空置的薄壁古老封存器，器內僅餘微弱灰燼與一枚細小金環，旁邊石匣上放著一封以黑焰封蠟封緘的古老私函，靜謐柔和的微光灑落石臺，寫實油畫質感，無文字，16:9。
- **英文生成提示詞**：Original dark fantasy concept art, quiet hidden royal reliquary chamber devoid of gold or treasure, in the center sits an emptied thin-walled ancient containment vessel holding only faint ash and a tiny gold ring, beside it on a stone coffer rests an unaddressed parchment letter sealed with black-flame wax, still contemplative ambient light, realistic oil painting, no readable text, 16:9.
- **優先級**：P0｜**狀態**：已整合（全章節批次；1536×864 WebP）

#### IMG-21｜結局 A：最後的守墓人
- **所屬章節**：結局
- **實際場景 ID**：`ending_keeper`
- **場景名稱**：最後的守墓人
- **預定檔名與路徑**：`./images/ending_keeper.webp`
- **對應劇情文字摘要**：「你將密函放回封存的記錄旁，回到地下祭壇……火光照著未被改寫的名字，門外不再有人下令。你保存了歷史，也成為了歷史的一部分。」
- **觸發條件及劇情狀態**：在 `final_choice` 選擇「留下守護秘密：最後的守墓人」。
- **畫面主體**：地底祭壇的暖黃微光與平靜黑焰餘燼旁，守誓者背對鏡頭靜坐或佇立於石柱與完整保存的文書匣前，守護著不再被奪取的歷史。
- **建築與環境細節**：延續地底祭壇（`IMG-08`）的石柱與石盆，氛圍從荒廢轉為莊嚴平靜。
- **人物或物品細節**：身旁放著舊盾與未曾散失的文書卷束。
- **光線及氣氛**：沉穩溫暖的燭火與賜福微光，孤獨卻不再痛苦的歸宿。
- **不應出現的元素**：文字、悲慘屍體。
- **需要參考的既有圖片**：`ch2_underground_altar.webp`。
- **可共用此圖片的其他節點**：無。
- **中文生成提示詞**：原創暗黑奇幻概念美術，平靜莊嚴的王城地底祭壇，一名身穿舊騎士鎧甲的守誓者背影靜靜守候在石柱與封存文書的石匣旁，身旁放著古老圓盾，溫潤微弱的火光照亮石壁上未被改寫的銘文痕跡，孤獨而安詳的守望氛圍，寫實油畫質感，無文字，16:9。
- **英文生成提示詞**：Original dark fantasy concept art, peaceful solemn subterranean altar, back view of a lone armored oathkeeper keeping quiet vigil beside a sealed stone coffer of royal records and an old twin-crest shield, warm gentle ember and grace light illuminating intact carved stone walls, serene stoic solitude, realistic oil painting, no text, 16:9.
- **優先級**：P0｜**狀態**：已整合（全章節批次；1536×864 WebP）

#### IMG-22｜結局 B：黑焰的傳信者
- **所屬章節**：結局
- **實際場景 ID**：`ending_messenger`
- **場景名稱**：黑焰的傳信者
- **預定檔名與路徑**：`./images/ending_messenger.webp`
- **對應劇情文字摘要**：「你帶著瑪莉卡的密函與王族記錄踏出舊王城……王城以外的風翻動紙頁，前方還沒有她的足跡。這一次，你決定不再替任何人選擇。」
- **觸發條件及劇情狀態**：解鎖完整記憶後在 `final_choice` 選擇「帶走歷史：黑焰的傳信者」。
- **畫面主體**：旅人背影踏出荒廢王城的巨大外門，懷中抱著王族文書與密函，面對門外遼闊微亮的交界地曠野與拂動紙頁的微風。
- **建築與環境細節**：身後是陰影中的舊王城石門輪廓（呼應 `IMG-01`），前方是開闊柔和的晨曦或微陰平原遠景。
- **人物或物品細節**：人物披著風塵僕僕的舊斗篷與佩劍，紙頁一角被微風輕輕揚起；前方不畫出梅琳娜（對應「前方還沒有她的足跡」）。
- **光線及氣氛**：首次走出地下與廢墟的開闊自然天光，克制的希望與自由感。
- **不應出現的元素**：刺眼金色天堂光、梅琳娜正面立繪、文字。
- **需要參考的既有圖片**：`title_castle.webp`（王城外部色調延續）。
- **可共用此圖片的其他節點**：無。
- **中文生成提示詞**：原創暗黑奇幻概念美術，一名身穿舊騎士斗篷、懷抱古老文書與密函的旅人背影，正踏出陰暗廢棄王城的巨大石門，走向門外開闊微風吹拂的荒原遠景，身後王城隱於灰霧，前方天際透出克制柔和的晨曦微光，無人跡的自由遠方，寫實油畫質感，無文字，16:9。
- **英文生成提示詞**：Original dark fantasy concept art, back view of a cloaked oathkeeper carrying bound royal parchments and a sealed letter stepping out through a massive ruined castle gate into an open windswept highland plain, the dark cursed citadel receding into mist behind, restrained cool-warm dawn light breaking over an untrodden horizon ahead, sense of quiet freedom, realistic oil painting, no text, 16:9.
- **優先級**：P0｜**狀態**：已整合（全章節批次；1536×864 WebP）

---

## 三、分批生成計畫（Batch Plan）

| 批次 | 包含圖片（數量） | 目的與驗證重點 |
| :--- | :--- | :--- |
| **Batch 1（風格基準驗證）** | `IMG-01`（首頁）、`IMG-02`（甦醒大廳）、`IMG-04`（守靈犬）（共 3 張） | 驗證暗黑奇幻油畫質感、低彩度冷灰炭黑色調、比例與怪物寫實度；通過後鎖定為風格參考圖。 |
| **Batch 2（一、二章銜接）** | `IMG-03`（遺骸直劍）、`IMG-05`（戰後長廊）、`IMG-06`（青銅門）、`IMG-07`（王族墓室）、`IMG-08`（地底祭壇）（共 5 張） | 驗證同一長廊戰前戰後一致性、直劍設計、現實王城與賜福光影銜接；盾牌另參照 REF-SHIELD-01。 |
| **Batch 3（NPC 與迴廊）** | `IMG-09`（洛斯）、`IMG-10`（誓言迴廊）、`IMG-11`（雙王石壁與神諭碑）（共 3 張） | 驗證角色肖像寫實比例（盲眼布條、殘甲）與石雕浮雕質感（無清晰文字）。 |
| **Batch 4（石庭雙時期對照）** | `IMG-12`（和平石庭）、`IMG-13`（燃燒石庭與先鋒）、`IMG-14`（紀念廳門前）（共 3 張） | 驗證「同一座石庭」在日光與火光下的建築結構一致性，以及女王服飾／劍盾輪廓。 |
| **Batch 5（第四章王城陷落記憶）** | `IMG-15`（戰爭紀念廳）、`IMG-16`（窄門撤離）、`IMG-17`（破碎王座與殘火）、`IMG-18`（最後封印）（共 4 張） | 驗證戰爭記憶的煙塵火光分寸、女王最後相見的克制感與人物一致性。 |
| **Batch 6（第五章終局與結局）** | `IMG-19`（禁衛長維爾薩）、`IMG-20`（女王密藏）、`IMG-21`（結局 A）、`IMG-22`（結局 B）（共 4 張） | 驗證最終 Boss 莊嚴感、密藏極簡物件構圖與雙結局情感收束。 |

---

## 四、一致性與品質檢查原則

1. **Batch 1 先行審核**：未經人工確認 Batch 1 的 3 張圖片前，不啟動 Batch 2～6。
2. **嚴格防劇透檢查**：確認 `IMG-02` 未出現守誓者徽記、`IMG-12` 未出現火光、`IMG-20` 與 `IMG-22` 未提前畫出梅琳娜。
3. **跨圖片視覺檢核**：
   - `IMG-04` ↔ `IMG-05`：長廊拱門與青銅門位置一致。
   - `IMG-12` ↔ `IMG-13`：石庭拱門、矮階、石柱排列一致。
   - `IMG-03` ↔ `IMG-13`：直劍的內彎劍鍔與劍脊輪廓一致。
   - `REF-SHIELD-01` ↔ `IMG-13` ↔ `IMG-18`：檢核雙族交錯徽記與材質；盾型待人工確認，IMG-05 僅供長廊結構參考。
4. **檔案與效能檢核**：確認所有圖片轉為 16:9 WebP、檔名符合小寫底線規則、大小約 `150～400 KB`、且畫面無任何文字、UI 或浮水印。


## 第一批交付與實際整合狀態

- 本批 6／22 張新場景圖已整合；P0 4／14、P1 2／8。原始檔、輸出容量及 SHA-256 對照見 `art/README.md`。
- 另收到 IMG-03、08、09 原始 JPEG，僅備份，未修改遊戲；其餘 13 張尚未收到。
- 額外盾牌圖標為 REF-SHIELD-01，不計入原有 22 張。僅美術參考，不新增盾牌詳細資訊圖片功能。
- 首頁與玩法介紹共用 IMG-01 背景；大廳 `start`／`items` 共用 IMG-02；`corridor` 未擊敗及戰鬥中用 IMG-04；`win` 與戰後 `corridor` 用 IMG-05。
- `open_gate` 使用 IMG-06，原本鑰匙條件不變；鎖定選項與其他場景不展示已開大門圖。
- `royal_crypt`、`crypt_inscription`、`crypt_archive` 共用 IMG-07。不將墓室圖延伸至地底祭壇或洛斯對話。
- 其餘記憶、維爾薩戰後、道具取得後的圖片切換規劃仍需後續按實際狀態審核，不在本批實作。


## 全章節整合交付狀態

本次基底：`origin/main` 的 `acd5d94`（PR #21 已合併）。保留上方原始美術規劃與第一批歷史紀錄；此節為最新交付狀態。

- 已整合 **21／22** 張規劃場景圖（P0 14／14、P1 7／8），另保留既有 `images/grace.jpg`。
- **IMG-11**：已收到原始 JPEG，但浮雕兩人的五官仍清楚，與「面孔都被刮毀」的劇情及本文件要求衝突；未轉檔、未接入。`twin_queens_mural` 與 `broken_oracle` 保留文字，未以其他地點冒充。
- **IMG-15**：本次補圖已接入 `war_memorial_hall`、`conquest_stele`、`guard_war_record`。文書室 `royal_guard_archive` 及其中的 `city_fall_return` 仍保留文字，避免將主廳圖片誤當側室內部。`grace_3` 繼續使用原有 grace.jpg。
- 額外 **REF-SHIELD-01** 仍僅供設計參考，不增加道具圖片介面。
- 本批 12 張原始 JPEG 另備份在交付工作區的 `later-scenes-originals.zip`，未加入公開 Pages 資源；完整來源、SHA-256、容量與場景對照見 `art/SCENE_ART_INVENTORY.md`。第一批已提交的原始備份保留不動。

### 實際圖片切換規則（優先於上方建議共用節點）

| 圖片 | 實際顯示與撤下條件 |
|---|---|
| IMG-03 | 首次 `get_sword` 拾取敘事顯示；持有直劍／領取旗標的重訪或讀檔使用既有 afterAcquisition，隱藏原圖。 |
| IMG-08／09 | `grace_2` 使用祭壇環境圖，所有現實 `npc_loth*` 對話共用洛斯圖；開門過場不保留背景仍關門的祭壇圖。 |
| IMG-10 | `oath_corridor` 與 `oath_token_altar` 共用空祭壇環境，圖中沒有可拾取信物，取得後可繼續顯示。 |
| IMG-12／13 | `memory_stone_court` 與 peace 顯示和平圖；fire／battle 顯示先鋒圖；won／lost／recap 撤下敵人圖，返回現實恢復迴廊。 |
| IMG-14 | 記憶尚未完成、重門仍閉時顯示；完成燃燒石庭、文字敘述重門開縫後撤下閉門圖。 |
| IMG-16 | 只在未作出第四章抉擇的 `memory_city_fall` 顯示；兩種 aftermath 及已選擇後的重讀均撤下受困守衛圖。 |
| IMG-17 | 只在 `memory_blackflame_bequest` 顯示，前面的最後相見與對話不提前顯示掌間託付。 |
| IMG-18 | 只在 `memory_seal_awakening` 顯示，不提前放在尚在商議封印的 `memory_last_seal`。 |
| IMG-19 | 前庭、授劍記錄與 captain_encounter／戰鬥中可顯示；CAPTAIN_DEFEATED 後及告別撤下站立備戰圖，不移用密藏圖冒充前庭。 |
| IMG-20 | 只在密函尚未取得的 queen_reliquary／blackflame_vessel 顯示；取信、讀信、重訪及最終抉擇不再出現匣上的信件。 |
| IMG-21／22 | 僅在本輪對應結局旗標完成及其結局節點顯示；紀事回顧不載入或切換結局圖片。 |

未提供／不符劇情的素材均不自行補畫或重製。盾型仍依第一批備註等待人工統一；本次不修改原圖、裝備數值或劇情文字。


長篇陷城記憶、黑焰託付、封印與結局使用較緊湊的完整比例圖片（最高 160px），避免圖片額外擠壓閱讀與主要操作；一般場景維持原有圖片規則，戰鬥維持既有 190px 上限。長文在較矮視窗仍可自然捲動。


## 最終補圖審核

基底為已合併 PR #22 的 main `343ec13`。使用者提供「最終.zip」中的兩張 2688×1512 JPEG。

- IMG-15：`Gemini_Generated_Image_3e59ba1710fc9642.jpeg`，覆金征服碑、修補石牆、半掩側門與灰燼符合場景，接入上述三個主廳節點。圖片中的賜福只作場景描繪；看圖不休息、不回血、不補瓶，也不更新 lastGraceNode。
- IMG-11：`Gemini_Generated_Image_cd7eaff5a5d8445c.jpeg`，雖有鑿毀痕跡，但鼻口等五官仍可辨認，不符「兩張臉無法辨認五官」設定；依使用者「如有不合就忽略」指示不轉檔、不接入，原圖備份保留。
- 正式場景目前 21／22 張；僅 IMG-11 待適用素材。不修改劇情、物品、賜福規則或存檔格式。
