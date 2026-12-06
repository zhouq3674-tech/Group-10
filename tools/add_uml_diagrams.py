#!/usr/bin/env python3

from pathlib import Path

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor


ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "report" / "IEMS5731_Group10_Report_UI_Final_v8_2026-12-06.docx"
TARGET = ROOT / "report" / "IEMS5731_Group10_Report_UI_Final_v9_2026-12-06.docx"
COMPONENT = ROOT / "evidence" / "diagrams" / "component-architecture.png"
SEQUENCE = ROOT / "evidence" / "diagrams" / "sku-order-sequence.png"


def add_alt_text(inline_shape, text: str) -> None:
    doc_pr = inline_shape._inline.docPr
    doc_pr.set("descr", text)
    doc_pr.set("title", text[:120])


def insert_figure_after(anchor, image_path: Path, width_inches: float, title: str, description: str):
    picture_paragraph = anchor.insert_paragraph_before("")
    picture_paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
    picture_paragraph.paragraph_format.space_before = Pt(8)
    picture_paragraph.paragraph_format.space_after = Pt(4)
    run = picture_paragraph.add_run()
    shape = run.add_picture(str(image_path), width=Inches(width_inches))
    add_alt_text(shape, description)

    caption = anchor.insert_paragraph_before("")
    caption.alignment = WD_ALIGN_PARAGRAPH.CENTER
    caption.paragraph_format.space_before = Pt(0)
    caption.paragraph_format.space_after = Pt(10)
    run = caption.add_run(title)
    run.font.name = "Arial"
    run.font.size = Pt(9)
    run.font.bold = True
    run.font.color.rgb = RGBColor(0x55, 0x55, 0x55)
    return picture_paragraph, caption


def main() -> None:
    document = Document(SOURCE)
    architecture_anchor = next(
        paragraph for paragraph in document.paragraphs
        if paragraph.text.startswith("The application targets Java 17 and Spring Boot 3.3.5.")
    )
    sequence_anchor = next(
        paragraph for paragraph in document.paragraphs
        if paragraph.text.startswith("The main challenge is maintaining one product identity")
    )

    # Insert before the following paragraph, so the two new paragraphs follow each anchor.
    architecture_following = architecture_anchor._p.getnext()
    architecture_caption_anchor = next(
        paragraph for paragraph in document.paragraphs
        if paragraph._p is architecture_following
    )
    insert_figure_after(
        architecture_caption_anchor,
        COMPONENT,
        6.25,
        "Figure 1. Runtime component architecture.",
        "Component diagram showing browser, Spring Boot layers, JWT security and H2 persistence",
    )

    model_following = sequence_anchor._p.getnext()
    model_anchor = next(
        paragraph for paragraph in document.paragraphs
        if paragraph._p is model_following
    )
    insert_figure_after(
        model_anchor,
        SEQUENCE,
        5.95,
        "Figure 2. Key SKU-to-order sequence.",
        "Sequence diagram showing colour and size resolution through cart, checkout and transactional inventory",
    )

    document.save(TARGET)
    print(TARGET)


if __name__ == "__main__":
    main()
