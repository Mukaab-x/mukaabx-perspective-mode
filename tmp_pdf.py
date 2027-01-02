import fitz
from pathlib import Path

pdf = Path(r"C:\Users\hamze\Downloads") / "Mukaab-X-Brand-Guidelines (1)-1.pdf"
out = Path(r"C:\Users\hamze\OneDrive\Desktop\Hamzeh's Folder\Projects\Basheer\mukaab-x-website\tmp_brand")
out.mkdir(exist_ok=True)
doc = fitz.open(pdf)
print("pages", doc.page_count)
text_out = []
for i, page in enumerate(doc):
    text = page.get_text("text")
    text_out.append(f"\n\n===== PAGE {i+1} =====\n{text}")
    # render first 12 pages at moderate res for visual review of logo
    if i < 16:
        pix = page.get_pixmap(matrix=fitz.Matrix(1.2, 1.2))
        pix.save(str(out / f"page-{i+1:02d}.png"))
    images = page.get_images(full=True)
    print(f"page {i+1} images {len(images)} size {page.rect}")
(out / "text.txt").write_text("".join(text_out), encoding="utf-8")
print("done")
