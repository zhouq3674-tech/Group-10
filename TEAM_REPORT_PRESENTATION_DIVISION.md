# IEMS5731 Group 10 分工与结构 / Team Division and Structure

> 本文件由 `team/roster.csv` 自动生成。请勿直接修改姓名。 / This file is generated from `team/roster.csv`. Do not edit names here.
>
> 修改姓名 / To change a name: open `team/roster.csv`, edit `display_name`, and commit to `main`.

## 1. 固定课程信息 / Fixed Course Facts

- 小组 / Group: `10`
- 展示 / Presentation: `7 December 2026, 2:10-2:20 pm, WMY 304`
- 展示总时长 / Total demo time: `10 minutes`
- 报告 / Report: use the official report template and submit a PDF / 使用官方报告模板并提交 PDF
- 源码 / Source code: submit `group10.zip` separately / 源码单独提交 `group10.zip`
- VeriGuide: submit separately and do not place the signed receipt inside the source ZIP / 单独提交，签名回执不能放进源码 ZIP

## 2. 当前成员名单 / Current Member Roster

| 顺序 / Order | 固定位置 / Slot | 成员 / Member | 状态 / Status |
| --- | --- | --- | --- |
| 1 | `presenter_1` | 待填写成员 1 / To be completed (Presenter 1) | 待认领 / Unclaimed |
| 2 | `presenter_2` | 周琦 | 已填写 / Filled |
| 3 | `presenter_3` | 待填写成员 3 / To be completed (Presenter 3) | 待认领 / Unclaimed |
| 4 | `presenter_4` | 待填写成员 4 / To be completed (Presenter 4) | 待认领 / Unclaimed |

姓名只改变展示结果，不改变固定责任位置。 / Changing a name changes the displayed owner but not the fixed responsibility slot.

## 3. Presentation 顺序 / Presentation Order

| 时间 / Time | 部分 / Part | 成员 / Member | 中文逻辑 / Chinese logic | English logic |
| --- | --- | --- | --- | --- |
| 0:00-1:30 | Part 1 | 待填写成员 1 / To be completed (Presenter 1) | 介绍目标网站、选择原因、项目难度和页面范围 | Target website, rationale, difficulty and page coverage |
| 1:30-4:00 | Part 2 | 周琦 | 对照原网站完成完整 live demo | Complete live demo against the original website |
| 4:00-6:20 | Part 3 | 待填写成员 3 / To be completed (Presenter 3) | 完整功能清单、系统架构和安全设计 | Complete feature list, system architecture and security |
| 6:20-9:20 | Part 4 | 待填写成员 4 / To be completed (Presenter 4) | 核心技术难点、库存事务、付款和反诈骗 | Hardest feature, transactional stock, payment and anti-phishing |
| 9:20-10:00 | Closing | 待填写成员 1 / To be completed (Presenter 1) | 数据限制、测试证据和结束语 | Data limits, test evidence and conclusion |

## 4. Report 顺序与逻辑 / Report Order and Logic

报告正文必须严格使用模板顺序。周琦在报告正文中只负责 Problem Definition；GenAI 声明汇总和 VeriGuide 提交是项目行政工作，不另算报告章节。 / Follow template order. For the report body, Zhouqi owns Problem Definition only; GenAI-declaration coordination and VeriGuide submission are administrative tasks, not additional report sections.

| 顺序 / Order | Report 部分 / Section | 负责人 / Owner | 中文逻辑 / Chinese logic | English logic |
| --- | --- | --- | --- | --- |
| 1 | Cover and Table of Contents | 待填写成员 1 / To be completed (Presenter 1) | 课程信息 -> 组员名单 -> 最终目录 | Course metadata -> team roster -> final page map |
| 2 | Target Website | 待填写成员 1 / To be completed (Presenter 1) | 网站名 -> 官方链接 -> 选择理由 -> 项目范围 -> 数据限制 | Site name -> URL -> selection rationale -> scope -> data limits |
| 3 | Problem Definition | 周琦 | 钓鱼风险 -> 研究目标 -> 高仿难点 -> 可验证范围 | Phishing risk -> project question -> replication difficulty -> testable scope |
| 4 | UI Pairs | 待填写成员 1 / To be completed (Presenter 1) assembles / 汇总; screenshots and captions by 待填写成员 1 / To be completed (Presenter 1), 待填写成员 3 / To be completed (Presenter 3) and 待填写成员 4 / To be completed (Presenter 4) | 三位成员提供截图 -> 同尺寸并排 -> 每对写结构和差异 | Three presenters provide captures -> same-size pairs -> explain structure and differences |
| 5 | Features and Functionalities | 待填写成员 1 / To be completed (Presenter 1) compiles / 汇总; 待填写成员 3 / To be completed (Presenter 3) and 待填写成员 4 / To be completed (Presenter 4) write technical modules | 完整清单 -> 按功能域解释 -> 不给空泛描述 | Complete list -> explain by feature domain -> avoid unsupported claims |
| 6 | References | 待填写成员 1 / To be completed (Presenter 1) | 依赖 -> 数据与图片 -> 开源研究项目 -> 许可信息 | Dependencies -> data and images -> research repositories -> licence information |
| 7 | GenAI Declaration | 待填写成员 1 / To be completed (Presenter 1) compiles / 汇总; all members review / 全员确认 | 工具 -> 用途 -> 人工检查 -> 团队责任 | Tool -> use -> human review -> team responsibility |

项目行政 / Project administration: 周琦 is group leader and submits/signs the VeriGuide receipt once; this is not a written report section. / 周琦作为 group leader 只提交并签署一次 VeriGuide 回执；这不是报告正文写作任务。

### 4.1 Zhouqi 的 Report section：Problem Definition / 问题定义

**负责人 / Owner: 周琦**

按以下四段写，不要写成项目介绍：
Write these four parts in this order; keep it a problem statement, not a product introduction:

1. **Problem context / 问题背景**：在线购物依赖熟悉品牌、价格、库存和付款反馈，但高仿网站可以利用这些可信视觉元素误导用户。 / Online shopping relies on familiar branding, pricing, stock and payment cues, which a convincing replica can exploit.
2. **Project question / 项目问题**：复刻一个高难度电商网站需要同时解决页面结构、商品变体、持续状态、账户安全和交易一致性。 / Replicating a complex storefront requires page fidelity, product variants, persistent state, account security and transaction consistency.
3. **Technical challenge / 技术难点**：同一颜色、尺码、库存和价格必须属于同一个 SKU，筛选和 checkout 不能分别匹配不同变体。 / Colour, size, stock and price must belong to the same SKU; filters and checkout cannot match different variants independently.
4. **Scope and success criteria / 范围与成功标准**：项目使用固定 UAE catalog snapshot 和模拟库存/付款，通过可重复测试验证结构相似度与核心购物流程。 / The project uses a fixed UAE catalog snapshot and simulated stock/payment, verified through repeatable tests of visual structure and core commerce flow.

## 5. UI Pairs 归属 / UI Pair Ownership

下列归属仅指报告中的截图和 caption。周琦不负责任何 UI-pair 报告段落，但可以在 Part 2 使用同一批页面完成 live demo。 / The ownership below is only for report captures and captions. Zhouqi writes no UI-pair report text, but may reuse the same pages for the Part 2 live demo.

| 页面 / Page | 截图负责人 / Capture owner | 写作要求 / Caption requirement |
| --- | --- | --- |
| Home, Women, Men, Accessories | 待填写成员 1 / To be completed (Presenter 1) | 对比页面结构、导航、分类和视觉层级 / Compare structure, navigation, categories and hierarchy |
| Sale, Search, Product detail, Shopping bag | 待填写成员 4 / To be completed (Presenter 4) | 对比筛选、颜色、尺码、库存、价格和购物车 / Compare filters, colour, size, stock, price and cart |
| Login, verification, account, addresses, wish list, reviews, order history | 待填写成员 3 / To be completed (Presenter 3) | 对比表单、账户状态、数据和权限 / Compare forms, account state, data and permissions |
| Checkout, payment, QR tracking, scam reveal, stores/help | 待填写成员 4 / To be completed (Presenter 4) | 对比业务流程、付款模拟和状态反馈 / Compare business flow, payment simulation and state feedback |

每个 page pair 使用相同 viewport，默认 `1440x900`、缩放 `100%`。 / Use the same viewport for each pair, normally `1440x900` at `100%` zoom.

## 6. 每人的 Report 与 Presentation 任务 / Individual Packages

### Presenter 1 - 待填写成员 1 / To be completed (Presenter 1)

**Report:** Cover, Table of Contents, Target Website, UI-pair assembly, GenAI-declaration compilation, References and final compilation. / 报告：封面、目录、目标网站、UI Pair 汇总、GenAI 声明汇总、References 和最终合并。

**Presentation:** Part 1 plus the closing. / 展示：Part 1 和结束语。

**Logic:** Introduction -> target website -> why chosen -> difficulty -> page coverage; later return for limitations and conclusion. / 逻辑：介绍 -> 目标网站 -> 选择原因 -> 难度 -> 页面总览；最后回来讲限制与结论。

### Presenter 2 - 周琦

**Report:** Problem Definition only. Do not assign this slot UI-pair captions, feature subsections, References or report compilation. / 报告正文：只负责 Problem Definition；不分配 UI Pair 写作、功能小节、References 或报告合并。

**Presentation:** Part 2, the complete live demo only. / 展示：Part 2，唯一任务是完成完整 live demo。

**Demo sequence / 演示顺序:** Sale filters -> colour -> size and stock -> Quick Shop/cart -> optional account/checkout preview -> QR tracking and anti-phishing reveal.

### Presenter 3 - 待填写成员 3 / To be completed (Presenter 3)

**Report:** Account/security backend features and its UI-pair captions. / 报告：账户与安全后端功能，以及对应 UI Pair 说明。

**Presentation:** Part 3. / 展示：Part 3。

**Logic:** complete feature map -> architecture -> JPA data model -> JWT/email verification -> why transactional inventory is the hardest feature. / 逻辑：完整功能图 -> 架构 -> JPA 数据模型 -> JWT/邮箱验证 -> 为什么事务库存最难。

### Presenter 4 - 待填写成员 4 / To be completed (Presenter 4)

**Report:** Sale, search, product detail and shopping-bag UI pairs, plus promotion, cart, inventory, checkout, payment and anti-phishing features. / 报告：Sale、搜索、商品详情和购物袋的 UI Pairs，以及折扣、购物车、库存、结账、付款和反诈骗功能。

**Presentation:** Part 4. / 展示：Part 4。

**Logic:** selected hardest feature -> atomic stock update -> rollback evidence -> promotion/payment/tracking -> anti-phishing conclusion. / 逻辑：核心难点 -> 原子库存更新 -> 回滚证据 -> 折扣/付款/物流 -> 反诈骗结论。

## 7. PPT 页序与主讲人 / Slide Order and Speaker

| 页码 / Slide | 内容 / Content | 主讲 / Speaker |
| --- | --- | --- |
| 1 | Title and roles / 标题与分工 | 待填写成员 1 / To be completed (Presenter 1) |
| 2 | Target website and rationale / 目标网站与理由 | 待填写成员 1 / To be completed (Presenter 1) |
| 3 | Page and flow coverage / 页面与流程范围 | 待填写成员 1 / To be completed (Presenter 1) |
| 4 | Live demo: page comparison / Live Demo：页面对比 | 周琦 |
| 5 | Live demo: sale, search and filters / Live Demo：促销、搜索与筛选 | 周琦 |
| 6 | Live demo: colour, size and stock / Live Demo：颜色、尺码与库存 | 周琦 |
| 7 | Live demo: cart and checkout journey / Live Demo：购物车与结账流程 | 周琦 |
| 8 | Complete feature map / 完整功能清单 | 待填写成员 3 / To be completed (Presenter 3) |
| 9 | Architecture / 系统架构 | 待填写成员 3 / To be completed (Presenter 3) |
| 10 | Selected hardest feature / 核心技术难点 | 待填写成员 3 / To be completed (Presenter 3) |
| 11 | Transactional stock and rollback / 事务库存与回滚 | 待填写成员 4 / To be completed (Presenter 4) |
| 12 | Promotion, payment and anti-phishing / 折扣、付款与反诈骗 | 待填写成员 4 / To be completed (Presenter 4) |
| 13 | Limits, evidence and conclusion / 数据限制、测试证据与结论 | 待填写成员 1 / To be completed (Presenter 1) |

## 8. 交接语句 / Handoff Scripts

**Part 1 -> Part 2 / 第一部分到第二部分**
> 中文：这是目标网站、选择理由和页面范围。下面由 周琦 对照原网站，完成完整 Live Demo。
> English: That is the target, rationale and page coverage. 周琦 will now run the complete live demo against the original website.

**Part 2 -> Part 3 / 第二部分到第三部分**
> 中文：刚才的 Live Demo 展示了用户看到的功能。下面由 待填写成员 3 / To be completed (Presenter 3) 解释完整功能清单、架构和安全设计。
> English: The live demo has shown the user-facing functions. 待填写成员 3 / To be completed (Presenter 3) will now explain the complete feature map, architecture and security.

**Part 3 -> Part 4 / 第三部分到第四部分**
> 中文：库存一致性是核心技术难点。现在由 待填写成员 4 / To be completed (Presenter 4) 展示事务库存、付款和反诈骗流程。
> English: Inventory consistency is the hardest technical problem. 待填写成员 4 / To be completed (Presenter 4) will now show the transaction, payment and anti-phishing flow.

## 9. 截止时间 / Deadlines

| 日期 / Date | 任务 / Task |
| --- | --- |
| 29 Nov | Confirm roles and submit outlines / 确认分工并提交大纲 |
| 30 Nov | Submit report text and assigned screenshots / 提交报告文字和指定截图 |
| 1 Dec | Assemble full report / 合并完整报告 |
| 2 Dec | Verify screenshots and technical claims / 核对截图与技术陈述 |
| 3 Dec | Complete PPT first draft / 完成 PPT 初稿 |
| 4 Dec | Full rehearsal and handoff fixes / 完整排练并修正交接 |
| 5 Dec | Second rehearsal and backup video / 第二次排练与备用视频 |
| 6 Dec | Freeze report, slides and source ZIP / 冻结报告、PPT 和源码 ZIP |
| 7 Dec | Group 10 presentation at WMY 304 / Group 10 在 WMY 304 展示 |
| 8 Dec | Final submission / 最终提交 |

## 10. 提交边界 / Submission Boundaries

- Report PDF and source ZIP are submitted separately. / 报告 PDF 和源码 ZIP 分开提交。
- The code ZIP root is `group10`, containing `frontend` and `backend`. / 源码 ZIP 根目录是 `group10`，包含 `frontend` 和 `backend`。
- The signed VeriGuide receipt is never placed inside the source ZIP. / 签名 VeriGuide 回执不能放进源码 ZIP。
- Each member prepares their own section; no one silently writes another member's named section. / 每个人准备自己的部分，不能悄悄替别人完成署名内容。
