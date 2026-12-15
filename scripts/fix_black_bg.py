"""Photos converted from transparent PNG got black padding (a plain RGB conversion). Turns that padding (exactly black, from the edge, and flat black holes like a mug handle) white.
Usage: python scripts/fix_black_bg.py list_of_webp_files.txt"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage
from concurrent.futures import ProcessPoolExecutor
def fix(f):
    im=np.asarray(Image.open(f).convert('RGB')).copy()
    mx=im.max(axis=2)
    mask=mx<=6
    lab,n=ndimage.label(mask)
    edge=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
    if not edge: return f,0
    m=np.isin(lab,list(edge))
    # only padding left by a transparent PNG: almost all of it exactly black. Real dark photo backgrounds are noisy — leave them.
    if (mx[m]<=1).mean() < 0.8: return f,0
    # holes inside the product (a mug handle) that were transparent too: flat exact black, not touching the edge
    for k in range(1, n + 1):
        if k in edge: continue
        reg = lab == k
        if reg.sum() > im.shape[0] * im.shape[1] * 0.002 and (mx[reg] <= 1).mean() > 0.9: m |= reg
    # soften the dark halo around the product: dilate the background mask by 1px over very dark pixels
    halo=ndimage.binary_dilation(m, iterations=1) & (mx<=45)
    m=m|halo
    im[m]=255
    Image.fromarray(im).save(f,'WEBP',quality=72,method=4)
    return f,int(m.mean()*100)
if __name__=='__main__':
    fs=open(sys.argv[1]).read().split()
    with ProcessPoolExecutor(2) as ex: r=list(ex.map(fix,fs,chunksize=50))
    print(len(r), sum(1 for _,p in r if p))
