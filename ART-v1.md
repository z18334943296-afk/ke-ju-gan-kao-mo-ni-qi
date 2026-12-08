# 科举赶考模拟器美工 v1（2026-12-08）

提案 + 生成记录 + Codex 接入说明。只生成图片、不改游戏代码、不改数值、不改存档。
游戏本身仍是 v2.5，图片接入后由 Codex 决定是否升版本号。

## 1. 为什么加美工（调研结论）

- 游戏现在纯文字/DOM，一张图都没有。开始页、考试页、仕途页、结局页全是文字卡片，
  第一眼没有“科举”的画面感。
- 调研了三类文字重型游戏的配图做法：
  - **视觉小说式**（最贴合科举）：画好的场景背景 + 底部文本框，剧情高潮处换整屏事件插画，
    标题屏本身就是游戏的视觉名片。来源：https://stylogeny.com/styles/visual-novel-graphics/
  - **Banner Saga 式开场**：开始菜单本身就是一张横向手绘风景，低饱和配色，只把红色留给重要元素。
    来源：https://www.gamedeveloper.com/design/learning-from-and-improving-banner-saga-trilogy-a-ux-ui-analysis
  - **《中国式家长》式轻量美术**：2 人小团队，少量点睛的图 + 好文案就够了，不要一上来铺全套。
    来源：http://www.gamekezhan.com/news/20181015/35273.html
- 关键判断：**科举的情感锚点是地点与时刻，不是人**。没有需要立绘的敌方角色
  （不像江湖的 4 个对手），所以不要人物肖像，要场景与时刻。
- 风格：**水墨**。水墨画是宋代以降士大夫阶层修习的“四艺”之一，由科举出身的官员文人亲手实践，
  山水为最高体裁——对江湖来说水墨是武侠氛围，对科举来说水墨就是主角每天读、写、考的东西，
  贴合度更高。来源：https://en.wikipedia.org/wiki/Wenrenhua 、https://en.wikipedia.org/wiki/Ink_wash_painting
- 具体风格参照：仇英《阅卷图》（1540 年，台北故宫，画的正是官员阅卷、放榜场面），
  来源：https://artifactworldgallery.com/artwork/qiu-ying-reviewing-the-examination-results-78528149 ；
  江南贡院（南京，中国最大科举考场，20,644 间号舍、明远楼），
  来源：https://en.wikipedia.org/wiki/Jiangnan_Examination_Hall
- 同类科举题材手游清一色用水墨：《妙笔江山》《江南书院》《江南小秀才》——水墨是这类题材的
  商业默认风格，不是冒险选择。
- 固定风格句（11 张图同一套）：水墨 + 淡彩、宣纸底、留白、单处红、图里不带字。
  风格锚定江湖 `assets/images/start-hero.webp`，与江湖同属一个视觉家族。
  游戏 UI 配色：宣纸底 #f4ecd9、墨 #2e2a22、印章红 #a52a1c、金 #9a7b2d、玉 #3f6b4f。

## 2. 图片清单（11 张，合计 591,432 字节 / 577.6KB，预算 1MB，已用 56%）

全部 WebP，780px 宽（390px 屏 × 2 倍 DPR），质量 q85，单张最大 83KB。全部不透明、宣纸底，
无需抠图或透明处理。图里无任何文字。

### P0 第一批（4 张）

| 文件 | 尺寸 | 大小 | 位置 |
|---|---|---|---|
| `start-hero.webp` | 780×1170 | 83,042 B | 开始页顶部 |
| `exam-hall.webp` | 780×360 | 63,308 B | 五场考试 + 放榜（共用横幅） |
| `career.webp` | 780×360 | 68,218 B | 仕途页顶部 |
| `ending.webp` | 780×360 | 50,074 B | 结局页顶部 |

### P1 第二批（7 张）

| 文件 | 尺寸 | 大小 | 位置 |
|---|---|---|---|
| `exam-xian.webp` | 780×300 | 40,034 B | 县试页顶部 |
| `exam-yuan.webp` | 780×300 | 49,600 B | 院试页顶部 |
| `exam-xiang.webp` | 780×300 | 57,456 B | 乡试页顶部 |
| `exam-hui.webp` | 780×300 | 38,536 B | 会试页顶部 |
| `exam-dian.webp` | 780×300 | 26,878 B | 殿试页顶部 |
| `journey.webp` | 780×360 | 50,490 B | 赶考事件页顶部 |
| `hall-of-fame.webp` | 780×360 | 63,796 B | 功名录页顶部 |

原图大尺寸备份在本地 `~/workspace/keju-art/raw/`（不上传）。

## 3. 自查结果（逐张）

- **start-hero.webp**（全套最好）：少年书生背影挑灯夜读，书、笔、竹、月夜窗外远山，红灯笼一点；
  上半部约 55% 是干净宣纸留白，正好给标题。**最大风险：开始页若按 280px 高裁切显示，
  默认从顶部裁会只剩空白宣纸，书生和灯会被裁掉。接入必须用 `object-position: bottom`。**
- **exam-hall.webp**：江南贡院号舍长排 + 右侧山上明远楼，左下一盏红灯笼；一眼就是贡院，
  号舍阵列感在 390 宽下仍可读。风险：明远楼偏小，在手机上更像山间小亭，不影响使用。
- **career.webp**：衙门大堂在右、松在左、石铺庭院，门边红灯笼；安静、端正，仕途气质对了。
  风险（小）：大堂山墙处有一处极小红色印记，游戏尺寸下几乎看不见，可接受。
- **ending.webp**：墙上金榜卷轴是**空白的、无任何乱码字**，红绸飘动，5 名远处书生背影仰望。
  风险：卷轴大而居中，**结局页不要把标题文字叠在图上，图应放在文字卡片上方**。
- **exam-xian.webp**：村塾茅屋、梅树、雾中田野、背书小童，门边红灯笼；乡野清晨的味道对了。
  风险（小）：门左窗上另有一处极小红点，看不见。
- **exam-yuan.webp**：府学围墙院落、门楼红灯笼、两层大殿，上半部大面积空白天空，标题叠放最舒服。
  无明显风险。
- **exam-xiang.webp**：省城贡院大院、号舍长排、居中瞭望塔、塔顶小红旗；规模感比共用横幅更进一步。
  风险：与共用横幅题材相近，但实际是替换使用、不会同时出现，可接受。
- **exam-hui.webp**：京城考场大院，对称布局、远处宫殿隐于雾中。风险：画面偏淡，远处宫殿在小屏上
  几乎融进雾里，靠正门和红旗撑住，尚可。
- **exam-dian.webp**：金銮殿金瓦大屋顶、汉白玉台基、空旷广场；左半幅大面积留白正好放标题。
  金瓦是全套最大胆的用色，但这是金銮殿本身的颜色，且与游戏金色 #9a7b2d 同系，不跳风格。
  风险：红灯笼在游戏尺寸下只有约 4px，红点几乎看不见，这张的视觉重心实际是金顶。
- **journey.webp**：挑担书生背影、红穗、蜿蜒山路、雾中山峦、远处小镇；最贴近江湖锚定图气质的一张。
  风险：包袱红穗约 3px，红点基本看不见，图本身以墨色成立。
- **hall-of-fame.webp**：右山文昌塔、左石牌坊挂红灯笼、江水雾山；构图最均衡。无明显风险。

11 张一次生成全部通过自查，零失败、零返工。生成工具：与江湖探路图同一套生图工具。

## 4. 给 Codex 的接入说明（只列文件名与位置）

- 目标位置：仓库 `assets/images/`（与江湖同款做法；图片经 GitHub 网页上传，见下方）。
- `start-hero.webp` → 开始页顶部，约 280px 高裁切显示；**必须 `object-position: bottom`**；
  首屏 LCP 图，预加载、`fetchpriority="high"`、不懒加载。
- `exam-hall.webp` → 五场考试页 + 放榜页顶部共用横幅。
- `exam-xian.webp` / `exam-yuan.webp` / `exam-xiang.webp` / `exam-hui.webp` / `exam-dian.webp`
  → 县 / 院 / 乡 / 会 / 殿各场考试页顶部，替换共用横幅。
- `career.webp` → 进入仕途页顶部。
- `ending.webp` → 结局页顶部，放在文字卡片上方，不要做文字底图。
- `journey.webp` → 赶考事件页顶部。
- `hall-of-fame.webp` → 功名录页顶部。
- 除开始页主视觉外全部懒加载（`loading="lazy"` 或进入对应阶段时预载）；
  每张 `<img>` 加 `onerror` 隐藏 + 中文 alt，图片挂了游戏照常是文字版，绝不白屏；
  加一行“部分美术由 AI 生成”鸣谢（与江湖一致）。
- 图片文件：11 张 WebP 已上传到 `assets/images/`（GitHub 网页上传，二进制文件走不了代码推送，
  与 v2.5 的 mp3、江湖 v8.6 的 5 张 webp 同一做法）。
- 接入后回归：开始页主视觉裁切后书生可见；五场考试各用各的横幅；图片 404 时游戏不白屏；
  旧存档（`keju_lianjie_save_v1`）不受影响。

## 5. Bilibili Toy 同类游戏参考（调研进行中）

2026-12-08 在 Toy 上搜到以下同类游戏（标题与链接已核实，封面画风对比待浏览器调研报告补全）：

- 科举人生模拟器·轮回版 — https://www.bilibili.com/toy/keju-life/index.html （与本科举游戏同题材，直接竞品）
- 穿越科举｜排对历史大事，看你能当几品官 — https://www.bilibili.com/toy/chuanyue-keju/index.html
- 修仙人生模拟器·轮回版 — https://www.bilibili.com/toy/xiuxian-life/index.html
- 华夏人生·古代超真实模拟 — https://www.bilibili.com/toy/dfythhhh/index.html
- 长生道 · 修仙人生模拟器 — https://www.bilibili.com/toy/GI9FWjb3nFd6YHWr/index.html
- 御兽人生模拟器·轮回版 — https://www.bilibili.com/toy/yushou-life/index.html
- 人生重开模拟器-B站修仙增强版 — https://www.bilibili.com/toy/rs/index.html
- 武侠搜打撤-墨潮孤锋 — https://www.bilibili.com/toy/soudache/index.html （武侠类，水墨画风参考）

待补：各游戏的封面/截图画风、玩法差异、哪些值得借鉴。浏览器调研完成后追加到本文件。
