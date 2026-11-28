# IEMS5731 Group 10 Report and Presentation Division

This plan maps the team's remaining work directly to the official report template and the course
demonstration requirements. It does not redistribute the code already completed. It divides the evidence,
report sections and presentation delivery.

## Fixed Course Facts

- Group number: `10`
- Presentation: `7 December 2026, 2:10-2:20 pm, WMY 304`
- Available presentation time: 10 minutes
- Report must use the official Word template and be submitted as a PDF.
- Source code must be submitted separately as `group10.zip`.
- The signed VeriGuide receipt must not be placed inside the source ZIP.
- At least one member must demonstrate, while attendance credit applies only to presenting members.

## Four Presenters

| Team role | Presentation part | Core responsibility |
| --- | --- | --- |
| You | Part 2 | Target-to-replica page comparison, user journey and short interaction demo |
| Member A | Part 3 | Complete feature coverage, system architecture and backend evidence |
| Member B | Part 4 | Most challenging feature: transactional inventory and anti-phishing payment flow |
| Member C | Part 1 | Introduction, target choice, page inventory and handoff into Part 2 |

All four should attend the demonstration and stand together at the end for Q&A.

## Report Blueprint

The official template's required body sections are used in this order.

The template's visual table of contents contains older headings such as "Problem definitions", "Required
components", "Use cases" and "UML sequence diagrams" that do not appear in the template body and are not in
the current course brief's required report list. Finalise the table of contents from the sections actually
included below. Add the older sections only if the instructor explicitly requires them.

### 1. Cover Page And Table Of Contents

**Owner: Member C; final check by You**

Include:

- IEMS5731, Software Design and Development, 2026-27 Term 1
- The Art of Deception: Designing Indistinguishable Web App
- lululemon UAE
- Group number `10`
- All four student IDs and full names
- Table of contents matching the final page numbers

Do not invent student IDs or names. You must provide the group roster before this section is marked complete.

### 2. Target Website

**Owner: Member C**

Use this logic:

```text
Website name
-> official URL
-> why the team selected it
-> what makes the target difficult
-> what is included in the replica
-> fixed snapshot and simulated-data limits
```

Required content:

- Name: lululemon UAE
- Link: `https://www.lululemon.me/en-ae/c/on-sale`
- Target choice: strong visual hierarchy, product filtering, colour and size variants, discount presentation,
  account features, cart and checkout flow
- Difficulty: the live catalog changes, stock is time-sensitive, and many interactions depend on consistent
  product/variant data
- Honest limitation: the implementation uses a fixed UAE catalog snapshot and simulated local inventory

The report should not imply that product images, prices or inventory are owned data.

### 3. UI Pairs

**All members capture their assigned pages; Member C assembles the two-column template table; You verify**

Use identical browser viewport and zoom for both screenshots. Default: `1440x900`, browser zoom `100%`.

| Page or flow | Screenshot owner |
| --- | --- |
| Home | Member C |
| Women | Member C |
| Men | Member C |
| Accessories | Member C |
| Feel-Good Friday / Sale | You |
| Search and filter results | You |
| Product detail with colour and size interaction | You |
| Shopping bag | You |
| Login / registration with email verification | Member A |
| Account profile / addresses | Member A |
| Wish list and product reviews | Member A |
| Member order history / order lookup | Member A |
| Checkout | Member B |
| Visa / Alipay / WeChat payment selection | Member B |
| QR payment success and shipment tracking | Member B |
| `You Are Scammed!` anti-phishing result | Member B |
| Stores and Help/Information pages | Member B; split only if the table becomes too long |

For every pair, write a short caption:

```text
The replica preserves [layout or interaction]. It differs in [data/static implementation] because [reason].
```

Do not merely write "looks the same". Name the page structure, controls or interaction that is being compared.

### 4. Features And Functionalities

**All members contribute their assigned feature subsection; Member C compiles the final list**

Use grouped paragraphs followed by a concise checklist.

#### You: Catalog And Shopping Interaction

- Responsive lululemon-style homepage and navigation
- Women, Men, Accessories, Shop and campaign pages
- Keyword search
- Category, activity, colour and size filters
- Multi-select filtering with OR within a filter type and AND across types
- Sorting by relevance, newest, name and displayed price
- Colour-specific product images
- Product-specific sizes and stock counts
- Quick Shop colour and size selection
- Wish-list heart interaction

#### Member A: Accounts, Security And Backend

- Java 17 and Spring Boot application
- Spring MVC REST APIs
- Spring Data JPA and H2 database
- BCrypt password hashing
- Stateless JWT authentication
- Email verification codes before registration/payment unlock
- Member profile and persistent wish list
- Delivery address management
- Product reviews and verified-purchase detection
- Member order isolation and order-history retrieval
- JSON 401/403/409 error handling

#### Member B: Commerce State And Demonstration Flow

- Deterministic Feel-Good Friday pricing
- Discount price, compare-at price and percentage saved
- Cart quantity and stock limits
- Transactional stock reservation and whole-order rollback
- Checkout validation and order confirmation
- Simulated Visa, Alipay and WeChat payment selection
- QR-accessible payment-success page
- Five-stage shipment timeline
- Delivered-state phone notification
- Anti-phishing scam reveal and safety explanation

#### Member C: Project Scope And Evidence Consolidation

- Build the complete feature list from the three subsections above
- Attach the final source-code location or screenshot evidence references
- Add the honest limitations: fixed catalog snapshot, simulated inventory, simulated payment and no real
  lululemon affiliation

### 5. References

**Owner: Member C; source material and final check by You**

Use `report/IEMS5731_Group10_References_and_AI_Usage.docx` as the approved source.

Include:

- Java/Spring dependencies and licences
- Product data and image sources
- Open-source repositories studied
- Cloudflare presentation hosting
- Browser Canvas colour-sampling implementation

Do not list Codex, Claude or other AI tools as third-party libraries. They belong in the GenAI declaration.

### 6. Declaration For The Use Of GenAI Tools

**Owner: You; all members review before submission**

Use the existing declaration in:

`report/IEMS5731_Group10_References_and_AI_Usage.docx`

Every member should confirm whether they personally used additional AI tools. If someone used another tool,
add it honestly before final submission.

### 7. Signed VeriGuide Receipt

**Owner: You as group leader**

Only one member submits the final report to VeriGuide and signs the receipt on behalf of the group. Follow the
course instruction not to submit the report multiple times.

## Presentation Blueprint

The presentation must follow the brief's three-part structure:

```text
Introduction
-> Compare and contrast every page
-> Complete feature list
-> Detailed explanation of one selected challenging feature
```

### 10-Minute Run Sheet

| Time | Part | Speaker | Logical flow |
| --- | --- | --- | --- |
| 0:00-1:30 | Part 1 | Member C | Introduction -> target website -> why chosen -> target difficulty -> page inventory -> handoff |
| 1:30-4:00 | Part 2 | You | Page-pair overview -> rapid comparisons -> user journey -> short colour/size/stock demo -> handoff |
| 4:00-6:20 | Part 3 | Member A | Architecture -> complete feature list -> data model -> security -> why inventory is the hardest feature -> handoff |
| 6:20-9:10 | Part 4 | Member B | Selected hardest feature -> transactional stock -> rollback evidence -> promotion/payment/tracking -> anti-phishing |
| 9:10-10:00 | Closing | You or Member C | Limitations -> evidence/test summary -> conclusion -> invite Q&A |

### Slide Structure

| Slide | Content | Speaker |
| --- | --- | --- |
| 1 | Title, Group 10, project name, presenter roles | Member C |
| 2 | Target website: URL, why lululemon UAE, difficulty | Member C |
| 3 | Replicated page and flow inventory | Member C |
| 4 | Side-by-side: Home and category structure | You |
| 5 | Side-by-side: Sale, search and filters | You |
| 6 | Side-by-side: Product detail, colour, sizes and stock | You |
| 7 | Side-by-side: Account, cart and checkout journeys | You |
| 8 | Complete feature map from visual layer to backend layer | Member A |
| 9 | Architecture: browser -> REST -> service -> JPA/H2 | Member A |
| 10 | Selected challenge: same-SKU selection and transactional inventory | Member A |
| 11 | Live proof: colour -> size -> stock limit -> checkout conflict/rollback | Member B |
| 12 | Promotion -> payment simulation -> delivery tracking -> scam reveal | Member B |
| 13 | Limitations, data snapshot, test evidence and conclusion | You |

If the course strictly enforces 10 minutes with no Q&A, slide 13 becomes a 30-second conclusion. If questions
are outside the 10 minutes, use the full minute.

### Exact Handoff Language

**Member C to You:**

> We have introduced the target and our page coverage. I will pass to [You], who will compare the replica
> directly with the original pages and walk through the user journey.

**You to Member A:**

> The pages look familiar from the customer's side. Next is the implementation beneath those screens,
> including our complete feature set and the hardest engineering challenge.

**Member A to Member B:**

> The core challenge is keeping colour, size and stock consistent during checkout. We will now show the
> transaction, the failure case and the anti-phishing payment demonstration.

**Member B to closer:**

> Those controls demonstrate the technical work and the educational purpose of the project. We will finish
> with our data limitations and verification evidence.

## Page Comparison Presentation Rule

The brief requires comparing pages one by one. With a 10-minute slot, use pre-built side-by-side slides:

- Show page pair for 10-20 seconds.
- State one preserved feature and one deliberate difference.
- Open the live site only for the product colour/size/stock sequence.

This covers every page without wasting time waiting for live navigation.

## Evidence Standard For Each Member

Every completed subsection must provide:

- the page or feature name;
- the screenshot, URL, file path or API evidence;
- a one-sentence explanation of the user-visible behavior;
- the report wording in the shared document or GitHub issue comment.

Do not accept "I tested it" without an artifact.

## Suggested Deadlines

| Date | Deadline |
| --- | --- |
| 29 November | Every member accepts a section and submits an outline |
| 30 November | Every member submits report text and assigned page-pair screenshots |
| 1 December | Full report assembled in the official template |
| 2 December | Technical claims and screenshots verified |
| 3 December | PPT first draft complete |
| 4 December | Complete run-through and fix handoffs |
| 5 December | Second rehearsal and backup demo video |
| 6 December | Final report PDF, source ZIP and presentation freeze |
| 7 December | Group 10 demonstration, WMY 304, arrive early |
| 8 December | Final Blackboard submission deadline |

## Submission Ownership

- **Report PDF:** assembled with the official template, reviewed by all, submitted once through the required
  Blackboard/VeriGuide process.
- **Source ZIP:** root folder `group10`, then `group10.zip`; report and VeriGuide receipt stay outside the ZIP.
- **Presentation slides:** PDF backup copy plus the editable source file.
- **Demo:** live URL, local copy and recorded fallback video.

