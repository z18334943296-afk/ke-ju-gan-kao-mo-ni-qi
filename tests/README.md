# v3.0 验证

在仓库根目录运行：

- `node tests/regression-legacy.cjs`：12组既有机制回归，适配新自选兼修参数。
- `node tests/regression-v3.cjs`：16组新功能与兼容检查。
- `node tests/simulate-v3.cjs`：三档各360局，同策略v2.8基线对照，生成逐种子年龄及分布；基线commit 636535f须在本地Git历史。
- `node tests/report-v3.cjs`：生成根目录验证报告及实施日志（含用户确认的年龄验收口径）。
- `browser-v3-base.cjs` 与 `browser-v3-extra.cjs` 为接收Playwright page的async函数；用浏览器运行工具执行。先将仓库根目录以静态服务提供在127.0.0.1:8776。均新建隔离浏览器上下文，不操作真实用户存档。

浏览器回归是定向构造角色、事件、按键和故障请求测试；三连落第、借钱、讲学、仕途均点实际界面按钮，不等于真人自然通关。

模拟使用生产抽题、成长、判分等函数，但默写正确率和操作误差由模型生成。策略与假设完整记录在报告，不能把模拟中位数当成真实全体玩家数据。没有使用人为年龄门槛把结果凑到目标。

`regression-*-results.json`、`browser-*-results.json`、`simulation-v3-results.json` 为对应实际结果。浏览器35+38项；引擎12+16组。图片实际字节沿用Muse入库素材，不重画/压缩；BGM未改。
