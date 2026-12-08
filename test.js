const assert=require('node:assert/strict'),E=require('./engine.js');
const I=E.index;
function move(s,k){const m=E.legal(s).find(m=>E.key(m)===k);assert.ok(m,`Expected legal ${k}`);return E.apply(s,m);}
function position(fen,levels={}){const s=E.fromFen(fen);for(const [sq,l] of Object.entries(levels))s.board[I(sq)].level=l;return s;}
function has(s,k){return E.legal(s).some(m=>E.key(m)===k);}
let s=E.initial();assert.equal(E.legal(s).length,20);for(const k of ['e2e4','d7d5','e4d5','c7c6','d5c6'])s=move(s,k);assert.equal(s.board[I('c6')].level,3);
// Standard en passant and level-up.
s=E.initial();for(const k of ['e2e4','a7a6','e4e5','d7d5','e5d6'])s=move(s,k);assert.equal(s.board[I('d6')].level,2);assert.equal(s.board[I('d5')],null);
s=position('4k3/8/8/8/4P3/8/8/4K3 w - - 0 1',{e4:2});s=move(s,'e4e6');assert.equal(s.ep,-1);
s=position('4k3/8/8/4p3/4P3/8/8/4K3 w - - 0 1',{e4:3});s=move(s,'e4e5');assert.equal(s.board[I('e5')].level,3);
s=position('4k3/8/8/8/3N4/8/8/4K3 w - - 0 1',{d4:3});for(const k of ['d4d5','d4e7','d4g5','d4f5'])assert.ok(has(s,k),k);assert.ok(!has(s,'d4e5'));
s=position('4k3/8/8/8/3B4/8/8/4K3 w - - 0 1',{d4:3});assert.ok(has(s,'d4d6'));assert.ok(!has(s,'d4d7'));
s=position('4k3/8/8/8/3R4/8/8/4K3 w - - 0 1',{d4:3});assert.ok(has(s,'d4f6'));assert.ok(!has(s,'d4g7'));
s=position('4k3/8/8/8/3QP3/4P3/8/4K3 w - - 0 1',{d4:3});assert.ok(has(s,'d4f4'));assert.ok(has(s,'d4f2'));assert.ok(!has(s,'d4g4'));
s=position('4k3/P7/8/8/8/8/8/4K3 w - - 0 1',{a7:3});s=move(s,'a7a8n');assert.equal(s.board[I('a8')].level,1);assert.equal(s.board[I('a8')].type,'n');
s=position('4k3/8/8/8/8/8/8/R3K2R w KQ - 0 1',{h1:3});s=move(s,'e1g1');assert.equal(s.board[I('f1')].level,3);assert.equal(s.rights,0);
s=position('4k3/8/8/8/8/5n2/8/4K2R w K - 0 1',{f3:3});assert.ok(!has(s,'e1g1'));
s=position('4k3/8/8/8/8/4r3/4R3/4K3 w - - 0 1');assert.ok(!has(s,'e2d2'));
s=position('4k3/8/8/8/8/8/4p3/4K3 w - - 0 1');s=move(s,'e1e2');assert.equal(s.board[I('e2')].level,1);
s=E.initial();for(const k of ['f2f3','e7e5','g2g4','d8h4'])s=move(s,k);assert.match(E.status(s).text,/Black wins/);
s=position('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1');assert.match(E.status(s).text,/stalemate/);
s=E.initial();const history=[s];for(let i=0;i<2;i++)for(const k of ['g1f3','g8f6','f3g1','f6g8']){s=move(s,k);history.push(s);}assert.equal(E.status(s,history).claim,'threefold repetition');
console.log('All engine tests passed.');
