#!/usr/bin/env python3

import re
from pathlib import Path

from docx import Document


ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "report" / "IEMS5731_Group10_Report_UI_Final_v6_2026-12-06.docx"
TARGET = ROOT / "report" / "IEMS5731_Group10_Report_UI_Final_v7_2026-12-06.docx"


def renumber_cell(cell) -> None:
    for paragraph in cell.paragraphs:
        match = re.match(r"^(\d+)\.", paragraph.text)
        if not match:
            continue
        number = int(match.group(1))
        if number > 12:
            paragraph.text = f"{number - 1}." + paragraph.text[match.end():]


def main() -> None:
    document = Document(SOURCE)
    table = document.tables[0]

    review_row = next(
        row for row in table.rows
        if any(paragraph.text.startswith("12. Product reviews") for paragraph in row.cells[0].paragraphs)
    )
    review_row._tr.getparent().remove(review_row._tr)

    # The UI-pair table's first row is the two-column heading. Pair 13 now becomes pair 12.
    for row_index in range(12, 38):
        for cell in table.rows[row_index].cells:
            renumber_cell(cell)

    remove_prefixes = (
        "Ratings and reviews.",
        "The submitted source contains 28 @Test methods",
    )
    for paragraph in list(document.paragraphs):
        if paragraph.text.startswith(remove_prefixes):
            if paragraph.text.startswith("The submitted source contains 28 @Test methods"):
                paragraph.text = (
                    "The submitted source contains 27 @Test methods across seven classes. "
                    "CatalogApiTest contributes 13 cases; AccountApiTest contributes four; "
                    "InventoryApiTest contributes three; AuthApiTest, CartCheckoutTest and "
                    "PricingServiceTest contribute two each; EmailVerifiedRegistrationTest "
                    "contributes one. Coverage includes catalogue import and classification, "
                    "filter semantics and counts, source-image matching, regular/campaign "
                    "prices, token rejection, member ownership, wish lists, address defaults, "
                    "stock deduction, whole-order rollback, checkout and one-time registration "
                    "verification."
                )
            else:
                paragraph._p.getparent().remove(paragraph._p)

    for paragraph in document.paragraphs:
        text = paragraph.text
        updated = text.replace(
            "Account-only screens, order history, order confirmation and the unavailable public "
            "review module are marked explicitly and were not fabricated.",
            "Account-only screens, order history and order confirmation are marked explicitly "
            "and were not fabricated.",
        )
        updated = updated.replace(
            "members, wish lists, addresses, reviews, shopping-bag items, orders and order lines",
            "members, wish lists, addresses, shopping-bag items, orders and order lines",
        )
        updated = updated.replace("row 18 captures", "row 17 captures")
        updated = updated.replace("captured in row 35", "captured in row 34")
        if updated != text:
            paragraph.text = updated

    document.save(TARGET)
    print(TARGET)


if __name__ == "__main__":
    main()
