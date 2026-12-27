"""Plot measured intensity against angle and radius. No nominal gear data used."""
import fitz
import numpy as np
from pathlib import Path
src=Path('../book-1889')
def read(n):
    pix=fitz.Pixmap(str(src/f'plate-{n}.png'))
    assert pix.n==1
    return np.frombuffer(pix.samples,dtype=np.uint8).reshape((pix.height,pix.width))
wheels={'left':(695,940,276),'big':(1149,1279,314),'small':(1149,1279,178),'main':(1424,897,316),'lock':(1424,897,277),'inside':(1424,897,213),'mid':(1885,1116,223),'far':(2336,1094,319),'back':(2336,1094,261),'sector':(2066,686,199)}
info={'left':(245,277),'big':(281,313),'small':(151,177),'main':(288,314),'lock':(234,277),'inside':(184,216),'mid':(195,223),'far':(284,319),'back':(229,259),'sector':(163,198)}

if __name__=='__main__':
    im=read(11)
    doc=fitz.open()
    p=doc.new_page(width=1850,height=1200)
    for i,(k,(x,y,r)) in enumerate(wheels.items()):
        root,tip=info[k]
        base=i*120+18
        theta=np.arange(1800)*np.pi/900
        radius=np.linspace(tip+9,root-8,96)[:,None]
        scan=im[np.rint(y+np.sin(theta)*radius).astype(int),np.rint(x+np.cos(theta)*radius).astype(int)]
        p.insert_image((40,base,1840,base+96),pixmap=fitz.Pixmap(fitz.csGRAY,1800,96,scan.tobytes(),False))
        p.insert_text((5,base+28),k,fontsize=9)
        for t in range(0,360,10):
            u=40+5*t
            p.insert_text((u-5,base-3),str(t),fontsize=10,color=(.25,.25,.5))
            p.draw_line((u,base),(u,base+96),color=(.42,.78,.8),width=.4)
    p.get_pixmap().save("profiles.png")
