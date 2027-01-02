// Orthographic software renderer. Local axes: forward, right, up.
// Cache projected meshes by facing and gait so crowds share the same poses.
const poses=new Map(),N=144,depth=new Float32Array(N*N)
let poseBudget=3, pixelsImage
function cachedPose(id){
 const sprite=poses.get(id)
 if(sprite){poses.delete(id);poses.set(id,sprite)}
 return sprite
}
function shieldMount(kick,bob){return [7-kick,-14.5,19+bob]}
function model(kind,dir,phase,kick,gun,e){
 const shield=kind===4&&e.shield&&!flights.some(o=>o.i===1)
 const id=[kind,dir,phase,kick,gun,e.paint??0,e.shorts?1:0,e.helmet?1:0,shield?1:0].join('/')
 // Keep the existing pose during ice, including while the player circles.
 const old=cachedPose(e.poseId)
 if(old&&e.ice>t)return old
 const cached=cachedPose(id)
 if(cached){e.poseId=id;return cached}
 if(kind!==4&&poseBudget<=0&&old)return old
 if(kind!==4)poseBudget--
 let out
 if(poses.size>=160){
  const first=poses.keys().next().value
  out=poses.get(first);poses.delete(first)
 }else{
  out=document.createElement('canvas');out.width=out.height=N
 }
 const ctx=out.getContext('2d')
 if(!ctx)return old
 pixelsImage??=ctx.createImageData(N,N)
 const im=pixelsImage,pixels=new Uint32Array(im.data.buffer)
 pixels.fill(0)
 depth.fill(-Infinity)
 const hero=kind===4,big=kind===2||kind===3||kind===8,boss=kind===3,theta=dir*Math.PI/(hero?16:8),cs=Math.cos(theta),sn=Math.sin(theta)
 function project(x,y,z){
  const u=x*cs-y*sn,v=x*sn+y*cs
  return [72+2*u,92+2*(v*.75-z*.6614),v*.6614+z*.75]
 }
 function triangle(a,b,d,rgb){
  let x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=d[0]-a[0],v=d[1]-a[1],w=d[2]-a[2],det=x*v-y*u
  if(Math.abs(det)<.01)return
  let nx=y*w-z*v,ny=z*u-x*w,nz=det*.5
  let light=.69+.47*(-nx*.5-ny*.75+nz*.5)*Math.sign(det)/Math.hypot(nx,ny,nz)
  let col=rgb<0?(rgb===-1?0xfffeffff:0xfffdffff):0xff000000|Math.min(255,(rgb>>16)*light)|(Math.min(255,(rgb>>8&255)*light)<<8)|(Math.min(255,(rgb&255)*light+6)<<16)
  let x0=Math.max(0,Math.floor(Math.min(a[0],b[0],d[0]))),x1=Math.min(N-1,Math.ceil(Math.max(a[0],b[0],d[0])))
  let y0=Math.max(0,Math.floor(Math.min(a[1],b[1],d[1]))),y1=Math.min(N-1,Math.ceil(Math.max(a[1],b[1],d[1])))
  for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){
   let l=((i-a[0])*v-(j-a[1])*u)/det,m=((j-a[1])*x-(i-a[0])*y)/det
   if(l<-.00001||m<-.00001||l+m>1.00001)continue
   let ix=j*N+i,h=a[2]+l*z+m*w
   if(h>depth[ix]){depth[ix]=h;pixels[ix]=col}
  }
 }
 function part(x,y,z,l,b,h,col,round=false){
  let shape=round?[[1,0],[.71,.71],[0,1],[-.71,.71],[-1,0],[-.71,-.71],[0,-1],[.71,-.71]]:[[1,1],[-1,1],[-1,-1],[1,-1]]
  let last
  for(let [dz,r] of round?[[-1,.42],[-.55,.9],[.25,1],[.82,.74],[1,.38]]:[[-1,1],[1,1]]){
   let row=shape.map(([dx,dy])=>project(x+dx*l*r,y+dy*b*r,z+dz*h))
   for(let i=0;i<row.length;i++){
    let j=(i+1)%row.length
    if(last){triangle(last[i],last[j],row[i],col);triangle(row[i],row[j],last[j],col)}
    if(Math.abs(dz)===1)triangle(row[0],row[i],row[j],col)
   }
   last=row
  }
 }
 const suit=e.elite!=null?[0x137283,0xda7026,0x9733bf,0xc22364,0x554650][e.elite]:kind===3?[0xb53549,0x3689ce,0xc2661a,0x529d40,0x584687,0x8c58af,0x527187,0x00a6b6,0x6f9429,0x31437a,0xeb8332,0xa79467,0x6b6335,0x6b95b6,0x6caa78,0xb13480,0x942722,0xe84e26,0x72bcda,0x17699c,0x676477,0x98452c,0x19416a,0x313c52,0x681577,0x327e83][Math.floor((e.paint||0)/10)]:[0x48839c,0xe34923,0x844485,0xac2535,0xffa610,0x88cc21,0xea4528,0x862ce9,0x263448,0x1d4eaa,0xe33773,0xce2438,0xfafbff,0xff8829,0x936850,0xffac20][kind],skin=[0x97db73,0xd1ca56,0x65b891,0xb883cb,0xe7a164,0xc0ff28,0xff8361,0x9ab3ff,0xd64638,0x88af60,0x9aca6c,0x699d55,0x9fd88f,0x87b974,0x995521,0x489ad9][kind],black=0x142130,steel=0x627588
 let gait=[0,1,0,-1,0][phase],bob=phase===4?0:Math.abs(gait),upper=17+bob,head=hero?0:4,wide=big?10:7
 if(kind===14){
  for(let s of [-1,1])for(let f of [-1,1]){
   let x=f*9+s*f*gait*4
   part(x,s*4,5+Math.max(0,gait*s*f)*2,2.1,2.1,5,0x56352c)
   part(x+1,s*4,2+Math.max(0,gait*s*f)*2,3,2,1.8,black)
  }
  part(-1,0,11+bob,14,6,6,0x754537,true)
  part(-14,0,14+bob,6,1.7,2,0xa26642,true)
  part(7,0,14+bob,2.5,6.6,6,0xcb2623,true)
  part(12,0,16+bob,7,6,6,0x996949,true)
  part(18,0,14+bob,4,4,3,black,true)
  for(let s of [-1,1]){
   part(10,4*s,21+bob,2,2,4,0x352729,true)
   part(16,3*s,18+bob,1.6,1.7,1.2,0xff3511)
  }
 }else{
 for(let side of [-1,1]){
  let stride=gait*side,foot=stride*5
  part(foot+1,side*4,2+Math.max(0,stride)*2,4,2.7,2,black)
  part(foot*.67,side*4,7,3,2.7,4,0x344459)
  part(foot*.45+2,side*4,9,2,2.6,2,black)
 }
 part(0,0,upper,6,wide,8,suit,true)
 part(0,0,upper-4,6.1,wide,1.3,black)
 if(hero){
  if(e.shorts){
   part(0,0,11,6,7,3,0x51485e)
   for(let side of [-1,1])part(1,side*5,10,5,3,1,0xffcf3c)
   part(6,0,13,1.3,3,2,0xff7134)
  }
  part(3,0,upper,4,6,5,0x293342)
  part(-6,0,upper,3,6,6,black)
  part(-8,0,upper,2,5,4,0x526372)
  part(-9,0,upper,1.3,4,.9,0x76ffff)
  part(-3,0,upper+5,7,9,4,suit,true)
 }
 for(let side of [-1,1]){
  let y=side*(wide+1),f=hero?5-kick:6+gait*side*3
  part(1,y,upper+1,4,big?4.6:3.5,4,suit,true)
  part(f,y,upper,5,2.6,2.7,hero?suit:skin,true)
  if(hero){part(f+4,side*5,upper,3,4,2.4,suit,true);part(f+6,side*2,upper+1,3,2,2,black)}
  else{part(f+6,y,upper+1,3,2.3,2.4,skin,true);part(f+8,y,upper+2,2,1.8,1,skin)}
  if(big)part(0,y,upper+4,5,4,2,steel)
  if(boss)part(0,y,upper+7,2,2,4,0xffbd61,true)
 }
 if(hero){
  let q=15-kick*3
  part(q,0,upper+2,9,2.3,2.4,black)
  part(q,0,upper+4,6,1.7,.7,steel)
  part(q+10,0,upper+2,6,gun?2:1,1.2,steel)
  part(q+15,0,upper+2,2,gun?2.6:1.6,1.6,black)
  part(q+4,0,upper+4,gun>1?5:1,2,1,parseInt(guns[gun][5].slice(1),16))
  if(gun===3)part(q,0,upper+6,5,1.5,1.5,black)
  if(gun===6)part(q+10,0,upper+2,6,3,3,0xae5031)
  if(gun===7)part(q+10,0,upper+4,6,1,1,0xffe268)
  part(q-3,0,upper+5,2,1,1,black)
 }
 if(hero&&shield){
  // Mount on the left forearm. The same projection and depth buffer as the gun
  // give the rim its changing perspective and hide it behind the body.
  const [x,y,z]=shieldMount(kick,bob)
  part(x,-11,upper+1,2.4,4,2,black)
  const point=(a,r,h)=>{
   const u=Math.cos(a)*r,v=Math.sin(a)*r
   return project(x+u,y+.92*v-.392*h,z+.392*v+.92*h)
  }
  let prev
  for(const [r,lift,col] of [[10,-1,0],[10.3,0,0x65132a],[10,.45,0xff9a99],[8.25,1.08,0xeb1634],[6.5,1.57,0xf6fbff],[4.7,1.96,0xe9122d],[0,2.18,0x1147a2]]){
   const row=Array.from({length:32},(_,i)=>point(i*pi/16,r,lift))
   if(prev)for(let i=0;i<32;i++){
    const j=(i+1)%32
    triangle(prev[i],prev[j],row[i],col)
    triangle(row[i],row[j],prev[j],col)
   }
   prev=row
  }
  const tip=i=>point(i*pi/5,i%2?1.98:4.7,2.22)
  for(let i=0;i<10;i++)triangle(point(0,0,2.65),tip(i),tip(i+1),i%2?0xd9eaff:0xffffff)
 }
 let h=upper+10
 if(hero&&e.helmet){
  // Rows follow the mask from the jaw to the crown, mirrored at the nose.
  const ruby=0xc51c28,red=0xef3136,wine=0x791321,gold=0xffb636,bright=0xffdb73
  part(-1.3,0,h+1.6,8.5,8.5,9.2,ruby,true)
  part(-4,0,h+7,4.6,6,3.8,red,true)
  part(-7,0,h+1,2.7,6,5,wine,true)
  part(-8.8,0,h+2,1.1,4.7,1.4,ruby)
  for(const s of [-1,1]){
   part(.1,s*7.7,h+1,3.8,1.55,4.3,wine,true)
   part(.2,s*8.6,h+1.5,3,1,3.4,red,true)
   const mask=(color,...coords)=>{
    const pts=coords.map(([x,y,z])=>project(x,s*y,h+z))
    for(let i=2;i<pts.length;i++)triangle(pts[0],pts[i-1],pts[i],color)
   }
   const rows=[
    [[6,0,-6],[5.8,3,-6],[4,5,-5],[1,6,-4]],
    [[8,0,-4],[7.8,3,-4],[6,5,-3],[2,7,-2]],
    [[8.9,0,1.7],[8.6,2,1.7],[7.1,6,2.2],[3,7.9,2]],
    [[9,0,4.1],[8.7,2,4.1],[7.1,6.3,5.1],[3,7.8,5]],
    [[8.2,0,7.1],[8,1.55,7.1],[6,6,8],[2,6.8,7.3]],
    [[4,0,10],[4,2.6,10],[3,5,10],[-1,6,8.5]],
    [[0,0,10.9],[0,2.7,10.8],[-1,4.9,10],[-3,6,8]]
   ]
   const colors=[[gold,bright,ruby],[gold,0xe68c20,wine],[black,black,gold],[gold,bright,gold],[wine,gold,bright],[red,gold,ruby]]
   for(let j=0;j<colors.length;j++)for(let k=0;k<3;k++){
    const a=rows[j],b=rows[j+1]
    mask(colors[j][k],a[k],a[k+1],b[k+1],b[k])
   }
   mask(0x108fff,[9,1,1.7],[7.35,6.35,2.55],[7.35,6.35,5],[9,1,3.9])
   if(sn>-.36)mask(s===1?-1:-2,[9.2,1.35,2.12],[7.6,6,2.94],[7.6,6,4.66],[9.2,1.35,3.52])
   mask(black,[8.4,0,-3.7],[8.1,3.1,-3.7],[8.1,3.1,-3],[8.4,0,-3])
  }
 }else{
 part(head,0,h,7,7,7,skin,true)
 part(head+5,0,h-2,2.3,4,2,hero?black:0x5c2231)
 for(let s of [-1,1]){
  part(head+6,s*3,h+1,1,2,1.7,black)
  part(head+7,s*3,h+1,1,1.35,.9,hero?0x67ffff:0xff4821)
 }
 if(hero){
  part(-2,0,h+1,7.7,8,7.7,0xffb414,true)
  part(3,0,h+5,4,6,2.8,0x4c3029,true)
  part(6,0,h+2,1.5,6,1.8,black)
  part(7.5,0,h+2,.5,5,.9,0x5beaff)
 }else{
  part(head-2,0,h+5,4,5,2.5,kind===1?0x9a2922:0x46724c,true)
  part(head+1,2,h+6,2,1.6,1,0x942134)
  if(kind===9||kind===13){
   part(head,0,h+6,8,8,3,kind===9?0x184492:0x34404b,true)
   part(head+7,0,h+5,4,6,1,black)
   part(head+4,0,h+8,2,2,1,0xffd24b)
   if(kind===9)part(16,8,upper+2,7,1.8,2,black)
   else for(let j of [-4,4])part(-5,j,upper+2,2,1,6,0xffffa3)
  }
  if(kind===10){
   part(-7,0,upper,5,8,8,0x842544,true)
   part(-10,0,upper,3,6,4,0xf53d66)
   part(head,0,h+6,7,7,2,0xf6b845,true)
  }
  if(kind===11){
   part(head,0,h+4,9,9,6,0xe92530,true)
   part(head,0,h+9,8,1.6,1,0xffffff)
   part(head+9,0,h,1,8,1,steel)
   for(let j of [-10,10])part(0,j,upper+4,6,5,4,0xffffff,true)
  }
  if(kind===12){
   for(let j of [-6,6])part(head,j,h+4,5,4,5,0xeeeeee,true)
   part(head+7,0,h+2,1.2,7,1.5,0x22dbde)
   part(-6,0,upper,1,4,1,0xff3030);part(-6,0,upper,1,1,4,0xff3030)
  }
  if(kind===15){
   part(head,0,h+6,7,7,3,0xffc129,true)
   part(head,0,h+9,4,4,3,0xffe379,true)
   part(head-2,3,h+12,2,2,4,0x30deb4,true)
   part(13,0,upper+2,1.5,12,1.5,0xffd565)
  }
  if(kind===5){part(-5,0,h,6,9,7,0x50951e,true);part(-6,0,h+4,4,5,4,0xdaff29,true)}
  if(kind===6){part(-3,0,h,8,9,8,0xb21914,true);part(-3,0,h+7,4,4,3,0xffd842,true)}
  if(kind===7){part(-1,0,h,9,10,9,0x6822ba,true);part(-2,0,h+8,3,3,3,0x6fffff,true)}
  if(kind===8)for(let y of [-7,7])part(9,y,h+4,6,2,2,0xffdc9a,true)
  if(big&&!boss)part(head,0,h+6,7,7,3,steel,true)
  if(boss){
   const variant=(e.paint||0)%10,trim=0xffd782
   part(head,0,h+6,8,8,3,suit,true)
   for(let side of [-1,1]){
    if(variant===0)part(-1,side*12,upper+3,7,5,6,suit,true)
    if(variant===1)part(head,side*8,h+8,4,2,6,trim)
    if(variant===2)part(13,side*9,upper+1,7,2,2,trim)
    if(variant===3)part(-7,side*6,upper+6,4,4,8,0xaffe36,true)
    if(variant===4)part(head,side*6,h+9,3,2,4,trim)
    if(variant===5)part(head+7,side*4,h-4,2,1.5,4,trim)
    if(variant===6)part(-3,side*12,h+2,5,4,5,suit,true)
    if(variant===7)part(-5,side*8,h+4,2,2,9,0x4fe9fa,true)
    if(variant===8)part(8,side*12,upper+3,7,6,6,suit)
    if(variant===9)part(head,side*7,h+9,2,2,5,trim)
   }
   if(e.elite!=null){
    const glow=[0x4efaf2,0xffac41,0xe68cff,0xff4d9d,0xffd75a][e.elite]
    for(const side of [-1,1]){
     if(e.elite===0){
      part(1,side*10,h+5,3,3,7,0x2b4a58)
      part(1,side*10,h+11,4,4,3,glow,true)
     }
     if(e.elite===1)for(let j=0;j<3;j++)part(-5+j*4,side*(11+j),h-4,2,3,5+j*2,glow,true)
     if(e.elite===2)for(let j=0;j<4;j++)part(-6,side*(9+j*3),h-3+j*2,2,2,10-j, j%2?glow:0x492462)
     if(e.elite===3)part(-4,side*9,h+5,2,3,6,0x4e305e)
     if(e.elite===4){part(10,side*12,upper+1,7,6,7,0x453747);part(13,side*12,upper+6,5,4,2,glow)}
    }
    if(e.elite===3){part(head,0,h+8,7,7,6,0x432d4b,true);part(head+4,0,h+10,5,5,4,glow,true)}
    part(8,0,upper,3,4,4,glow,true)
   }
   if(variant===0||variant===4)part(head,0,h+9,7,2,3,variant?trim:0xff4433)
   if(variant===1||variant===7)part(head+7,0,h+1,1,7,1.5,0x87fff8)
   if(variant===6)part(head,0,h+8,6,6,6,suit,true)
   if(variant===9)part(head,0,h+9,5,5,6,trim,true)
  }

 }
 }
 }
 // Only visible lens pixels emit light. The depth test hides the far eye.
 out.lens=null
 const lenses=hero&&e.helmet&&sn>-.36?[[0,0,0],[0,0,0]]:null
 if(lenses){
  for(let y=28;y<85;y++)for(let x=49;x<95;x++){
   const color=pixels[y*N+x]
   if(color!==0xfffeffff&&color!==0xfffdffff)continue
   const eye=lenses[color===0xfffeffff?0:1]
   eye[0]+=x;eye[1]+=y;eye[2]++
  }
 }
 ctx.putImageData(im,0,0)
 if(lenses){
  ctx.save();ctx.globalCompositeOperation='lighter'
  let sx=0,sy=0,total=0
  for(const [sumX,sumY,count] of lenses){
   if(!count)continue
   sx+=sumX;sy+=sumY;total+=count
   const x=sumX/count,y=sumY/count,r=5+Math.min(5,count*.25)
   const glow=ctx.createRadialGradient(x,y,0,x,y,r)
   glow.addColorStop(0,'#1dbfff');glow.addColorStop(.42,'#087fffce');glow.addColorStop(1,'#004eff00')
   ctx.fillStyle=glow;ctx.fillRect(x-r,y-r,2*r,2*r)
  }
  if(total)out.lens=[(sx/total-72)*.5,(sy/total-92)*.5]
  ctx.restore()
 }
 e.poseId=id
 poses.set(id,out);return out
}
let debris=[],stains=[],flash=-5,aim=0
function heroFacing(){return t-flash<.095?aim:angle}
function shieldGrip(p){
 const a=Math.round(heroFacing()*16/pi)*pi/16
 const [x,y,z]=shieldMount(t-flash<.095?1:0,p.moving&&Math.floor(t*9)%2?1:0)
 return {x:1.26*(x*Math.cos(a)-y*Math.sin(a)),y:1.26*(9+.75*(x*Math.sin(a)+y*Math.cos(a))-.6614*z),a}
}
function actor(e){
 const hero=e===player,k=hero?4:e.clone?3:e.k,s=hero?1.26:e.r/12,a=hero?heroFacing():Math.atan2(player.y-e.y,player.x-e.x),n=hero?32:16
 let phase=e.ice>t||hero&&!e.moving?4:Math.floor((t+(e.seed||0))*(k===1?13:9))%4
 let sprite=model(k,(Math.round(a*n/(2*pi))+n)%n,phase,hero&&t-flash<.095?1:0,hero?wp:0,e)
 if(!sprite)return simpleActor(e)
 c.save();c.translate(e.x,e.y+9*s);c.scale(s,s)
 dot(5,-1,16,'#01131c63',8);dot(1,-1,10,'#00152488',5)
 if(hero&&e.inv>0)c.globalAlpha=.72+.25*Math.cos(t*28)
 if(hero&&e.helmet){
  const [x,y]=sprite.lens||[0,-20]
  e.eyeX=x*s;e.eyeY=(9+y)*s
 }
 c.drawImage(sprite,-36,-46,72,72)
 if(e.hit>.025){c.globalCompositeOperation='lighter';c.globalAlpha=.62;c.drawImage(sprite,-36,-46,72,72)}
 c.restore()
}
function particle(x,y,z,a,v,vz,type,life,size){
 if(debris.length>=155)debris.shift()
 debris.push({x,y,z,dx:Math.cos(a)*v,dy:Math.sin(a)*v,vz,type,life,total:life,size})
}
function fire(){
 flash=t;aim=Math.round(angle*16/pi)*pi/16
 let x=player.x+Math.cos(aim)*35,y=player.y+Math.sin(aim)*26
 particle(player.x,player.y,17,aim+1.6,80,85,'case',.85,2)
 for(let i=0;i<(wp===1?14:7);i++)particle(x,y,16,aim+rand()*1.7-.85,45+rand()*150,rand()*65,'spark',.09+rand()*.16,1)
 for(let i=0;i<3;i++)particle(x,y,17,aim+rand()-.5,15+rand()*26,25+rand()*25,'smoke',.4+rand()*.25,4)
}
function spray(e,dead){
 if(!dead&&t-(e.lastSpray??-1)<.09)return
 e.lastSpray=t
 let a=Math.atan2(e.y-player.y,e.x-player.x)
 for(let i=0;i<(dead?19:7);i++)particle(e.x,e.y,13,a+(rand()-.5)*(dead?5:1.75),25+rand()*105,rand()*95,save.dry?'spark':'blood',.6,1+rand()*2.2)
 if(dead&&!save.dry)stain(e.x,e.y,7+rand()*5)
}
function stain(x,y,r){if(stains.length>=180)stains.shift();stains.push({x,y,r,end:t+7})}
function advance(dt){
 debris=debris.filter(b=>{
  b.life-=dt;b.x+=b.dx*dt;b.y+=b.dy*dt;b.z+=b.vz*dt
  if(b.type!='smoke')b.vz-=450*dt
  if(b.z<0){
   if(b.type=='blood')stain(b.x,b.y,b.size)
   if(b.type!='case')return false
   b.z=0;b.vz=Math.abs(b.vz)*.34;b.dx*=.54;b.dy*=.54
  }
  return b.life>0
 })
 stains=stains.filter(b=>b.end>t)
}
function effects(){
 for(let b of debris){
  let x=b.x,y=b.y-b.z,f=b.life/b.total
  c.globalAlpha=Math.min(1,f*3)
  if(b.type=='blood'){
   line(x,y,x-b.dx*.04,y-(b.dy-b.vz)*.04,'#900e22',b.size*1.6);dot(x,y,b.size,'#ef2734')
  }else if(b.type=='smoke'){c.globalAlpha=f*.24;dot(x,y,3+12*(1-f),'#e1e6e3')}
  else if(b.type=='case'){let a=18*b.life;line(x,y,x+Math.cos(a)*4,y+Math.sin(a)*4,'#ffc450',2)}
  else line(x,y,x-b.dx*.043,y-b.dy*.043,'#ffcb51',1.8)
 }
 c.globalAlpha=1
 if(t-flash<.085){
  c.save();c.translate(player.x+Math.cos(aim)*35,player.y+Math.sin(aim)*26-5);c.rotate(Math.atan2(.75*Math.sin(aim),Math.cos(aim)))
  let r=(wp===1||wp===6?1.4:1)*(1-(t-flash)*7);c.scale(r,r);c.globalCompositeOperation='lighter'
  let halo=c.createRadialGradient(0,0,1,0,0,42);halo.addColorStop(0,'#ffb535cc');halo.addColorStop(1,'#ff801000');dot(0,0,42,halo)
  for(let i=-1;i<=1;i++)line(0,0,i?9:21,i*10,'#ff9827',4)
  dot(6,0,10,'#ffefa9',4);c.restore()
 }
}




