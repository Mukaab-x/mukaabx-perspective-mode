import zipfile
import xml.etree.ElementTree as ET
from pathlib import Path

p = Path(r"C:\Users\hamze\Downloads") / "شركة مكعب(1).docx"
out = Path(r"C:\Users\hamze\OneDrive\Desktop\Hamzeh's Folder\Projects\Basheer\mukaab-x-website\tmp_docx.txt")
with zipfile.ZipFile(p) as z:
    xml = z.read("word/document.xml")
root = ET.fromstring(xml)
paras = []
for para in root.iter("{http://schemas.openxmlformats.org/wordprocessingml/2006/main}p"):
    texts = [t.text or "" for t in para.iter("{http://schemas.openxmlformats.org/wordprocessingml/2006/main}t")]
    line = "".join(texts).strip()
    if line:
        paras.append(line)
out.write_text("\n".join(paras), encoding="utf-8")
print("wrote", len(paras), "paragraphs")
