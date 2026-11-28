# IEMS5731 Group 10 lululemon Implementation Handoff

这份说明给组员写报告、准备 Presentation 和修改代码时使用。报告正文与分工以共享 Google Doc 为准；最终提交文件是 `group10.zip`、报告 PDF 和 VeriGuide 回执。

**完成时间：2026 年 12 月 6 日之前。**

## Handoff summary

This document is the technical handoff for the completed implementation. The storefront already contains
the Java backend, H2 persistence, REST APIs, responsive frontend, account flow, transactional inventory,
promotion pricing, simulated payment and anti-phishing tracking. The remaining team work is to add the
assigned report evidence, record the demo video, complete the slides and verify the final submission.

To continue:

1. Download the latest `group10.zip` or clone the repository.
2. Read the architecture, data model and feature sections below.
3. Run the backend and the test suite before changing code.
4. Update only the section assigned to you in the shared Google Doc.
5. Rebuild `group10.zip` after any code change and keep the report and VeriGuide receipt outside it.

## 协作入口

- GitHub: <https://github.com/zhouq3674-tech/iems5731-lululemon>
- Stable project hub: <https://zhouq3674-tech.github.io/iems5731-lululemon-hub/>
- 提交 ZIP: <https://github.com/zhouq3674-tech/iems5731-lululemon/raw/main/group10.zip>
- 邀请协作者 / Manage repository access: <https://github.com/zhouq3674-tech/iems5731-lululemon/settings/access>
- Report draft: <https://docs.google.com/document/d/1WZ5p9fq6DzkBOevWOEd-N0GnDsMdoDj_pfdR-awSgzM/edit?usp=sharing>
- Presentation: <https://docs.google.com/presentation/d/12gG9eevTSJbxkNAiG3xtgB6UehvQQVRoBX2WwBx09JA/edit?usp=sharing>

需要修改代码时，先在 GitHub 查看最新版本，再从最新 `main` 下载 ZIP 或 clone repository。不要继续编辑旧的 ZIP，否则可能覆盖其他人的修改。

GitHub 个人仓库没有一条可以重复使用、让所有点击者自动获得写权限的邀请链接。周琦作为仓库所有者需要打开 **Manage repository access**，点击 **Add people**，逐个输入组员的 GitHub username 或绑定邮箱，并选择 **Write** 权限。组员接受 GitHub 邀请后就可以直接修改 repository。没有写权限的组员可以 Fork repository 后提交 Pull Request。

## Report 与 Presentation 分工

以下姓名由各成员在自己的位置填写。后文每个 section 标题会再次写清楚负责人。

| 成员 | Report 直接责任 | Presentation 直接责任 |
| --- | --- | --- |
| Presenter 1（请填写姓名） | Target Websites；汇总 UI Pairs；汇总 Features and Functionalities；References；汇总 GenAI Declaration；最终合并报告 | Introduction、Target Website、页面比较和结尾总结 |
| 周琦 | Problem Definition | Demo 视频 |
| Presenter 3（请填写姓名） | Account、邮箱验证、JWT、安全、wishlist、地址、评论和订单历史的 UI Pairs 与 function 文字 | 完整功能清单、系统架构、后端与安全设计 |
| Presenter 4（请填写姓名） | Sale、Search、Product Detail、Shopping Bag、Checkout、Payment、QR tracking、Stores、Help 的 UI Pairs；折扣、购物车、库存事务、付款和反诈骗 function 文字 | 核心技术难点、事务库存、付款追踪和反诈骗流程 |

Career 与 Sustainability 的 UI Pair 由 Presenter 1 负责。周琦作为 group leader 只额外负责一次 VeriGuide 提交和签署，不承担其他 Report 正文。

## 项目范围

参考网站是 lululemon UAE:

<https://www.lululemon.me/en-ae/c/on-sale>

复刻范围包括首页、Women、Men、Accessories、Sale、搜索与筛选、商品详情、Quick Shop、购物袋、Checkout、账户、wishlist、地址、评论、订单历史、店铺、Help、品牌内容页，以及课堂使用的付款和反诈骗演示。

产品资料来自固定的 UAE catalog snapshot，库存与付款是本地模拟。页面结构与核心交互可以直接对比；实时价格、促销、商品数量和库存可能和官网不同。报告中应把它解释为“固定快照”，不要写成“数据随便乱填”。

## 技术架构

```text
Browser
  HTML + CSS + Vanilla JavaScript
        |
        | fetch JSON
        v
Spring Boot REST API
  Controller -> Service -> Repository
        |
        v
Spring Data JPA / Hibernate
        |
        v
H2 file database
```

关键原则：

- Controller 只负责 HTTP 参数、请求体和响应。
- Service 负责业务规则，例如筛选、价格、库存、会员归属和事务。
- Repository 负责数据库查询和原子更新。
- Frontend 只显示 API 返回的结果。库存和价格不能由浏览器作为最终判断依据。
- 所有账户数据通过 JWT 识别会员，后端检查会员是否有权限读取自己的订单、地址和 wishlist。

## 代码目录

```text
group10/
├── backend/
│   ├── pom.xml
│   ├── mvnw
│   └── src/
│       ├── main/
│       │   ├── java/com/iems5731/lululemon/
│       │   │   ├── api/          REST controllers and DTOs
│       │   │   ├── service/      catalog, pricing, cart, account and review logic
│       │   │   ├── model/        JPA entities
│       │   │   ├── repository/   Spring Data repositories and stock update
│       │   │   ├── security/     JWT filter, roles and JSON errors
│       │   │   ├── config/       catalog startup seeder
│       │   │   └── web/          SPA fallback routing
│       │   └── resources/
│       │       ├── application.properties
│       │       └── data/catalog.json
│       └── test/                  MockMvc integration and service tests
└── frontend/
    ├── index.html
    └── assets/
        ├── css/styles.css
        ├── js/api.js
        ├── js/ui.js
        ├── js/app.js
        ├── images/
        └── vendor/qrcode.min.js
```

## 数据模型

| Entity | 主要用途 | 关键关系 |
| --- | --- | --- |
| `Product` | 商品级信息、名称、描述、基础价格、类别和共享图片 | 一个 Product 有多个 ProductVariant |
| `ProductVariant` | 可购买 SKU，保存 optionCode、颜色、尺码、图片、库存和 sellable | 多个 Variant 属于一个 Product |
| `CartItem` | 浏览器 cartId 对应的购物车行 | 指向一个 ProductVariant |
| `CustomerOrder` | 已确认订单、价格快照、配送资料和会员归属 | 一个订单有多个 OrderLine |
| `OrderLine` | 订单中已购买的颜色、尺码、数量和单价快照 | 属于一个 CustomerOrder |
| `Member` | 注册用户、BCrypt 密码 hash 和角色 | 关联 wishlist、地址、评论和订单 |
| `WishlistItem` | 会员收藏 | Member + Product |
| `DeliveryAddress` | 会员收货地址 | 属于一个 Member |
| `Review` | 评分和评论 | 属于 Member 和 Product，可标记 verified purchase |

最重要的设计是：**颜色、尺码、图片、价格和库存必须通过同一个 `optionCode` 连接**。Product 级数据用于列表和共享内容，具体可购买状态以 ProductVariant 为准。

## 请求流程

1. Spring Boot 启动时，`CatalogSeeder` 读取 `catalog.json`。
2. Seeder 保存 915 个 Product 和 2,208 个来源 Variant，并为缺少完整尺码组合的颜色扩展 deterministically generated SKUs。
3. 浏览器通过 `/api/products` 获取商品卡，通过 `/api/products/{id}` 获取详情，通过 `/api/filters` 获取当前有效的筛选标签与数量。
4. 用户选择颜色后，前端只展示该颜色对应的 gallery 和尺码。
5. 用户选择尺码后，前端定位对应的 `optionCode`，再调用 cart API。
6. Checkout 在 backend 重新检查库存、价格和请求数据，不信任前端显示值。
7. 成功后保存订单并清空购物车；失败时返回明确错误，不留下半完成订单。

## 各功能实现

### 目录与筛选

`CatalogService` 从 persistent database 读取 Product 和 Variant，然后在 service layer 应用筛选。Category、Activity、Colour 和 Size 都支持多选：

- 同一筛选类型内使用 OR。
- 不同筛选类型之间使用 AND。
- 颜色和尺码必须在同一个可售 Variant 中同时成立，不会把“黑色尺寸 M”和“白色尺寸 L”拼成一个不存在的 SKU。
- Filter counts 会使用其他已选条件重新计算上下文，因此页面标签和结果保持一致。

### 搜索、排序与分页

- 商品名或类别文本匹配 keyword。
- 搜索建议调用 `/api/search`。
- 支持 featured、newest、name 和 displayed price sorting。
- Backend 限制 page size，避免一次请求把全部 catalog 返回。

### 颜色、尺码和库存

- `ProductVariant` 是价格、图片和库存的 authority。
- 颜色切换会读取该颜色的图片组，并重新生成可售尺码。
- 每个尺码按钮显示独立库存状态。
- sold-out size 不能加入购物车；低库存状态用于 presentation 的库存演示。
- Quick Shop 和 Product Detail 使用同一套 variant data，所以两边不会出现不同结果。

### 促销价格

`PricingService` 集中处理有效价格：

```properties
app.promotion.enabled=true
app.promotion.name=Feel-Good Friday
app.promotion.discount-percent=50
```

只有带 Sale badge 的商品参与当前 campaign。有效价格、原价和折扣百分比由 API 返回，Product Card、详情页、Quick Shop、Cart、Checkout 和 OrderLine 共用同一 calculation。

### Cart 与库存事务

`CartService.checkout` 加上 `@Transactional`。库存 reservation 按 `optionCode` 固定顺序执行，减少并发 lock ordering 冲突。

`ProductVariantRepository.decrementStock` 使用 conditional update：

```text
UPDATE product_variant
SET stock_quantity = stock_quantity - requested_quantity
WHERE option_code = selected_option_code
  AND stock_quantity >= requested_quantity
```

如果更新数不是 1，表示库存不足，backend 抛出 `InsufficientStockException`。整个 transaction rollback，之前扣减的库存恢复，购物车保留。这样并发 Checkout 也不能 oversell，库存不能变成负数。

### 邮箱验证、注册与 JWT

1. 用户请求验证码。
2. Backend 生成六位 code，只在短时间内有效，并保存 hash 而不是明文。
3. 验证码错误最多尝试五次；成功一次后立即失效。
4. 用户提交 code 和 registration data。
5. 密码使用 BCrypt hash。
6. 登录成功后 backend 返回 JWT。
7. `/api/account/**` 的请求经过 `JwtAuthenticationFilter`，检查 token 和 `CUSTOMER` role。

本地 demo 默认在 UI 中显示验证码。真实邮件模式使用 `IEMS Group 10` 作为 sender，不冒充 lululemon，也不提交 SMTP password 到 repository。

### Wishlist、地址、评论和订单

- Wishlist 使用 Member ownership 保护；guest wishlist 在登录后迁移。
- Address 支持新增、修改、默认地址和删除。
- Review 支持评分、平均分、评论数量、重复提交保护和 verified purchase。
- Order History 根据 JWT 中的 member id 查询，不能通过改 URL 读取其他会员订单。
- Guest order lookup 使用 order number，页面不展示其他用户资料。

### 付款、物流和反诈骗演示

付款界面只做课堂模拟：

- 不要求真实 card number、CVV、OTP 或支付密码。
- 不调用 Alipay、WeChat Pay 或银行 API。
- 付款成功后进入 tracking simulation。
- 页面状态依次显示 payment、packing、shipping 和 delivered。
- 到达 delivered 后显示 `You Are Scammed!`。
- 最后解释这是 anti-phishing demonstration，并提醒用户独立验证可疑网站。

## 前端结构

- `api.js` 封装 fetch、JWT 和错误处理。
- `ui.js` 提供安全的 HTML escaping 和小型 UI helpers。
- `app.js` 使用 History API 管理 SPA routes，渲染首页、listing、product、cart、checkout、account 和 help pages。
- `styles.css` 负责 desktop/mobile layout、mega menu、product grid、drawers、form states 和 responsive breakpoints。
- 商品图片来自 lululemon public image CDN；网络失败时使用 included placeholder。

## 本地运行与测试

```bash
cd group10/backend
./mvnw spring-boot:run
```

打开 <http://localhost:8080>。不要直接双击 `frontend/index.html`，因为 absolute asset paths 和 REST API 需要由 Spring Boot 提供。

运行测试：

```bash
cd group10/backend
./mvnw test
```

测试覆盖 catalog/filter、authentication/token rejection、wishlist、addresses、member order isolation、reviews、verified purchases、promotion pricing、colour image data、stock decrement、insufficient-stock rollback、email verification、guest checkout 和 order lookup。

## 报告怎么写

每个成员只写自己负责的内容，并留下可验证证据。

### Target Websites - Presenter 1

写目标网站名称、链接、为什么选择它、页面范围、难度和数据快照限制。不要声称与 lululemon 有关联。

### UI Pairs - Presenter 1 汇总

Presenter 1、Presenter 3 和 Presenter 4 分别完成自己的页面组。

每个 page pair 使用相同 viewport 和 zoom。Caption 用这个结构：

```text
The replica preserves [layout or interaction].
It uses [fixed snapshot or simulated data] for [reason].
```

不要只写 “looks the same”。说明 header、filter、colour、size、cart、authentication 或 transaction 中具体哪一项被比较。

### Features and Functionalities - Presenter 1 汇总

Presenter 3 写账户安全问题，Presenter 4 写商品、折扣、库存、Checkout 和付款问题。

先写完整的 feature list，再按 domain 解释：

1. Catalog, search and filters
2. Product variants and stock
3. Promotion and cart
4. Checkout and transaction
5. Account, email verification and JWT
6. Wishlist, address and reviews
7. Payment simulation and anti-phishing

每个 feature 尽量对应一个 endpoint、class、test 或可演示 interaction。

### Selected hardest feature - Presenter 4

建议统一选择 **transactional inventory**。解释顺序是：

1. Product 与 Variant 的 schema。
2. 同一 SKU 的颜色、尺码和库存。
3. 条件 UPDATE 防止负库存。
4. 多行订单中任何一项失败都 rollback。
5. 409 response 和 cart preservation。
6. Test evidence。

这比只讲一个动画更能体现 database、backend、security 和 frontend 的整体工作。

### References - Presenter 1

列出 runtime dependencies、外部资料、图片和开源研究项目。不要把 AI 工具混进 third-party software list。

### GenAI Declaration - Presenter 1 汇总

汇总每个成员实际使用的工具，完整写明用途和人工检查方式。全员在提交前确认内容。

## Presentation 准备

- 周琦负责 Demo 视频。视频应按完整用户流程录制，并在断网时仍能播放。
- Presenter 1 负责 Introduction、Target Website、页面比较和结尾总结。
- Presenter 3 负责完整功能清单、架构、后端和安全。
- Presenter 4 负责最难功能、事务库存、付款追踪和反诈骗。
- 其他三位成员在 Google Slides 第一页填写自己的姓名。
- 每个 speaker 只使用自己负责的功能作证据，避免三个人重复讲同一部分。
- 提前把截图、视频和本地运行版本准备好，不要依赖现场临时打开官网。

## 演示页打不开时

维护一个统一的主入口：<https://zhouq3674-tech.github.io/iems5731-lululemon-hub/>。组员只使用这个入口。如果线上 Java demo 暂时不可访问：

1. 先观看周琦准备的 Demo 视频。
2. 再按本地运行步骤启动 `group10/backend`。
3. 使用 `http://localhost:8080` 查看实际页面。
4. 如果只是 GitHub Pages 项目主页打不开，使用 repository 的 README 和 `report/IMPLEMENTATION_HANDOFF.md` 阅读说明。
5. Presentation 前至少提前一天测试主入口，并把视频下载到本机作为离线备份。

不要在群里同时发布多个临时 tunnel URL。最终只保留一个主入口；临时地址只作为当天故障时的备用，并明确说明有效期。

## 提交边界

- Submission ZIP root: `group10`
- ZIP contents: `backend/` and `frontend/`
- Report PDF: submit separately
- Signed VeriGuide receipt: submit separately
- Do not place the report or receipt inside `group10.zip`
