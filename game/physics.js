'use strict';
const Court = (() => {
  const left = 42, right = 858, mid = 215, opening = 75;
  const clamp = (n, low, high) => Math.max(low, Math.min(high,n));
  function setup(turn) {
    const side = turn % 2 ? -1 : 1, fixture = Math.floor(turn/2) % 5;
    const flip = x => side === 1 ? x : 900-x;
    const y = [215,130,286,163,263][fixture];
    return {side, ball:{x:flip(290),y,vx:0,vy:0}, keeper:{x:flip(820),y:215},
      pins:[[438,110],[511,269],[628,170],[684,317]].map(([x,y],i)=>({x:flip(x),y:clamp(y+([0,38,-24,54,-46][fixture])*(i%2?1:-1),58,374),team:i<2?side:-side})), history:[], steps:0};
  }
  function kick(s, angle) {
    s.ball.vx = s.side*11*Math.cos(angle); s.ball.vy=11*Math.sin(angle);
  }
  function step(s) {
    const b=s.ball, k=s.keeper;
    // Read the approaching shot, including rebounds from the touchlines.
    const arrival = (k.x-b.x)/b.vx;
    let target = b.y;
    if (Number.isFinite(arrival) && arrival>0) {
      const span=394-36, distance=b.y-36+b.vy*arrival;
      const folded=((distance%(2*span))+2*span)%(2*span);
      target=36+Math.min(folded,2*span-folded);
    }
    k.y += clamp(clamp(target,mid-opening+9,mid+opening-9)-k.y,-1.15,1.15);
    s.history.push([b.x,b.y]); if(s.history.length>16)s.history.shift();
    b.x+=b.vx; b.y+=b.vy; s.steps++;
    for(const p of s.pins){
      const dx=b.x-p.x,dy=b.y-p.y,dist=Math.hypot(dx,dy),dot=(dx*b.vx+dy*b.vy)/(dist||1);
      if(dist<23 && dot<0){const nx=dx/(dist||1),ny=dy/(dist||1); b.vx-=1.95*dot*nx;b.vy-=1.95*dot*ny; b.x=p.x+23*nx;b.y=p.y+23*ny;}
    }
    if(b.y<36 || b.y>394){b.y=clamp(b.y,36,394);b.vy*=-1;}
    if(Math.hypot(b.x-k.x,b.y-k.y)<23)return 'Saved';
    if(b.x<left || b.x>right){if(Math.abs(b.y-mid)<opening)return (b.x>right)===(s.side===1)?'Goal':'Own goal'; return 'Wide';}
    if(s.steps>220)return 'Time';
    return '';
  }
  return {setup,kick,step,clamp};
})();
if(typeof module!=='undefined')module.exports=Court;
