// Original independent ingredient artwork; transparent photographic sprite sheets.
// This mode is intentionally 2.5D, not a geometrically accurate 360-degree viewer.
const atlases = ['photo-layers-a.webp', 'photo-layers-b.webp'].map(name=>{
  const image=new Image();
  image.src=new URL(name,import.meta.url).href;return image;
});
// [atlas, left, top, right, bottom, relative width, source effect]
const sprites={
  0:[0,21,178,488,430,2.00], 1:[0,535,202,1000,407,1.95],
  2:[0,1046,190,1515,408,2.12],3:[0,21,664,494,904,2.18],
  4:[0,1046,190,1515,408,2.12],5:[0,21,664,494,904,2.10],
  6:[0,536,675,1001,874,1.89],7:[0,1041,625,1515,897,2.15],
  8:[1,26,180,484,412,1.86],9:[1,525,185,992,415,2.17],
  10:[1,1036,189,1519,405,2.14],11:[1,20,652,492,899,1.89],
  12:[1,520,652,994,895,2.10],13:[1,1033,638,1514,912,2.00],
  14:[0,535,202,1000,407,1.95,'hue-rotate(38deg) saturate(.72)']
};
export function ensure(onReady){
  for(const im of atlases)if(!im.complete){im.addEventListener('load',onReady,{once:true});im.addEventListener('error',onReady,{once:true});}
}
export function draw(ctx,w,h,{rows,z,expl,yaw,pitch,zoom,selected,auto,reduce}){
  if(!atlases.every(im=>im.complete&&im.naturalWidth))return false;
  const n=rows.length, center=(z[0]+z[n-1])/2;
  // Interpolate original assembled centers toward non-overlapping photographic layers.
  // A slight perspective compression when exploded helps all ingredients fit mobile screens.
  const heights=rows.map(row=>{const [,x0,y0,x1,y1,d]=sprites[row];return d*(y1-y0)/(x1-x0)*(1-.16*expl)});
  let accumulator=0;const openCenters=heights.map(height=>{const at=accumulator+height/2;accumulator+=height+.13;return at});
  const openMid=(accumulator-.13)/2;
  const yWorld=z.map((v,i)=>(center-v)*(1-expl)+(openMid-openCenters[i])*expl);
  const minY=Math.min(...yWorld.map((v,i)=>v-heights[i]*.5)),maxY=Math.max(...yWorld.map((v,i)=>v+heights[i]*.5));
  const fitCenter=(minY+maxY)/2,span=maxY-minY;
  const scale=Math.min(w/2.69,(h-35)/span);
  const lean=reduce?0:Math.sin(yaw+.65);
  const tip=reduce?0:Math.max(-.12,Math.min(.14,(pitch-.29)*.23));
  ctx.save();
  ctx.translate(w/2,h/2);
  ctx.scale(zoom,zoom);
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  for(let i=0;i<n;i++){
    const [sheet,x0,y0,x1,y1,diameter,effect]=sprites[rows[i]];
    const rw=x1-x0,rh=y1-y0;
    const width=diameter*scale*(1-.012*Math.abs(lean));
    const height=width*rh/rw*(1-.16*expl)*(1+tip);
    const visualY=scale*(yWorld[i]-fitCenter)*(1+tip*.25);
    const visualX=lean*(4+expl*7)*(i-(n-1)/2)/Math.max(1,n-1);
    ctx.save();
    ctx.translate(visualX,visualY);
    ctx.rotate(lean*.022*(i-(n-1)/2)/Math.max(1,n-1));
    if(selected===i){ctx.scale(1.055,1.055);ctx.shadowColor='rgba(255,168,77,.42)';ctx.shadowBlur=9;}
    else if(i>0&&expl<.55){ctx.shadowColor='rgba(25,10,4,.48)';ctx.shadowBlur=4;ctx.shadowOffsetY=3;}
    ctx.globalAlpha=selected<0||selected===i?1:.64;
    if(effect)ctx.filter=effect;
    ctx.drawImage(atlases[sheet],x0,y0,rw,rh,-width/2,-height/2,width,height);
    ctx.restore();
  }
  ctx.restore();return true;
}
