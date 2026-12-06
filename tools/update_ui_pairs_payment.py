#!/usr/bin/env python3

from pathlib import Path

from docx import Document

from build_ui_pairs_report import insert_picture, style_cell_text


ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "report" / "IEMS5731_Group10_Report_UI_Final_v4_2026-12-06.docx"
TARGET = ROOT / "report" / "IEMS5731_Group10_Report_UI_Final_v5_2026-12-06.docx"
PAYMENT_SCREENSHOT = ROOT / "evidence" / "ui-pairs" / "current" / "35-payment-official.png"


def main() -> None:
    document = Document(SOURCE)
    table = document.tables[0]
    if len(table.rows) != 39:
        raise RuntimeError(f"Expected 39 UI-pair rows, found {len(table.rows)}")

    payment_cell = table.rows[35].cells[1]
    payment_cell.text = ""
    payment_cell.paragraphs[0].text = "35. Payment information"

    picture_paragraph = payment_cell.add_paragraph()
    insert_picture(
        picture_paragraph,
        PAYMENT_SCREENSHOT,
        "Official lululemon UAE payment information for UI pair 35",
    )
    payment_cell.add_paragraph(
        "Payment step on the official checkout. Card number, expiry and CVC fields "
        "are supported through the official secure-checkout flow."
    )
    payment_cell.add_paragraph(
        "CHECK: both screenshots show a payment step. The replica deliberately adds "
        "Visa, Alipay and WeChat Pay sandbox choices and never sends card data."
    )
    style_cell_text(payment_cell)

    old_capture_note = (
        "Course-specific verification, payment simulation, delivery simulation and "
        "anti-fraud pages retain N/A in the original column."
    )
    new_capture_note = (
        "Course-specific verification, delivery simulation and anti-fraud pages retain "
        "N/A in the original column; the official payment step is captured in row 35."
    )
    updated_note = False
    for paragraph in document.paragraphs:
        if old_capture_note in paragraph.text:
            paragraph.text = paragraph.text.replace(old_capture_note, new_capture_note)
            updated_note = True
    if not updated_note:
        raise RuntimeError("Could not find the UI-pair capture protocol note")

    document.save(TARGET)
    print(TARGET)


if __name__ == "__main__":
    main()
