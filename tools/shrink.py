# lossless-looking shrink: gray line-art images stored as RGB+alpha become 4-bit gray on white; streams recompressed
import pikepdf,sys,os,zlib,shutil
import numpy as np
from PIL import Image
from pikepdf import Name,PdfImage
def shrink(src,dst):
    pdf=pikepdf.open(src); n=0
    for o in list(pdf.objects):
        if not isinstance(o,pikepdf.Stream) or o.get('/Subtype')!='/Image' or o.get('/ColorSpace')!='/DeviceRGB' or o.get('/BitsPerComponent')!=8: continue
        if o.get('/Filter')not in('/FlateDecode',None) and str(o.get('/Filter'))!='/FlateDecode': continue
        w,h=int(o.Width),int(o.Height)
        try: a=np.frombuffer(o.read_bytes(),np.uint8).reshape(h,w,3)
        except Exception: continue
        if (a.max(2).astype(int)-a.min(2)).max()>6: continue
        g=a[:,:,0].astype(np.uint16)
        sm=o.get('/SMask')
        if sm is not None:
            if int(sm.Width)!=w or int(sm.Height)!=h or sm.get('/BitsPerComponent')!=8: continue
            m=np.frombuffer(sm.read_bytes(),np.uint8).reshape(h,w).astype(np.uint16)
            g=(g*m+255*(255-m)+127)//255
        q=((g*15+127)//255).astype(np.uint8)
        if w%2: q=np.pad(q,((0,0),(0,1)),constant_values=15)
        raw=((q[:,0::2]<<4)|q[:,1::2]).tobytes()
        if len(zlib.compress(raw,9))>=int(o.get('/Length',10**9)): continue
        o.write(zlib.compress(raw,9),filter=Name.FlateDecode)
        o.ColorSpace=Name.DeviceGray; o.BitsPerComponent=4
        for k in('/SMask','/DecodeParms'):
            if k in o: del o[k]
        n+=1
    pdf.remove_unreferenced_resources()
    t=dst+'.tmp'
    pdf.save(t,object_stream_mode=pikepdf.ObjectStreamMode.generate,compress_streams=True,recompress_flate=True)
    if os.path.getsize(t)<os.path.getsize(src): shutil.move(t,dst)
    else: os.remove(t)
    return n
if __name__=='__main__':
    pikepdf.settings.set_flate_compression_level(9)
    for p in sys.argv[1:]:
        b=os.path.getsize(p); k=shrink(p,p); print(os.path.basename(p),k,b,os.path.getsize(p))
