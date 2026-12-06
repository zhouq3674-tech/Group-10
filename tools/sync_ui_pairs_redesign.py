#!/usr/bin/env python3

from pathlib import Path

from docx import Document

from build_ui_pairs_report import insert_picture


ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "report" / "IEMS5731_Group10_Report_UI_Final_v7_2026-12-06.docx"
TARGET = ROOT / "report" / "IEMS5731_Group10_Report_UI_Final_v8_2026-12-06.docx"
REPLICA = ROOT / "evidence" / "ui-pairs" / "replica"

REPLACEMENT_FILES = {
    1: "01-home.png",
    2: "02-women.png",
    3: "03-men.png",
    4: "04-accessories.png",
    5: "05-full-catalogue.png",
    6: "06-sale.png",
    7: "07-search-results.png",
    8: "08-search-suggestions.png",
    9: "09-multi-select-filters.png",
    10: "10-product-details.png",
    11: "11-quick-shop.png",
    12: "13-shopping-bag-drawer.png",
    13: "14-shopping-bag.png",
    14: "15-checkout.png",
    15: "16-sign-in.png",
    16: "17-create-account.png",
    17: "18-email-verification.png",
    18: "19-account-dashboard.png",
    19: "20-delivery-addresses.png",
    20: "21-wish-list.png",
    21: "22-order-history.png",
    22: "23-order-lookup.png",
    23: "24-order-confirmation.png",
    24: "25-store-listing.png",
    25: "26-store-details.png",
    26: "27-help.png",
    27: "28-sustainability.png",
    28: "29-careers.png",
    29: "30-inclusion.png",
    30: "31-privacy.png",
    31: "32-returns.png",
    32: "33-ordering-payment.png",
    33: "34-delivery.png",
    34: "35-payment-simulation.png",
    35: "36-delivery-simulation.png",
    36: "37-anti-fraud.png",
    37: "38-mobile-navigation.png",
}

CAPTION_UPDATES = {
    10: "CHECK: both pages use the same two-column gallery/detail hierarchy. The capture uses different products because the replica's current filtered result differs; colour, size, stock and add-to-bag behaviour were verified independently.",
    11: "CHECK: both pages show a centered Quick Shop dialog with gallery, colour, size and Add to bag controls. The highlighted product differs because each capture starts from a different listing card.",
    12: "CHECK: both pages show the shopping-bag drawer with item summary, quantity controls and checkout action. Product imagery differs because the capture carts contain different products.",
    13: "CHECK: both pages use the same cart summary, quantity and checkout hierarchy. Product imagery differs because the captures contain different cart items.",
    14: "CHECK: both pages use the same checkout split between delivery details and order summary. Product imagery differs because the captures contain different cart items.",
    26: "MATCH: the full-width help image, centered help heading and three support cards preserve the official page hierarchy.",
    27: "MATCH: the centered impact heading, full-width lifestyle image and editorial text follow the official sustainability structure.",
    28: "CHECK: the replica mirrors the official careers search fields, result list and Apply destination; vacancies are explicitly labelled as demonstration data.",
    29: "MATCH: the red impact hero and large mission statement reproduce the official inclusion page hierarchy.",
    30: "CHECK: the replica mirrors the privacy-center sidebar and language selector; its policy text describes the local course data only.",
    31: "MATCH: the replica now uses the official help-style FAQ sidebar, question rows and expand controls.",
    32: "MATCH: the replica now uses the official help-style FAQ sidebar, ordering questions and expand controls.",
    33: "MATCH: the replica now uses the official help-style FAQ sidebar, delivery questions and expand controls.",
}


def replace_picture(cell, picture: Path, alt_text: str) -> None:
    for paragraph in cell.paragraphs:
        if paragraph._p.xpath(".//w:drawing"):
            insert_picture(paragraph, picture, alt_text, mobile=False)
            return
    raise RuntimeError("No picture paragraph found")


def main() -> None:
    document = Document(SOURCE)
    table = document.tables[0]
    if len(table.rows) != 38:
        raise RuntimeError(f"Expected 38 UI-pair rows, found {len(table.rows)}")

    for number, filename in REPLACEMENT_FILES.items():
        picture = REPLICA / filename
        if picture.exists():
            replace_picture(
                table.rows[number].cells[0],
                picture,
                f"Replica screenshot for UI pair {number:02d}",
            )

    for number, caption in CAPTION_UPDATES.items():
        cell = table.rows[number].cells[1]
        for paragraph in cell.paragraphs:
            if paragraph.text.startswith((
                "Help-page",
                "Help topics",
                "Help layout",
                "Information-page",
                "Information hierarchy",
                "Delivery-information",
                "Content hierarchy",
                "Policy-page",
                "CHECK:",
            )):
                paragraph.text = caption
                break

    replacements = {
        (
            "The implementation covers Home, Women, Men, Accessories, the full catalogue, Sale, "
            "search results, product details, Quick Shop, the shopping bag, checkout, registration "
            "and sign-in, member account functions, order lookup, store pages and help/information pages."
        ): (
            "The implementation covers Home, Women, Men, Accessories, the full catalogue, Sale, "
            "search results, product details, Quick Shop, the shopping bag, checkout, registration "
            "and sign-in, member account functions, order lookup, store pages, searchable careers "
            "demo roles, FAQ-style help pages and brand/privacy information pages."
        ),
        (
            "Store, help and information pages. The storefront includes a representative three-store "
            "listing, individual store details and directions links, help/contact content, and "
            "Sustainability, Careers, Inclusion, Privacy, Returns, Ordering and Payment, Delivery "
            "and Anti-fraud pages."
        ): (
            "Store, help and information pages. The storefront includes a representative three-store "
            "listing, individual store details and directions links, a help landing page, FAQ-style "
            "Returns, Ordering and Delivery pages, a searchable Careers demonstration, a digital "
            "Privacy Center and editorial Sustainability and Inclusion pages."
        ),
        (
            "Verification and human control. The final build passed 28 automated tests and browser "
            "walkthroughs at 1440 x 900 and 390 x 844, with additional checks at 1024, 901, 900, "
            "768 and 601 pixels. The Java backend remains authoritative for authentication, inventory "
            "and checkout. No real customer records, production credentials or card details were "
            "supplied. No generative image model was used; official and product imagery remains "
            "attributed to the original rights holders."
        ): (
            "Verification and human control. The final build passed 27 automated tests and browser "
            "walkthroughs at 1440 x 900 and 390 x 844, with additional checks for content-page "
            "overflow, careers filtering and Quick Shop. The Java backend remains authoritative for "
            "authentication, inventory and checkout. No real customer records, production credentials "
            "or card details were supplied. No generative image model was used; official and product "
            "imagery remains attributed to the original rights holders."
        ),
    }
    for paragraph in document.paragraphs:
        updated = replacements.get(paragraph.text)
        if updated:
            paragraph.text = updated

    document.save(TARGET)
    print(TARGET)


if __name__ == "__main__":
    main()
