import sys
from PIL import Image, ImageDraw
import numpy as np
from scipy import ndimage
p,out=sys.argv[1],sys.argv[2]
im=Image.open(p).convert('RGBA');a=np.array(im)[:,:,3]>0
lab,n=ndimage.label(a,structure=np.ones((3,3)))
objs=ndimage.find_objects(lab)
boxes=[(s[1].start,s[0].start,s[1].stop,s[0].stop) for s in objs]
boxes=[b for b in boxes if (b[2]-b[0])*(b[3]-b[1])>=30]
S=3;cs=Image.new('RGBA',(im.width*S,im.height*S),(255,0,255,255));cs.alpha_composite(im.resize((im.width*S,im.height*S),0))
d=ImageDraw.Draw(cs)
for i,b in enumerate(boxes):
  d.rectangle([b[0]*S,b[1]*S,b[2]*S-1,b[3]*S-1],outline=(0,0,0));d.text((b[0]*S+1,b[1]*S+1),str(i),fill=(255,255,0))
cs.save(out)
import json;json.dump(boxes,open(out+'.json','w'))
print(len(boxes))
