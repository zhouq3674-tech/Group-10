# 90-Second Demo Video Script

Use this recording as a backup for the live presentation. The live site remains the primary demonstration.

## Before Recording

- Record at 1440x900 or 1920x1080 with browser zoom at 100%.
- Use a clean browser profile with unrelated tabs and extensions hidden.
- Turn on Do Not Disturb to suppress notifications.
- Warm the public site and open every route once.
- Keep the cursor movement slow and visible.
- Record in one take, then trim the beginning and end.
- Export MP4/H.264 at 1080p. Keep the final file below 200 MB.

## Shot List

| Time | Visual | Suggested narration |
| --- | --- | --- |
| 0:00-0:08 | Homepage hero and navigation | "This is our lululemon UAE storefront replica, built with Java, Spring Boot and a responsive frontend." |
| 0:08-0:20 | Feel-Good Friday page | "The campaign applies a deterministic discount across the catalog so the demonstration is repeatable." |
| 0:20-0:32 | Color filters and a multi-color product | "Filters combine within one category and require color and size to match the same sellable SKU." |
| 0:32-0:43 | Product color and size selection | "Each color has its own image, size matrix and stock count. Low-stock and sold-out states are visible." |
| 0:43-0:53 | Add to bag and cart | "The cart preserves the selected variant image, checks inventory and blocks quantities above available stock." |
| 0:53-1:03 | Account or email verification | "Accounts use JWT authentication and email verification codes before sandbox payment is unlocked." |
| 1:03-1:15 | Alipay or WeChat QR screen | "The QR flow is a classroom simulation and does not connect to a real payment provider." |
| 1:15-1:26 | Delivery timeline | "After simulated payment, the tracking page advances through packing, shipping and delivery." |
| 1:26-1:36 | You Are Scammed reveal | "The final notification reveals the educational purpose: users should verify domains and never trust one success screen." |

## Voiceover Guidance

Speak in short sentences and avoid listing every technical detail. Explain what the audience should notice:

1. What changed on screen.
2. Why the behavior is correct.
3. Which user decision it supports.

Do not claim that the QR payment or inventory values are real production transactions.

## Recording Tools

- Use QuickTime Player's screen-recording mode for a simple one-screen take.
- Use OBS if you need separate microphone and screen tracks.
- Use CapCut, iMovie or DaVinci Resolve for trimming, subtitles and cursor emphasis.
- Use only music the project has permission to include.

## Presentation-Day Fallback

Keep these three versions:

1. Live website.
2. Local `http://localhost:8080` copy.
3. This recorded video.

If the network or public tunnel fails, open the video immediately and explain that the recording was produced from the same final build.
