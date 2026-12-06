#!/usr/bin/env python3

from pathlib import Path

from docx import Document

from build_ui_pairs_report import insert_picture, style_cell_text


ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "report" / "IEMS5731_Group10_Report_UI_Final_v5_2026-12-06.docx"
TARGET = ROOT / "report" / "IEMS5731_Group10_Report_UI_Final_v6_2026-12-06.docx"
REGISTRATION_SCREENSHOT = (
    ROOT / "evidence" / "ui-pairs" / "current" / "17-create-account-official.png"
)
CONFIRMATION_SCREENSHOT = (
    ROOT / "evidence" / "ui-pairs" / "current" / "18-account-confirmation-email-official.png"
)


def replace_official_cell(cell, title: str, screenshot: Path, paragraphs: list[str]) -> None:
    cell.text = ""
    cell.paragraphs[0].text = title
    picture_paragraph = cell.add_paragraph()
    insert_picture(
        picture_paragraph,
        screenshot,
        f"Official lululemon UAE registration evidence: {title}",
    )
    for text in paragraphs:
        cell.add_paragraph(text)
    style_cell_text(cell)


def main() -> None:
    document = Document(SOURCE)
    table = document.tables[0]
    if len(table.rows) != 39:
        raise RuntimeError(f"Expected 39 UI-pair rows, found {len(table.rows)}")

    replace_official_cell(
        table.rows[17].cells[1],
        "17. Registration page",
        REGISTRATION_SCREENSHOT,
        [
            "Official Create Account form with title/name, email, phone country code, "
            "date of birth, nationality and password fields.",
            "CHECK: the replica uses a condensed registration form and adds a "
            "verification-code step before account creation.",
        ],
    )
    replace_official_cell(
        table.rows[18].cells[1],
        "18. Account confirmation email",
        CONFIRMATION_SCREENSHOT,
        [
            "Official post-registration email confirms that the account is ready and "
            "links back to sign in.",
            "CHECK: the replica sends a six-digit verification code before account "
            "creation; the official email is a completion message after registration.",
        ],
    )

    old_capture_note = (
        "Course-specific verification, delivery simulation and anti-fraud pages retain "
        "N/A in the original column; the official payment step is captured in row 35."
    )
    new_capture_note = (
        "The replica's code-based verification remains a course-specific extension, "
        "while row 18 captures the official post-registration confirmation email; "
        "delivery simulation and anti-fraud pages retain N/A in the original column, "
        "and the official payment step is captured in row 35."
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
