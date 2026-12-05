# IEMS5731 Group 10 References and Generative AI Usage

**Project:** lululemon UAE web application

**Prepared:** 6 December 2026

## References

### Runtime and development dependencies

| Software | Version | Licence | Use in this project |
| --- | --- | --- | --- |
| Java SE / OpenJDK | 17 | GPLv2 with Classpath Exception | Java runtime and compiler for the Spring Boot backend. |
| Apache Maven Wrapper | 3.9.9 | Apache-2.0 | Reproducible backend build and test execution. |
| Spring Boot | 3.3.5 | Apache-2.0 | Application configuration, dependency management, embedded server and REST API. |
| Spring Framework | 6.1.14 | Apache-2.0 | Dependency injection, MVC controllers and web request handling. |
| Spring Security | 6.3.4 | Apache-2.0 | Stateless JWT authentication, role checks and JSON 401/403 responses. |
| Spring Data JPA | 3.3.5 | Apache-2.0 | Repository abstraction and transactional persistence. |
| Hibernate ORM | 6.5.3.Final | LGPL-2.1-or-later | JPA implementation and object-relational mapping. |
| Hibernate Validator | 8.0.1.Final | Apache-2.0 | Bean Validation for account, address, review and checkout requests. |
| HikariCP | 5.1.0 | Apache-2.0 | JDBC connection pool. |
| H2 Database Engine | 2.2.224 | MPL-2.0 or EPL-1.0 | Local file database used for products, accounts, carts, reviews and orders. |
| JJWT | 0.12.6 | Apache-2.0 | Creation and verification of signed bearer tokens. |
| Jakarta Mail / Eclipse Angus Mail | 2.0.3 | EPL-2.0 or GPL-2.0 with Classpath Exception | Optional SMTP delivery for the course-demo verification code. |
| Embedded Apache Tomcat | 10.1.31 | Apache-2.0 | Servlet container used by Spring Boot. |
| Jackson | 2.17.2 | Apache-2.0 | JSON serialization and deserialization. |
| SLF4J and Logback | 2.0.16 / 1.5.11 | MIT / EPL-1.0 or LGPL-2.1 | Application logging and runtime diagnostics. |
| QRCode.js | 1.0.0 | MIT | Local QR generation for the simulated payment flow. |
| JUnit 5 / Spring Boot Test / AssertJ | Boot-managed | EPL-2.0 / Apache-2.0 | Automated unit and integration testing. |
| Python | 3.12 | PSF License | Catalog conversion, UI-pair screenshot automation and report-assembly scripts. |
| Node.js and Playwright | 24.22 / 1.62.1 | MIT / Apache-2.0 | Headless browser interaction tests, responsive checks and UI-pair screenshot capture. |
| Pillow | 13.0.0 | HPND | Image conversion, contact sheets and visual comparison artefacts. |
| python-docx | 1.2.0 | MIT | Generation and editing of the references and report DOCX files. |

### External data, images and services

| Resource | Location | Terms | Use |
| --- | --- | --- | --- |
| louisuy/lll-api-playground | https://github.com/louisuy/lll-api-playground | No licence file was declared when accessed | Public UAE product response used as a fixed educational catalog snapshot. |
| lululemon image CDN | https://images.lululemon.com | Brand-owned content; used for coursework only | External product imagery referenced for visual comparison; ownership is not claimed. |
| lululemon UAE storefront | https://www.lululemon.me/en-ae/c/on-sale | Reference website | Layout, navigation and interaction reference for the course replica. |
| GitHub | https://github.com | Service | Source discovery, repository access and open-source licence inspection. |

The dataset source did not declare a licence file when accessed. It is used only as a fixed, non-commercial coursework snapshot. Product names and images remain the property of their owners. This project is not affiliated with lululemon athletica.

### Open-source research references

| Project | Revision / version | Licence | Use |
| --- | --- | --- | --- |
| [mall](https://github.com/macrozheng/mall) | dcaa93b | Apache-2.0 | Spring Security/JWT, member account, address, order and inventory architecture. |
| [litemall](https://github.com/linlinjava/litemall) | a1ef964 | MIT | Review, favourite, address and order-flow concepts. |
| [ecommerce-spring-reactjs](https://github.com/merikbest/ecommerce-spring-reactjs) | 464e610 | MIT | Spring JPA authentication and review concepts. |
| [mall-app-web](https://github.com/macrozheng/mall-app-web) | b1eb3cd | Apache-2.0 | Responsive storefront and filter interaction patterns. |
| [mall-admin-web](https://github.com/macrozheng/mall-admin-web) | 81fc17e | Apache-2.0 | Admin information architecture studied only. |
| [Craft Anything](https://github.com/storytold/craft-anything) | 0.6.1 | Apache-2.0 | Downloaded and evaluated for visual capture; not included in runtime code. |
| [REA](https://github.com/morluto/rea) | 42bbf33 | MIT | Research only; not incorporated. |
| [AI Website Cloner Template](https://github.com/JCodesMore/ai-website-cloner-template) | 5426e0e | MIT | Research only; not incorporated. |
| [Replica](https://github.com/albertirgi/replica) | 6e79299 | MIT | Research only; not incorporated. |
| [webEmbedding](https://github.com/KeiaiLab/webEmbedding) | 0a2f792 | MIT | Research only; not incorporated. |
| [hisonlin/lululemon-clone](https://github.com/hisonlin/lululemon-clone) | repository reviewed 6 December 2026 | No licence file was verified for reuse | Public repository inspected as a comparison project; no source code was incorporated. |
| [Sangavi002/Lululemon-clone](https://github.com/Sangavi002/Lululemon-clone) | repository reviewed 6 December 2026 | No licence file was verified for reuse | Public repository inspected for React storefront comparison; no source code was incorporated. |

**Public demonstration hosting.** Cloudflare Quick Tunnel (cloudflared 2026.11.2, Apache-2.0) may expose the locally running application through a temporary HTTPS address during presentation. It is presentation infrastructure, is not bundled with the application and does not alter application data.

**Image colour sampling.** The final swatch implementation uses the browser Canvas API to sample the selected product variant image. ColorThief (CC BY 2.5), node-vibrant (MIT) and color-name (MIT) were evaluated; no third-party colour-extraction package is bundled.

## Declaration for the use of GenAI tools

Group 10 used generative AI as a coding, review and documentation assistant. The team selected the project scope, supplied the target website and requirements, reviewed generated output, ran the application, and remains responsible for every submitted file and statement.

| AI tool | Date / version | How it was used | Verification and human control |
| --- | --- | --- | --- |
| OpenAI Codex (GPT-5) | 6 December 2026 | Requirements analysis; Java/Spring Security development; live official-site comparison; responsive storefront redesign; catalogue, filter, colour, SKU, bag and checkout work; payment and anti-phishing simulation; automated tests; browser QA; screenshots, report assembly and release packaging. | Reviewed against the running application and checked with 28 passing tests, browser walkthroughs at multiple viewport sizes, screenshot inspection and manual comparison with the official UAE site. |
| Anthropic Claude Code | 2.1.332; 5-6 December 2026 | Independent read-only review of official-site UI parity, the product-to-bag-to-checkout flow, guest-checkout state, form validation and related regression risks. | Suggestions were reproduced against the code or running site before use. Incorrect or unsupported recommendations were rejected; final edits and verification were performed in the main Codex session. |
| DeepSeek Harness / DeepSeek model agents | 6 December 2026 | Parallel attempts to inspect the official page and the local visual implementation. | No unreviewed generated code was adopted. The main Codex session independently derived and verified the final changes from browser and source evidence. |

### Scope and controls

- AI assisted with code scaffolding, debugging, interface work, tests and documentation.
- Compilation, 28 automated tests and browser walkthroughs at desktop and mobile sizes verified the integrated result.
- The Java backend enforces authentication, validation and inventory; the frontend is not the authority.
- Suggestions that conflicted with the brief, data model or observed behaviour were rejected or corrected.
- No real customer records, production credentials, card details or government identifiers were deliberately supplied.
- No generative image model was used; product photography is referenced from the public lululemon image CDN.
- The payment page is a non-transactional classroom simulation and ends with the anti-phishing explanation.
- Claude Code and DeepSeek Harness served as review assistants; Codex performed the final implementation, audit and corrective work.

Group number: 10     Declared by: ________________________

Date: 6 December 2026
