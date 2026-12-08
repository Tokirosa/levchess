/* Browser interface. The rules live in engine.js. */
'use strict';
const E=window.Ascension,$=id=>document.getElementById(id);
const names={p:'Pawn',n:'Knight',b:'Bishop',r:'Rook',q:'Queen',k:'King'};
const sprite={wp:'assets/pieces/wp.png',wn:'assets/pieces/wn.png',wb:'assets/pieces/wb.png',wr:'assets/pieces/wr.png',wq:'assets/pieces/wq.png',wk:'assets/pieces/wk.png',bp:'assets/pieces/bp.png',bn:'assets/pieces/bn.png',bb:'assets/pieces/bb.png',br:'assets/pieces/br.png',bq:'assets/pieces/bq.png',bk:'assets/pieces/bk.png'};
const info={p:['Standard pawn movement.','Veteran — advance two squares from any rank if clear.','Vanguard — also capture one square straight ahead.'],n:['Standard knight jump.','Royal Cavalry — also move one square orthogonally.','Dread Knight — also jump three squares plus one perpendicular.'],b:['Standard diagonal sliding.','High Priest — also move one square orthogonally.','Archbishop — extend the orthogonal move to two squares.'],r:['Standard orthogonal sliding.','Sentinel — also move one square diagonally.','Bastion — extend the diagonal move to two squares.'],q:['Standard queen sliding.','Empress — also jump exactly two squares orthogonally.','Ascendant — also jump exactly two squares diagonally.'],k:['Standard king movement and castling. Cannot level up.']};
let states=[E.initial()], moves=[], selected=-1, flipped=false, claimed=null;
const current=()=>states.at(-1);
const rules=$('rules');for(const [type,levels] of Object.entries(info)){const section=document.createElement('section');const h=document.createElement('h3');h.textContent=names[type];section.append(h);levels.forEach((s,i)=>{const p=document.createElement('p');p.textContent=`L${i+1}: ${s}`;section.append(p);});rules.append(section);} const note=document.createElement('p');note.textContent='Captures level up the moving piece immediately. Promotions reset to Level 1. En passant is only available after a pawn double-steps from its home rank. Standard checkmate and castling rules apply to the upgraded movement. No extra turns.';rules.append(note);
function render(){
 const s=current(), state=E.status(s,states), ended=state.done||!!claimed, legal=ended?[]:E.legal(s), targets=new Set(legal.filter(m=>m.from===selected).map(m=>m.to));
 $('status').textContent=claimed||state.text;$('turn-mark').style.background=s.turn===1?'#fff1f8':'#100b11';$('undo').disabled=states.length===1&&!claimed;$('claim').hidden=ended||!state.claim;
 const board=$('board'), prior=moves.at(-1)?.move;board.replaceChildren();
 for(let j=0;j<64;j++){
  const v=flipped?63-j:j, i=(v>>3)*16+(v&7),p=s.board[i],cell=document.createElement('button');
  cell.type='button';cell.dataset.square=E.sq(i);cell.className='square '+(((i>>4)+(i&7))%2?'dark':'light');
  cell.setAttribute('aria-label',`${E.sq(i)}${p?`, ${p.color===1?'White':'Black'} ${names[p.type]}, level ${p.level}`:', empty'}${targets.has(i)?', legal destination':''}`);
  if(prior&&(i===prior.from||i===prior.to))cell.classList.add('last');if(i===selected)cell.classList.add('selected');if(targets.has(i))cell.classList.add('target',...(p||legal.some(m=>m.from===selected&&m.to===i&&m.flag==='ep')?['capture']:[]));
  if(p?.type==='k'&&p.color===s.turn&&E.checked(s))cell.classList.add('check');
  if(p){
    const img=document.createElement('img');
    img.className='piece-sprite';
    img.alt='';
    img.draggable=false;
    img.src=sprite[(p.color===1?'w':'b')+p.type];
    cell.append(img);
    if(p.level>1){const level=document.createElement('span');level.className='level'+(p.level===3?' three':'');level.textContent=p.level;cell.append(level);}
  }
  if(targets.has(i)){const dot=document.createElement('span');dot.className='target-dot';cell.append(dot);}
  if(j%8===0){const rank=document.createElement('span');rank.className='coord';rank.textContent=E.sq(i)[1];cell.append(rank);}
  if(j>=56){const file=document.createElement('span');file.className='coord file';file.textContent=E.sq(i)[0];cell.append(file);}
  cell.addEventListener('click',()=>select(i));board.append(cell);
 }
 const p=s.board[selected];$('piece-title').textContent=p?`${p.color===1?'White':'Black'} ${names[p.type]} · Level ${p.level}`:'Select a piece';
 $('piece-details').replaceChildren();if(p){info[p.type].forEach((desc,i)=>{const line=document.createElement('p');const label=document.createElement('strong');label.textContent=`L${i+1} ${i<p.level?'✓':'🔒'} `;line.append(label,desc);$('piece-details').append(line);});}else $('piece-details').textContent='Capture an opposing piece to gain one level. The maximum is level 3.';
 $('history').replaceChildren(...moves.map(m=>{const li=document.createElement('li');li.textContent=m.label;return li;}));$('history').scrollTop=$('history').scrollHeight;
}
function select(i){const s=current();if(claimed||E.status(s,states).done)return;
 if(s.board[i]?.color===s.turn){selected=selected===i?-1:i;render();return;}
 const options=E.legal(s).filter(m=>m.from===selected&&m.to===i);if(!options.length){selected=-1;render();return;}
 if(options.length===1)play(options[0]);else {const dialog=$('promotion');$('choices').replaceChildren();options.forEach(m=>{const b=document.createElement('button');b.textContent=names[m.promotion];b.onclick=()=>{dialog.close();play(m);};$('choices').append(b);});dialog.showModal();}
}
function play(m){const s=current();if(!E.legal(s).some(x=>E.key(x)===E.key(m)))return;moves.push({move:m,label:E.describe(s,m)});states.push(E.apply(s,m));selected=-1;render();}
$('cancel').onclick=()=>$('promotion').close();$('undo').onclick=()=>{if(claimed)claimed=null;else if(states.length>1){states.pop();moves.pop();}selected=-1;render();};$('flip').onclick=()=>{flipped=!flipped;render();};$('restart').onclick=()=>{if(moves.length&&!window.confirm('Start a new game?'))return;states=[E.initial()];moves=[];selected=-1;claimed=null;render();};$('claim').onclick=()=>{const claim=E.status(current(),states).claim;if(claim){claimed='Draw claimed — '+claim;selected=-1;render();}};
render();
