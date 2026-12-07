import glob,sys
from PIL import Image
m=sys.argv[1]; w,h=(480,300) if m=='d' else (195,422)
fs=sorted(glob.glob(f'/tmp/dl-shots/{m}-f[0-9]*.png'),key=lambda f:float(f.split('-f')[1][:-4].replace('_','.')))
cols=3 if m=='d' else 6
ims=[Image.open(f).resize((w,h)) for f in fs]
rows=(len(ims)+cols-1)//cols
s=Image.new('RGB',(w*cols,h*rows))
for i,im in enumerate(ims): s.paste(im,((i%cols)*w,(i//cols)*h))
s.save(f'/tmp/dl-shots/sheet-{m}.png')
