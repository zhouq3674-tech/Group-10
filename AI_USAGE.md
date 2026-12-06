# Generative AI Usage Declaration

**Course:** IEMS5731 Software Design and Development

**Group:** 10

**Project:** lululemon UAE Storefront

**Date:** 6 December 2026

Group 10 used generative AI as a coding, review and documentation assistant. The group selected the scope, supplied the target website and requirements, reviewed the generated output, ran the application, and remains responsible for all submitted files.

## Tools and scope

| Tool | Use | Human verification |
| --- | --- | --- |
| OpenAI Codex (GPT-5) | Requirements analysis; Java and Spring Security development; official-site comparison; responsive storefront and information-page redesign; filters, colour, SKU, inventory, cart and checkout work; payment and anti-phishing simulation; tests, screenshots, report assembly and packaging. | Codex changes were compiled and checked against the running application. The backend test suite passed 27 tests. Desktop and mobile browser journeys covered filters, product variants, Quick Shop, careers filtering and navigation. |
| Anthropic Claude Code 2.1.332 | Independent read-only review of official-site UI parity, the product-to-bag-to-checkout flow, guest-checkout state, form validation and regression risks. | Suggestions were checked against source code or reproduced in the browser before use. Unsupported recommendations were rejected. Final edits were integrated and verified in the main Codex session. |
| DeepSeek Harness / DeepSeek model agents | Parallel attempts to inspect the official page and local visual implementation. | No unreviewed generated code was adopted. The main Codex session independently derived and verified the final changes from source, browser and screenshot evidence. |

## Human controls

- The Java backend remains authoritative for authentication, inventory validation and checkout.
- The final build passed 27 automated tests.
- Browser checks covered `1440x900` and `390x844`, with extra layout checks at 1024, 901, 900, 768 and 601 pixels.
- No real customer records, production credentials, card details or government identifiers were deliberately supplied.
- No generative image model was used. Official and product imagery remains attributed to the original rights holders.
- The payment page is a non-transactional classroom simulation and ends with the anti-phishing explanation.
- AI-generated prose and code were reviewed for accuracy, attribution and consistency with the course brief.

## Detailed references

The complete third-party software, imagery, open-source research and AI-use table is provided in:

- [References and Generative AI Usage](./report/IEMS5731_Group10_References_and_AI_Usage.md)
- [References and Generative AI Usage DOCX](./report/IEMS5731_Group10_References_and_AI_Usage.docx)

Group number: 10

Declared by: ________________________

Date: 6 December 2026
