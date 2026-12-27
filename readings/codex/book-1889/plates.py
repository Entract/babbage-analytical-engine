"""Extract only the historical illustrations from the local PDF. See README for sources."""
from pathlib import Path
import fitz

root = Path(__file__).parent
doc = fitz.open(root / 'reader.pdf')
assert len(doc) == 32 and 'Thirteen plates' in doc[24].get_text()
for i in range(14):
    page = doc[25+i//2]
    region = page.get_image_info()[1+i%2]
    # Fine detail may live outside the OCR image box (especially 12).
    # Read the complete page in the PDF at native scale, including the
    # background layer. Keep the two sides of the binding on 13 separate.
    rect = fitz.Rect([
        (41,137,360,408),(479,10,725,500),
        (10,57,406,502),(430,19,838,502),
        (18,3,405,522),(440,7,818,520),
        (187,314,566,614),(216,4,557,302),
        (186,313,570,619),(186,2,570,301),
        (194,340,663,620),(218,116,559,187),
        (185,310,593,618),(186,2,593,304)
    ][i])
    turn = 0 if i < 6 else 180 if i == 10 else 90
    label = f'{i+1:02}' if i < 12 else ('13a' if i == 12 else '13b')
    scale = region['width'] / (fitz.Rect(region['bbox']).height if i >= 6 else fitz.Rect(region['bbox']).width)
    pix = page.get_pixmap(matrix=fitz.Matrix(scale,scale).prerotate(turn),
                          colorspace=fitz.csGRAY, clip=rect)
    path = root / ('plate-' + label + '.png')
    pix.save(path)
    print(label,region['width'],region['height'],'->',pix.width,pix.height,path.stat().st_size)

portrait = fitz.open(root / 'cambridge-frontmatter.pdf')
photo = next(im for im in portrait[4].get_images() if im[2:4] == (849,1194))
fitz.Pixmap(portrait,photo[0]).save(root / 'frontispiece.png')
