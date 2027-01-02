import pymupdf
from pathlib import Path

root = Path(r"C:\Users\hamze\OneDrive\Desktop\Hamzeh's Folder\Projects\Basheer\mukaab-x-website")
pdf = next(Path(r"C:\Users\hamze\Downloads").glob("Mukaab-X-Brand-Guidelines (1)-1.pdf"))
out = root / "tmp_brand" / "xobjects"
out.mkdir(parents=True, exist_ok=True)
doc = pymupdf.open(pdf)

for i in (4, 5, 7, 9):
    page = doc[i]
    print("--- page", i + 1)
    for info in page.get_image_info(xrefs=True):
        print({k: info.get(k) for k in ("xref", "width", "height", "bbox", "cs-name")})
    for img in page.get_images(full=True):
        xref = img[0]
        pix = pymupdf.Pixmap(doc, xref)
        if pix.n >= 5:
            pix = pymupdf.Pixmap(pymupdf.csRGB, pix)
        dest = out / f"p{i+1}-x{xref}.png"
        pix.save(str(dest))
        print(" saved", dest.name, pix.width, pix.height)

# Manual high-res clip of the primary logo card interior
page = doc[4]
clip = pymupdf.Rect(420, 210, 1040, 400)
pix = page.get_pixmap(matrix=pymupdf.Matrix(5, 5), clip=clip, alpha=False)
pix.save(str(root / "tmp_brand" / "manual-logo.png"))
print("manual", pix.width, pix.height)
