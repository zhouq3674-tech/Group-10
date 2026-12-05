# Open-Source Reference Projects

The tools below were downloaded into `opensource-references/`, except Craft Anything, which is a signed release binary in `tools/craft-anything/`.

## Downloaded tools

| Project | Local copy | Licence | Use in this project |
| --- | --- | --- | --- |
| [Craft Anything](https://github.com/storytold/craft-anything) | `tools/craft-anything/` | Apache-2.0 | Website capture, evidence collection, rebuild planning, visual comparison |
| [REA](https://github.com/morluto/rea) | `opensource-references/rea/` (`42bbf33`) | MIT | MCP-based reverse engineering and runtime inspection reference |
| [AI Website Cloner Template](https://github.com/JCodesMore/ai-website-cloner-template) | `opensource-references/ai-website-cloner-template/` (`5426e0e`) | MIT | Reconnaissance, design-token extraction, component specification, visual-diff workflow |
| [Replica](https://github.com/albertirgi/replica) | `opensource-references/replica/` (`6e79299`) | MIT | Capture-and-score workflow for layout, pixels, and motion |
| [webEmbedding](https://github.com/KeiaiLab/webEmbedding) | `opensource-references/webEmbedding/` (`0a2f792`) | MIT | Source-first website capture and fidelity verification |

Craft Anything was downloaded as `craft-anything-cli-0.6.1-macos-universal.zip`. The extracted binary reports version `0.6.1`. Its SHA-256 checksum matches the project's signed release manifest (`ddbae05f52a5526e149f656b0b44cf73a60ad9ec0a33d718f330bf231b988c2f`).

## Related e-commerce repositories reviewed

These repositories are useful as feature references, but were not copied into the submission because they do not state a clear reusable licence.

| Project | Stack | Useful ideas |
| --- | --- | --- |
| [hisonlin/lululemon-clone](https://github.com/hisonlin/lululemon-clone) | React, Redux, Express | Product filters, cart editing, save-for-later, checkout flow |
| [Sangavi002/Lululemon-clone](https://github.com/Sangavi002/Lululemon-clone) | React, Chakra UI, JSON server | Product browsing and simple cart |
| [EiadSS/Ecommerce-Clothing-Store](https://github.com/EiadSS/Ecommerce-Clothing-Store) | Spring Boot, React, MySQL | Java REST API and clothing-store structure |

The current project was implemented independently in Java and plain JavaScript. No source code from the unlicensed repositories above was incorporated.

## Downloaded Java commerce architecture references

These repositories were downloaded for architecture and feature study. The current app does not compile them into its source tree.

| Project | Local copy | Licence | Revision | Best modules to study |
| --- | --- | --- | --- | --- |
| [mall](https://github.com/macrozheng/mall) | `opensource-references/java-commerce/mall/` | Apache-2.0 | `dcaa93b` | Spring Security 6, JWT, member, cart, order, address, coupon, wish list, history |
| [litemall](https://github.com/linlinjava/litemall) | `opensource-references/java-commerce/litemall/` | MIT | `a1ef964` | Reviews, favourites, footprints, addresses, order flow |
| [ecommerce-spring-reactjs](https://github.com/merikbest/ecommerce-spring-reactjs) | `opensource-references/java-commerce/ecommerce-spring-reactjs/` | MIT | `464e610` | JPA, JWT/OAuth2, profile, review, admin endpoints |
| [mall-app-web](https://github.com/macrozheng/mall-app-web) | `opensource-references/java-commerce/mall-app-web/` | Apache-2.0 | `b1eb3cd` | Responsive storefront interaction patterns |
| [mall-admin-web](https://github.com/macrozheng/mall-admin-web) | `opensource-references/java-commerce/mall-admin-web/` | Apache-2.0 | `81fc17e` | Product, order, member, and promotion admin screens |

The detailed feature mapping and implementation order are in [FEATURE_GAP_AND_REFERENCE_MAP.md](./FEATURE_GAP_AND_REFERENCE_MAP.md).

## Practical recommendation

Use Craft Anything when a team needs to gather page structure, fonts, sizes, colours and screenshots at several viewport widths. Use Replica after changes to generate a visual score and identify remaining differences. Keep the report's UI pairs captured at the same browser width and zoom.

For the final December 2026 comparison, the official UAE storefront was opened through the authenticated in-app browser at `https://www.lululemon.me/en-ae`. Playwright captured the local replica at `1440x900` and `390x844`, and the report uses live official screenshots where a public page was available. Account-only states, a real order confirmation and the unavailable review module were explicitly marked rather than fabricated.
