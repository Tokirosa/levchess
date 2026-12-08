/* Ascension Chess — pure rules, usable in the browser and Node.js. */
(function(root){
'use strict';
const orth=[-16,16,-1,1], diag=[-17,-15,15,17], all=[...orth,...diag];
const knight=[-33,-31,-18,-14,14,18,31,33], extended=[-49,-47,-19,-13,13,19,47,49];
const on=i=>i>=0&&i<128&&!(i&0x88);
const sq=i=>'abcdefgh'[i&7]+(8-(i>>4));
const index=s=>(8-Number(s[1]))*16+'abcdefgh'.indexOf(s[0]);
const make=(type,color,level=1)=>({type,color,level});
const key=m=>sq(m.from)+sq(m.to)+(m.promotion||'');
const rookRights={119:1,112:2,7:4,0:8};
function fromFen(fen){
 const [placement,turn,rights,ep,half='0',full='1']=fen.split(' '), board=Array(128).fill(null);
 placement.split('/').forEach((rank,r)=>{let c=0;for(const char of rank){if(/[1-8]/.test(char))c+=Number(char);else board[r*16+c++]=make(char.toLowerCase(),char===char.toUpperCase()?1:-1);}});
 return {board,turn:turn==='w'?1:-1,rights:['K','Q','k','q'].reduce((v,x,i)=>v|(rights.includes(x)?1<<i:0),0),ep:ep==='-'?-1:index(ep),half:+half,full:+full};
}
const initial=()=>fromFen('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
// These are the upgrade settings. Each [direction list, maximum distance, jumps] describes a move.
function patterns(p){
 const l=p.level;
 switch(p.type){
  case 'n':return [[knight,1,true],...(l>=2?[[orth,1,false]]:[]),...(l>=3?[[extended,1,true]]:[])];
  case 'b':return [[diag,7,false],...(l>=2?[[orth,l-1,false]]:[])];
  case 'r':return [[orth,7,false],...(l>=2?[[diag,l-1,false]]:[])];
  case 'q':return [[all,7,false],...(l>=2?[[orth.map(d=>2*d),1,true]]:[]),...(l>=3?[[diag.map(d=>2*d),1,true]]:[])];
  case 'k':return [[all,1,false]];
  default:return [];
 }
}
function destinations(s,f,attackOnly=false){
 const p=s.board[f], out=new Set(); if(!p)return [];
 const step=-16*p.color;
 if(p.type==='p'){
  if(attackOnly){for(const d of [-1,1])if(on(f+step+d))out.add(f+step+d);if(p.level>=3&&on(f+step))out.add(f+step);return [...out];}
  const a=f+step,b=f+2*step;
  if(on(a)&&!s.board[a]){out.add(a);if(on(b)&&!s.board[b]&&(p.level>=2||(f>>4)===(p.color===1?6:1)))out.add(b);}
  else if(on(a)&&p.level>=3&&s.board[a]?.color===-p.color)out.add(a);
  for(const d of [-1,1]){const t=a+d;if(on(t)&&(s.board[t]?.color===-p.color||(t===s.ep&&!s.board[t]&&s.board[t-step]?.type==='p'&&s.board[t-step]?.color===-p.color)))out.add(t);}
 }else for(const [dirs,range,jump] of patterns(p))for(const d of dirs)for(let n=1;n<=range;n++){
  const t=f+d*n;if(!on(t))break;
  if(attackOnly||s.board[t]?.color!==p.color)out.add(t);
  if(jump||s.board[t])break;
 }
 return [...out];
}
function attacked(s,t,by){return s.board.some((p,f)=>p&&p.color===by&&destinations(s,f,true).includes(t));}
function checked(s,color=s.turn){const k=s.board.findIndex(p=>p?.type==='k'&&p.color===color);return k<0||attacked(s,k,-color);}
function pseudo(s){
 const out=[];s.board.forEach((p,f)=>{if(!p||p.color!==s.turn)return;
  const add=(to,flag='')=>{if(s.board[to]?.type==='k')return;if(p.type==='p'&&[0,7].includes(to>>4))for(const promotion of ['q','r','b','n'])out.push({from:f,to,flag,promotion});else out.push({from:f,to,flag});};
  for(const t of destinations(s,f))add(t,p.type==='p'&&t===s.ep&&!s.board[t]&&((t-f)&15)!==0?'ep':'');
  const home=p.color===1?116:4,bit=p.color===1?1:4;
  if(p.type==='k'&&f===home&&!checked(s)){
   for(const [direction,mask,rookOffset,clear] of [[1,bit,3,[1,2]],[-1,bit<<1,-4,[-1,-2,-3]]]){
    const r=s.board[f+rookOffset];if(!(s.rights&mask)||r?.type!=='r'||r.color!==p.color||clear.some(d=>s.board[f+d]))continue;
    // Test the transit square after the king leaves its original square.
    const transit=apply(s,{from:f,to:f+direction,flag:''});
    if(!checked(transit,p.color))add(f+2*direction,'castle');
   }
  }
 });return out;
}
function apply(s,m){
 const {from:f,to:t,flag,promotion}=m, board=s.board.slice(), p=s.board[f], captureSquare=flag==='ep'?t+16*p.color:t,captured=board[captureSquare];
 let rights=s.rights;board[f]=null;if(captured)board[captureSquare]=null;
 // One capture = one level. The king never levels; promotion resets to level 1.
 const level=promotion?1:captured&&p.type!=='k'?Math.min(3,p.level+1):p.level;
 board[t]=make(promotion||p.type,p.color,level);
 if(flag==='castle'){const rf=t>f?f+3:f-4,rt=t>f?f+1:f-1;board[rt]=board[rf];board[rf]=null;}
 if(p.type==='k')rights&=p.color===1?~3:~12;
 if(p.type==='r')rights&=~(rookRights[f]||0);
 if(captured?.type==='r')rights&=~(rookRights[captureSquare]||0);
 const ep=p.type==='p'&&Math.abs(t-f)===32&&(f>>4)===(p.color===1?6:1)?(f+t)/2:-1;
 return {board,turn:-s.turn,rights,ep,half:p.type==='p'||captured?0:s.half+1,full:s.full+(s.turn===-1?1:0)};
}
const legal=s=>pseudo(s).filter(m=>!checked(apply(s,m),s.turn));
function positionKey(s){return s.board.map(p=>p?`${p.color===1?'w':'b'}${p.type}${p.level}`:'.').join('/')+`:${s.turn}:${s.rights}:${s.ep>=0&&legal(s).some(m=>m.flag==='ep')?s.ep:-1}`;}
function status(s,history=[s]){
 const moves=legal(s),check=checked(s),color=s.turn===1?'White':'Black';
 if(!moves.length)return {done:true,text:check?`Checkmate — ${s.turn===1?'Black':'White'} wins!`:'Draw — stalemate'};
 if(s.board.filter(Boolean).length===2)return {done:true,text:'Draw — bare kings'};
 const repeats=history.filter(h=>positionKey(h)===positionKey(s)).length;
 if(repeats>=5||s.half>=150)return {done:true,text:repeats>=5?'Draw — fivefold repetition':'Draw — 75-move rule'};
 return {done:false,text:`${color} to move${check?' · CHECK':''}`,claim:repeats>=3?'threefold repetition':s.half>=100?'50-move rule':null};
}
function describe(s,m){const p=s.board[m.from],next=apply(s,m).board[m.to],cap=m.flag==='ep'||!!s.board[m.to];return `${s.full}${s.turn===1?'.':'…'} ${m.flag==='castle'?(m.to>m.from?'O-O':'O-O-O'):`${p.type==='p'?'':p.type.toUpperCase()}${sq(m.from)}${cap?'×':'–'}${sq(m.to)}${m.promotion?'='+m.promotion.toUpperCase():''}`}${next.level>p.level?` · L${next.level}`:''}${checked(apply(s,m))?'+':''}`;}
const api={initial,fromFen,make,index,sq,key,patterns,destinations,attacked,checked,apply,legal,status,describe};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Ascension=api;
})(typeof globalThis!=='undefined'?globalThis:this);
