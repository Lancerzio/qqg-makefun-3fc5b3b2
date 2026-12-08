'use strict';
const canvas=document.querySelector('canvas'), ctx=canvas.getContext('2d');
const get=id=>document.getElementById(id), action=get('action');
let turn, state, phase, points, seconds, angle, countdown, result, frames=0, previous=0, remainder=0;
function reset(){turn=0;points=[0,0];seconds=90;angle=0;phase='ready';state=Court.setup(turn);result='';update();}
function update(){
 get('score').textContent=points.join(' – ');
 const t=Math.ceil(seconds);get('clock').textContent=String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');
 get('attempt').textContent=phase==='end'?'FULL TIME':('KICK '+(Math.floor(turn/2)+1)+' / 5  ·  '+(turn%2?'SALT WORKS':'PORT AMBER'));
 get('status').textContent=({ready:'Five kicks from the spot',aim:'Find your angle',cpu:'Salt Works lines up',flight:'Ball in play',result,end:points[0]===points[1]?'Honours even':(points[0]>points[1]?'Port Amber wins':'Salt Works wins')})[phase];
 action.disabled=!['ready','aim','end'].includes(phase);action.textContent=({ready:'Kick off ↗',aim:'Take shot ↗',end:'Rematch ↺'})[phase]||'In play';
}
function shoot(){Court.kick(state,angle);phase='flight';update();}
function activate(){if(phase==='end')reset();if(phase==='ready'){phase='aim';update();}else if(phase==='aim')shoot();}
action.onclick=activate;
function aim(e){const b=canvas.getBoundingClientRect();angle=Court.clamp(Math.atan2((e.clientY-b.top)*430/b.height-state.ball.y,Math.max(1,(e.clientX-b.left)*900/b.width-state.ball.x)),-1,1);}
canvas.onpointermove=e=>{if(phase==='aim')aim(e);};canvas.onpointerdown=e=>{if(phase==='aim')aim(e);activate();};
window.onkeydown = e => {
  const jumps = {PageUp: -0.125, PageDown: 0.125};
  if (Object.hasOwn(jumps, e.code)) {
    if (phase === 'aim') {
      e.preventDefault();
      angle = Court.clamp(angle + jumps[e.code], -1, 1);
    }
    return;
  }
  if (!['ArrowUp', 'ArrowDown', 'Space', 'Enter'].includes(e.code)) return;
  e.preventDefault();
  if (phase === 'aim' && e.code.startsWith('Arrow')) {
    const step = e.shiftKey ? 0.005 : 0.025;
    angle = Court.clamp(angle + (e.code === 'ArrowUp' ? -step : step), -1, 1);
  } else if (!e.repeat && ['Enter', 'Space'].includes(e.code)) {
    activate();
  }
};
function tick(){
 frames++;if(phase==='ready'||phase==='end')return;
 seconds=Math.max(0,seconds-1/60);
 if(seconds===0 && phase!=='flight'){phase='end';update();return;}
 if(phase==='flight'){
   const verdict=Court.step(state);
   if(verdict){result=verdict;const shooter=turn%2;if(verdict==='Goal')points[shooter]++;if(verdict==='Own goal')points[1-shooter]++;countdown=72;phase='result';update();}
 }else if(phase==='cpu' && --countdown<=0)shoot();
 else if(phase==='result' && --countdown<=0){
   if(turn===9||seconds===0){phase='end';}else{turn++;state=Court.setup(turn);angle=turn%2?Math.atan2(215+[54,-52,40,-57,48][Math.floor(turn/2)]-state.ball.y,570):0;phase=turn%2?'cpu':'aim';countdown=52;}update();
 }
 if(frames%12===0)update();
}
const cream='#e8d9b3';
function line(x,y,X,Y){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke();}
function disc(x,y,r,color){ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fillStyle=color;ctx.fill();}
function token(x,y,team,num){const color=team===1?'#cf6039':'#458698';disc(x+2,y+5,17,'#233b30');disc(x,y,17,'#dbbc80');disc(x,y,14,'#413e32');disc(x,y-1,12,color);ctx.fillStyle='#fff1c8';ctx.font='bold 13px Georgia';ctx.textAlign='center';ctx.fillText(num,x,y+4);}
function draw(){
 const c=ctx;c.clearRect(0,0,900,430);c.fillStyle='#735c3b';c.fillRect(0,0,900,430);
 for(let i=0;i<12;i++){c.fillStyle=i%2?'#466e58':'#426a53';c.fillRect(14+i*73,14,73,402);}
 for(let i=0;i<360;i++){const x=17+(i*307)%867,y=17+(i*139)%396;c.fillStyle='rgba(233,232,176,.12)';c.fillRect(x,y,1+(i%3),1);}
 c.strokeStyle='#c5c8a2';c.lineWidth=2;c.strokeRect(42,34,816,362);line(450,34,450,396);c.beginPath();c.arc(450,215,58,0,2*Math.PI);c.stroke();disc(450,215,3,cream);
 for(const right of [false,true]){const x=right?858:42,dir=right?-1:1;c.strokeRect(x,108,dir*117,214);c.strokeRect(x,157,dir*45,116);disc(x+dir*86,215,3,cream);c.fillStyle='#2a403a';c.fillRect(x-dir*24,140,dir*24,150);c.strokeStyle='#d0b98a';for(let i=0;i<=24;i+=6)line(x-dir*i,140,x-dir*i,290);for(let i=0;i<=150;i+=10)line(x,140+i,x-dir*24,140+i);c.strokeStyle='#c5c8a2';}
 for(const x of [7,893])for(const y of [7,423]){disc(x,y,4,'#ddbf84');c.strokeStyle='#5a4b37';line(x-2,y+2,x+2,y-2);}
 const b=state.ball;token(state.side===1?135:765,215,state.side,'1');state.pins.forEach((p,i)=>token(p.x,p.y,p.team,[4,8,6,3][i]));token(state.keeper.x,state.keeper.y,-state.side,'1');
 const start=Court.setup(turn).ball;token(start.x-28*state.side,start.y,state.side,'9');
 if(['ready','aim','cpu'].includes(phase)){c.strokeStyle='#ffdfa3';c.lineWidth=3;c.setLineDash([4,8]);line(b.x,b.y,b.x+state.side*132*Math.cos(angle),b.y+132*Math.sin(angle));c.setLineDash([]);}
 state.history.forEach(([x,y],i)=>disc(x,y,1+i/7,'rgba(255,224,153,'+(i/38)+')'));disc(b.x+1,b.y+3,7,'#3e4938');disc(b.x,b.y,7,'#f9edcd');disc(b.x-1,b.y,3,'#534d3a');
 if(phase==='result'||phase==='end'){const word=phase==='end'?'FULL TIME':result.toUpperCase();c.font='italic bold 36px Georgia';const width=c.measureText(word).width+60;c.fillStyle='#233a34';c.fillRect(450-width/2,183,width,62);c.strokeStyle='#d8b980';c.strokeRect(454-width/2,187,width-8,54);c.textAlign='center';c.fillStyle=cream;c.fillText(word,450,225);}
}
function frame(now){remainder+=Math.min(100,now-(previous||now));previous=now;while(remainder>=1000/60){tick();remainder-=1000/60;}draw();requestAnimationFrame(frame);}reset();requestAnimationFrame(frame);
