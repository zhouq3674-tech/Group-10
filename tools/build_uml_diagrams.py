#!/usr/bin/env python3

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "evidence" / "diagrams"
OUT.mkdir(parents=True, exist_ok=True)

INK = "#171717"
MUTED = "#66645f"
LINE = "#b8b6ae"
PANEL = "#f7f7f4"
WASH = "#efefeb"
RED = "#9e202a"
WHITE = "#ffffff"


def font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont:
    path = (
        "/System/Library/Fonts/Supplemental/Arial Bold.ttf"
        if bold
        else "/System/Library/Fonts/Supplemental/Arial.ttf"
    )
    return ImageFont.truetype(path, size=size)


def center_text(draw, box, text, text_font, fill=INK, spacing=5):
    left, top, right, bottom = box
    bounds = draw.multiline_textbbox((0, 0), text, font=text_font, spacing=spacing, align="center")
    width = bounds[2] - bounds[0]
    height = bounds[3] - bounds[1]
    draw.multiline_text(
        ((left + right - width) / 2, (top + bottom - height) / 2),
        text,
        font=text_font,
        fill=fill,
        spacing=spacing,
        align="center",
    )


def box(draw, bounds, title, detail="", *, fill=WHITE, outline=LINE, title_size=31):
    draw.rounded_rectangle(bounds, radius=18, fill=fill, outline=outline, width=3)
    left, top, right, bottom = bounds
    if detail:
        title_font = font(title_size, True)
        detail_font = font(24)
        title_box = (left + 18, top + 14, right - 18, top + 66)
        center_text(draw, title_box, title, title_font)
        draw.multiline_text(
            ((left + right) / 2, top + 72),
            detail,
            font=detail_font,
            fill=MUTED,
            anchor="ma",
            align="center",
            spacing=5,
        )
    else:
        center_text(draw, bounds, title, font(title_size, True))


def arrow(draw, points, *, color=INK, width=4, head=14, dashed=False):
    for start, end in zip(points, points[1:]):
        if dashed:
            x1, y1 = start
            x2, y2 = end
            length = max(abs(x2 - x1), abs(y2 - y1))
            for offset in range(0, int(length), 22):
                ratio1 = offset / length
                ratio2 = min((offset + 11) / length, 1)
                draw.line(
                    (
                        x1 + (x2 - x1) * ratio1,
                        y1 + (y2 - y1) * ratio1,
                        x1 + (x2 - x1) * ratio2,
                        y1 + (y2 - y1) * ratio2,
                    ),
                    fill=color,
                    width=width,
                )
        else:
            draw.line((*start, *end), fill=color, width=width)
    x1, y1 = points[-2]
    x2, y2 = points[-1]
    if x1 == x2:
        direction = 1 if y2 > y1 else -1
        draw.polygon(
            [(x2, y2), (x2 - head, y2 - direction * head), (x2 + head, y2 - direction * head)],
            fill=color,
        )
    else:
        direction = 1 if x2 > x1 else -1
        draw.polygon(
            [(x2, y2), (x2 - direction * head, y2 - head), (x2 - direction * head, y2 + head)],
            fill=color,
        )


def label(draw, x, y, text, *, size=23, fill=INK, anchor="lm"):
    draw.text((x, y), text, font=font(size, True), fill=fill, anchor=anchor)


def component_diagram() -> Path:
    image = Image.new("RGB", (2200, 1220), WHITE)
    draw = ImageDraw.Draw(image)
    draw.text((100, 66), "Runtime component architecture", font=font(48, True), fill=INK)
    draw.text(
        (100, 126),
        "Browser-side storefront, Spring Boot application layers and persistence",
        font=font(27),
        fill=MUTED,
    )

    draw.rounded_rectangle((80, 215, 580, 1035), radius=30, outline=RED, width=4)
    draw.text((115, 245), "CLIENT", font=font(24, True), fill=RED)
    box(draw, (125, 330, 535, 500), "Browser / SPA", "HTML • CSS • JavaScript\nHistory API and responsive UI")
    box(draw, (125, 560, 535, 760), "API client", "Fetch • Bearer token\nError and loading states")
    box(draw, (125, 835, 535, 965), "External assets", "Product imagery", fill=PANEL)

    draw.rounded_rectangle((650, 215, 1690, 1035), radius=30, outline=INK, width=4)
    draw.text((685, 245), "SPRING BOOT 3.3.5", font=font(24, True), fill=INK)
    box(draw, (710, 320, 1010, 455), "JWT filter", "Authentication and roles", fill=PANEL)
    box(draw, (1080, 320, 1630, 455), "REST controllers", "Catalog • Cart • Order • Account", fill=PANEL)
    box(draw, (710, 535, 1010, 720), "Domain services", "Catalog • Pricing\nCart • Account • Email")
    box(draw, (1080, 535, 1630, 720), "Repositories", "Spring Data JPA\nTransactions and ownership")
    box(draw, (895, 805, 1445, 955), "H2 database", "Products • variants • carts • orders\nmembers • addresses")

    draw.rounded_rectangle((1810, 330, 2120, 500), radius=18, fill=WHITE, outline=LINE, width=3)
    center_text(draw, (1810, 330, 2120, 500), "Image CDN", font(30, True))
    draw.text((1835, 510), "external", font=font(22), fill=MUTED)
    draw.rounded_rectangle((1810, 660, 2120, 800), radius=18, fill=PANEL, outline=LINE, width=3)
    center_text(draw, (1810, 660, 2120, 800), "catalog.json", font(24, True))
    draw.text((1835, 812), "seeded at startup", font=font(21), fill=MUTED)

    arrow(draw, [(535, 415), (710, 415)], width=4)
    label(draw, 622, 390, "JSON / HTTPS", size=21, anchor="mm")
    arrow(draw, [(1010, 388), (1080, 388)], color=RED, dashed=True, width=3)
    label(draw, 1045, 355, "authorise", size=18, fill=RED, anchor="mm")

    arrow(draw, [(1350, 455), (1350, 535)])
    label(draw, 1375, 490, "calls", size=21)
    arrow(draw, [(1010, 628), (1080, 628)])
    label(draw, 1044, 603, "uses", size=20)
    arrow(draw, [(1350, 720), (1350, 805)])
    label(draw, 1370, 760, "persists", size=21)
    arrow(draw, [(1445, 880), (1810, 730)], color=MUTED, dashed=True, width=3)
    label(draw, 1518, 735, "seed", size=19, fill=MUTED)
    arrow(draw, [(535, 875), (1810, 415)], color=MUTED, dashed=True, width=3)
    label(draw, 1170, 895, "images", size=19, fill=MUTED)

    draw.text(
        (100, 1110),
        "The JWT filter protects member routes; catalogue and guest order lookup remain public.",
        font=font(23),
        fill=MUTED,
    )
    path = OUT / "component-architecture.png"
    image.save(path)
    return path


def sequence_diagram() -> Path:
    image = Image.new("RGB", (2200, 1480), WHITE)
    draw = ImageDraw.Draw(image)
    draw.text((90, 55), "Key flow: colour/size selection to order", font=font(48, True), fill=INK)
    draw.text(
        (90, 115),
        "One optionCode is carried from the visible variant through transactional checkout",
        font=font(27),
        fill=MUTED,
    )

    actors = [
        (240, "User"),
        (610, "Storefront UI"),
        (1020, "REST controller"),
        (1420, "Domain service"),
        (1820, "Repository + H2"),
    ]
    for x, name in actors:
        draw.rounded_rectangle((x - 130, 205, x + 130, 280), radius=16, fill=PANEL, outline=LINE, width=3)
        center_text(draw, (x - 130, 205, x + 130, 280), name, font(23, True))
        for y in range(305, 1380, 24):
            draw.line((x, y, x, y + 12), fill="#c9c7c1", width=3)

    message_font = font(20)

    def message(start, end, y, text, *, color=INK, dashed=False):
        arrow(draw, [(start, y), (end, y)], width=4, color=color, dashed=dashed)
        label(draw, (start + end) / 2, y - 25, text, size=20, anchor="mm", fill=color)

    # Product selection and variant lookup.
    message(240, 610, 340, "1  Select colour and available size")
    arrow(draw, [(610, 410), (670, 410), (670, 450), (610, 450)], width=3)
    label(draw, 680, 430, "2  resolve optionCode", size=20)
    message(610, 1020, 510, "3  GET /api/products/{id}")
    message(1020, 1420, 590, "4  product(id)")
    message(1420, 1820, 670, "5  read variants and stock")
    message(1020, 610, 750, "6  return colour, size and stock", color=RED, dashed=True)

    # Cart validation.
    message(610, 1020, 830, "7  POST cart item\nproductId + optionCode")
    message(1020, 1420, 920, "8  add(cartId, optionCode, quantity)")
    message(1420, 1820, 1000, "9  validate same optionCode and stock")

    # Transactional checkout.
    draw.rounded_rectangle((1130, 1045, 2160, 1285), radius=22, outline=RED, width=4)
    label(draw, 1160, 1072, "TRANSACTION", size=20, fill=RED)
    message(610, 1020, 1110, "10  POST /api/cart/{id}/checkout")
    message(1020, 1420, 1165, "11  checkout(cartId, customer)")
    message(1420, 1820, 1220, "12  conditional stock decrement")
    message(1420, 1820, 1265, "13  save order + immutable lines + clear cart")

    message(1420, 1020, 1335, "14  success or stock conflict", color=RED, dashed=True)
    message(1020, 610, 1400, "15  200 + orderNumber / 409", color=RED, dashed=True)
    message(610, 240, 1440, "16  confirmation or remediation", color=RED, dashed=True)

    draw.rounded_rectangle((1110, 1360, 2140, 1450), radius=18, fill="#fff2f2", outline=RED, width=3)
    draw.text(
        (1140, 1380),
        "409 path: rollback stock decrement, order creation and cart changes",
        font=font(21, True),
        fill=RED,
    )
    draw.text(
        (100, 1510),
        "The selected colour and size resolve to the same optionCode at selection, cart validation and checkout.",
        font=font(22),
        fill=MUTED,
    )
    path = OUT / "sku-order-sequence.png"
    image.save(path)
    return path


if __name__ == "__main__":
    print(component_diagram())
    print(sequence_diagram())
