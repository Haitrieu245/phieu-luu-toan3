/* ================= GIẢI TOÁN CÓ LỜI VĂN =================
   Mỗi bài giải theo 5 bước:
   ① Đọc đề: chạm vào câu hỏi, điền tóm tắt, chọn "cần mấy phép tính"
   ② chọn câu lời giải  ③ chọn phép tính  ④ điền kết quả  ⑤ chọn đáp số.
   Một bài toán: {s:[câu…], tt:[[nhãn, số|'?'|chữ, đơn vị]…], dia, why, parts:[…], dap, dapWrong, alt, concl}
   Một phép tính: {lead, bad:[…], e:'a + b', ans, unit, hint, wrong:[…], eq, fixedLead, fixedE, conv, numHint} */
const kwh=s=>s.replace(/\[\[(.+?)\]\]/g,'<span class="kw">$1</span>');
const kwPlain=s=>s.replace(/\[\[(.+?)\]\]/g,'$1');
// Các phép tính sai để chọn (đổi dấu; trừ và chia luôn lấy số lớn trước)
function gtWrong(e,n=2){
  const [x,op,y]=e.split(' '),a=+x,b=+y,big=Math.max(a,b),sm=Math.min(a,b);
  const mk={'+':`${x} + ${y}`,'−':`${big} − ${sm}`,'×':`${x} × ${y}`,':':`${big} : ${sm}`};
  return({'+':['−','×',':'],'−':['+',':','×'],'×':['+',':','−'],':':['×','−','+']}[op]).map(o=>mk[o]).filter(s=>s!==e).slice(0,n);
}
const GT_ONE='Đề đã cho đủ số để tìm ngay điều bài hỏi, chỉ cần một phép tính.';

/* ---------- sơ đồ đoạn thẳng ---------- */
// rows:[{n:'tên', segs:[{w, t:'nhãn trên', ghost:true=nét đứt}], end:'chữ bên phải'}], brace:'? l' (ngoặc gộp các hàng)
function segDia(rows,brace){
  const L=82,BW=190,RH=50,top=28;
  const tot=r=>r.segs.reduce((a,s)=>a+s.w,0),sc=BW/Math.max(...rows.map(tot));
  let g='',xMax=0;
  rows.forEach((r,i)=>{
    const y=top+i*RH;let x=L,xe=L;
    g+=`<text x="${L-10}" y="${y+5}" text-anchor="end" class="dn">${r.n}</text><line x1="${L}" y1="${y-7}" x2="${L}" y2="${y+7}" class="dk"/>`;
    r.segs.forEach(s=>{
      const w=s.w*sc;
      g+=`<line x1="${x}" y1="${y}" x2="${x+w}" y2="${y}" class="${s.ghost?'dg':'dl'}"/><line x1="${x+w}" y1="${y-7}" x2="${x+w}" y2="${y+7}" class="${s.ghost?'dgk':'dk'}"/>`;
      if(s.t)g+=`<text x="${x+w/2}" y="${y-12}" text-anchor="middle" class="${s.t.includes('?')?'dq':'dt'}">${s.t}</text>`;
      x+=w;if(!s.ghost)xe=x;
    });
    if(r.end)g+=`<text x="${xe+8}" y="${y+6}" class="${r.end.includes('?')?'dq':'dt'}">${r.end}</text>`;
    xMax=Math.max(xMax,x);
  });
  if(brace){
    const x=xMax+12,y1=top-8,y2=top+(rows.length-1)*RH+8,ym=(y1+y2)/2;
    g+=`<path d="M${x} ${y1} q8 0 8 8 V${ym-6} q0 6 7 6 q-7 0 -7 6 V${y2-8} q0 8 -8 8" class="db"/><text x="${x+20}" y="${ym+6}" class="dq">${brace}</text>`;
  }
  return`<svg viewBox="0 0 ${Math.max(xMax+95,320)} ${top+(rows.length-1)*RH+22}" class="fig wide gt-dia" aria-hidden="true">${g}</svg>`;
}
const clampW=(v,a,b)=>Math.max(a,Math.min(b,v));

/* ---------- bối cảnh so sánh hai bên ---------- */
const GT_NAMES=['Lan','Mai','Hoa','Nam','Minh','An','Bình','Hà','Linh','Khôi','Ngọc','Tú','Hùng','Thảo'];
function cmpCtx(){return pick([
  ()=>{const [A,B]=shuffle(GT_NAMES),it=pick(['viên bi','quyển truyện','con tem','ngôi sao giấy','con hạc giấy','nhãn vở']);
    return{A,B,aL:A,bL:B,sA:A,sB:B,verb:'có',what:it,unit:it,ask:`bao nhiêu ${it}`,group:'bạn',alt:'bạn',lo:25,hi:60,dLo:5,dHi:18,gLo:6,gHi:20}},
  ()=>{const th=pick(['nước mắm','dầu ăn']);
    return{A:'Thùng thứ nhất',B:'Thùng thứ hai',aL:'thùng thứ nhất',bL:'thùng thứ hai',sA:'Thùng 1',sB:'Thùng 2',verb:'có',what:`lít ${th}`,unit:'l',unitTxt:`l ${th}`,ask:`bao nhiêu lít ${th}`,group:'thùng',alt:'kg',lo:120,hi:380,dLo:25,dHi:95,gLo:40,gHi:150}},
  ()=>({A:'Bao thứ nhất',B:'Bao thứ hai',aL:'bao thứ nhất',bL:'bao thứ hai',sA:'Bao 1',sB:'Bao 2',verb:'có',what:'ki-lô-gam gạo',unit:'kg',unitTxt:'kg gạo',ask:'bao nhiêu ki-lô-gam gạo',group:'bao',alt:'l',lo:60,hi:250,dLo:15,dHi:50,gLo:25,gHi:120}),
  ()=>({A:'Lớp 3A',B:'Lớp 3B',aL:'lớp 3A',bL:'lớp 3B',sA:'3A',sB:'3B',verb:'trồng được',what:'cây',unit:'cây',ask:'bao nhiêu cây',group:'lớp',alt:'bạn',lo:25,hi:80,dLo:5,dHi:20,gLo:12,gHi:35}),
  ()=>({A:'Đội Một',B:'Đội Hai',aL:'đội Một',bL:'đội Hai',sA:'Đội Một',sB:'Đội Hai',verb:'thu được',what:'ki-lô-gam giấy vụn',unit:'kg',unitTxt:'kg giấy vụn',ask:'bao nhiêu ki-lô-gam giấy vụn',group:'đội',alt:'đội',lo:40,hi:150,dLo:10,dHi:40,gLo:20,gHi:90}),
])()}
function cmpTxt(C){
  const ld=X=>`${X} ${C.verb} số ${C.what} là:`;
  return{lA:ld(C.A),lB:ld(C.B),lT:`Cả hai ${C.group} ${C.verb} số ${C.what} là:`,
    qty:n=>`${n} ${C.unitTxt||C.unit}`,amt:n=>`${n} ${C.unit}`,dl:n=>C.unit.length>4?`${n}`:`${n} ${C.unit}`,
    has:(X,n)=>`${X} ${C.verb} ${n} ${C.unitTxt||C.unit}.`,
    askB:`Hỏi ${C.bL} ${C.verb} ${C.ask}?`,askT:`Hỏi cả hai ${C.group} ${C.verb} ${C.ask}?`,
    whyT:`Muốn tìm cả hai ${C.group}, phải tìm ${C.bL} trước (đề chưa cho).`};
}
// phép tính thứ hai "cả hai": luôn có lỗi hay gặp là cộng luôn số trong đề
const partTot=(C,T,a,B,given)=>({lead:T.lT,bad:[T.lB,T.lA],e:`${a} + ${B}`,ans:a+B,unit:C.unit,
  wrong:[`${a} + ${given}`,`${Math.max(a,B)} − ${Math.min(a,B)}`],hint:`“Cả hai” → cộng số của ${C.aL} với số của ${C.bL} vừa tìm được (${B}).`});

/* Mỗi họ bài: seed() tạo số; one(s) bài một phép tính; two(s) bài hai phép tính (cùng đề, khác câu hỏi) */
const FAM={};
FAM.hon={seed(){const C=cmpCtx();return{C,a:rnd(C.lo,C.hi),b:rnd(C.dLo,C.dHi)}},
  base({C,a,b},two){const T=cmpTxt(C),wb=clampW(6*b/a,1.2,3.5),B=a+b;
    return{C,T,B,s:[T.has(C.A,a),`${C.B} ${C.verb} [[nhiều hơn]] ${C.aL} ${T.amt(b)}.`],
      tt:[[`${C.A}:`,a,C.unit],[`${C.B} nhiều hơn:`,b,C.unit]],
      dia:segDia([{n:C.sA,segs:[{w:6,t:T.dl(a)}]},{n:C.sB,segs:[{w:6},{w:wb,t:T.dl(b)}],end:two?'':'?'}],two?`? ${C.unit}`:''),
      p1:{lead:T.lB,bad:[T.lA,T.lT],e:`${a} + ${b}`,ans:B,unit:C.unit,hint:'Đề nói “nhiều hơn” → làm phép cộng.'}}},
  one(s){const x=this.base(s,false);return{s:[...x.s,x.T.askB],tt:[...x.tt,[`${x.C.B}:`,'?',x.C.unit]],dia:x.dia,parts:[x.p1],alt:x.C.alt}},
  two(s){const x=this.base(s,true);return{s:[...x.s,x.T.askT],tt:[...x.tt,[`Cả hai ${x.C.group}:`,'?',x.C.unit]],dia:x.dia,why:x.T.whyT,
    parts:[x.p1,partTot(x.C,x.T,s.a,x.B,s.b)],alt:x.C.alt}}};
FAM.kem={seed(){const C=cmpCtx(),a=rnd(C.lo,C.hi);let b;do b=rnd(C.dLo,Math.min(C.dHi,a-10));while(2*b===a);return{C,a,b}},
  base({C,a,b},two){const T=cmpTxt(C),wb=clampW(6*b/a,1.2,3),B=a-b;
    return{C,T,B,s:[T.has(C.A,a),`${C.B} ${C.verb} [[ít hơn]] ${C.aL} ${T.amt(b)}.`],
      tt:[[`${C.A}:`,a,C.unit],[`${C.B} ít hơn:`,b,C.unit]],
      dia:segDia([{n:C.sA,segs:[{w:6,t:T.dl(a)}]},{n:C.sB,segs:[{w:6-wb,t:two?'':'?'},{w:wb,t:T.dl(b),ghost:true}]}],two?`? ${C.unit}`:''),
      p1:{lead:T.lB,bad:[T.lA,T.lT],e:`${a} − ${b}`,ans:B,unit:C.unit,hint:'Đề nói “ít hơn” → làm phép trừ.'}}},
  one(s){return FAM.hon.one.call(this,s)},two(s){return FAM.hon.two.call(this,s)}};
FAM.gap={seed(){const C=cmpCtx(),a=rnd(C.gLo,C.gHi);return{C,a,k:rnd(2,a<=20?5:4)}},
  base({C,a,k},two){const T=cmpTxt(C),B=a*k;
    return{C,T,B,s:[T.has(C.A,a),`${C.B} ${C.verb} số ${C.what} [[gấp ${k} lần]] ${C.aL}.`],
      tt:[[`${C.A}:`,a,C.unit],[`${C.B} gấp ${C.aL}:`,k,'lần']],
      dia:segDia([{n:C.sA,segs:[{w:1}],end:T.dl(a)},{n:C.sB,segs:rep(k,()=>({w:1})),end:two?'':'?'}],two?`? ${C.unit}`:''),
      p1:{lead:T.lB,bad:[T.lA,T.lT],e:`${a} × ${k}`,ans:B,unit:C.unit,hint:`Đề nói “gấp ${k} lần” → làm phép nhân với ${k}.`}}},
  one(s){return FAM.hon.one.call(this,s)},
  two(s){const x=this.base(s,true),p2=partTot(x.C,x.T,s.a,x.B,s.k);p2.wrong=[`${s.a} + ${s.k}`,`${x.B} − ${s.a}`];
    return{s:[...x.s,x.T.askT],tt:[...x.tt,[`Cả hai ${x.C.group}:`,'?',x.C.unit]],dia:x.dia,why:x.T.whyT,parts:[x.p1,p2],alt:x.C.alt}}};
// gấp lên rồi hỏi "nhiều hơn bao nhiêu"
FAM.gapH={seed:FAM.gap.seed,base:FAM.gap.base,one(s){return FAM.hon.one.call(this,s)},
  two(s){const x=this.base(s,false),{C,T}=x;
    return{s:[...x.s,`Hỏi ${C.bL} ${C.verb} [[nhiều hơn]] ${C.aL} ${C.ask}?`],tt:[...x.tt,[`${C.B} nhiều hơn ${C.aL}:`,'?',C.unit]],
      why:`Muốn biết ${C.bL} nhiều hơn bao nhiêu, phải tìm ${C.bL} có bao nhiêu trước (đề chưa cho).`,
      parts:[x.p1,{lead:`${C.B} ${C.verb} nhiều hơn ${C.aL} số ${C.what} là:`,bad:[T.lB,T.lT],e:`${x.B} − ${s.a}`,ans:x.B-s.a,unit:C.unit,
        wrong:[`${x.B} + ${s.a}`,`${x.B} − ${s.k}`],hint:'Hỏi “nhiều hơn bao nhiêu” → lấy số lớn trừ số bé.'}],alt:C.alt}}};
FAM.giam={seed(){const C=cmpCtx(),k=rnd(2,4);return{C,k,a:k*rnd(Math.max(5,C.gLo>>1),C.gHi)}},
  base({C,a,k},two){const T=cmpTxt(C),B=a/k;
    return{C,T,B,s:[T.has(C.A,a),`${C.B} ${C.verb} số ${C.what} bằng số ${C.what} của ${C.aL} [[giảm đi ${k} lần]].`],
      tt:[[`${C.A}:`,a,C.unit],[`${C.B} bằng ${C.aL} giảm đi:`,k,'lần']],
      dia:segDia([{n:C.sA,segs:rep(k,()=>({w:1})),end:T.dl(a)},{n:C.sB,segs:[{w:1}],end:two?'':'?'}],two?`? ${C.unit}`:''),
      p1:{lead:T.lB,bad:[T.lA,T.lT],e:`${a} : ${k}`,ans:B,unit:C.unit,hint:`Đề nói “giảm đi ${k} lần” → làm phép chia cho ${k}.`}}},
  one(s){return FAM.hon.one.call(this,s)},
  two(s){const x=this.base(s,true),p2=partTot(x.C,x.T,s.a,x.B,s.k);p2.wrong=[`${s.a} + ${s.k}`,`${s.a} − ${x.B}`];
    return{s:[...x.s,x.T.askT],tt:[...x.tt,[`Cả hai ${x.C.group}:`,'?',x.C.unit]],dia:x.dia,why:x.T.whyT,parts:[x.p1,p2],alt:x.C.alt}}};
// cửa hàng bán 1/n số gạo (hoặc giảm đi n lần) → còn lại
FAM.gao={seed:()=>({n:rnd(2,5),q:rnd(15,90),frac:Math.random()<.6}),
  base({n,q,frac:f}){const a=n*q;
    return{a,s:[`Một cửa hàng có ${a} kg gạo.`,f?`Buổi sáng cửa hàng bán được [[${frac(n)} số gạo]] đó.`:`Số gạo bán được buổi sáng bằng số gạo của cửa hàng [[giảm đi ${n} lần]].`],
      tt:[['Có:',a,'kg'],f?['Buổi sáng bán:',`${frac(n)} số gạo`]:['Buổi sáng bán: số gạo giảm đi',n,'lần']],
      p1:{lead:'Buổi sáng cửa hàng bán được số ki-lô-gam gạo là:',bad:['Cửa hàng còn lại số ki-lô-gam gạo là:','Cửa hàng có tất cả số ki-lô-gam gạo là:'],
        e:`${a} : ${n}`,ans:q,unit:'kg',hint:f?`Tìm ${frac(n)} của ${a} → lấy ${a} chia cho ${n}.`:`“Giảm đi ${n} lần” → làm phép chia cho ${n}.`}}},
  one(s){const x=this.base(s);return{s:[...x.s,'Hỏi buổi sáng cửa hàng bán được bao nhiêu ki-lô-gam gạo?'],tt:[...x.tt,['Buổi sáng bán:','?','kg']],parts:[x.p1],alt:'l'}},
  two(s){const x=this.base(s);return{s:[...x.s,'Hỏi cửa hàng [[còn lại]] bao nhiêu ki-lô-gam gạo?'],tt:[...x.tt,['Còn lại:','?','kg']],
    why:'Muốn biết còn lại bao nhiêu, phải tìm số gạo đã bán trước (đề chưa cho).',
    parts:[x.p1,{lead:'Cửa hàng còn lại số ki-lô-gam gạo là:',bad:['Buổi sáng cửa hàng bán được số ki-lô-gam gạo là:','Cửa hàng có tất cả số ki-lô-gam gạo là:'],
      e:`${x.a} − ${s.q}`,ans:x.a-s.q,unit:'kg',wrong:[`${x.a} − ${s.n}`,`${x.a} + ${s.q}`],hint:`Còn lại → lấy số gạo lúc đầu (${x.a} kg) trừ số gạo đã bán (${s.q} kg).`}],alt:'l'}}};
// mua k hộp bánh, mỗi hộp m cái → (chia đều cho s anh em)
FAM.banh={seed(){const s=pick([2,3,4]);return{s,m:s*rnd(2,5),k:rnd(3,6)}},
  p1(k,m){return{lead:'Mẹ mua tất cả số cái bánh là:',bad:['Mỗi hộp có số cái bánh là:','Mỗi người được số cái bánh là:'],e:`${m} × ${k}`,ans:m*k,unit:'cái bánh',
    hint:`Mỗi hộp ${m} cái, có ${k} hộp → ${m} được lấy ${k} lần → phép nhân.`}},
  one({k,m}){return{s:[`Mẹ mua ${k} hộp bánh, [[mỗi hộp]] có ${m} cái bánh.`,'Hỏi mẹ mua [[tất cả]] bao nhiêu cái bánh?'],
    tt:[['Mỗi hộp:',m,'cái bánh'],['Số hộp:',k,'hộp'],['Tất cả:','?','cái bánh']],parts:[this.p1(k,m)],alt:'hộp'}},
  two({k,m,s}){const t=k*m;return{s:[`Mẹ mua ${k} hộp bánh, [[mỗi hộp]] có ${m} cái bánh.`,`Mẹ [[chia đều]] số bánh đó cho ${s} anh em.`,'Hỏi mỗi người được bao nhiêu cái bánh?'],
    tt:[['Mỗi hộp:',m,'cái bánh'],['Số hộp:',k,'hộp'],['Chia đều cho:',s,'người'],['Mỗi người:','?','cái bánh']],
    why:'Muốn biết mỗi người được mấy cái, phải tìm mẹ mua tất cả bao nhiêu cái bánh trước (đề chưa cho).',
    parts:[this.p1(k,m),{lead:'Mỗi người được số cái bánh là:',bad:['Mẹ mua tất cả số cái bánh là:','Mỗi hộp có số cái bánh là:'],e:`${t} : ${s}`,ans:t/s,unit:'cái bánh',
      wrong:[`${m} : ${s}`,`${t} × ${s}`],hint:`“Chia đều” cho ${s} anh em → lấy số bánh vừa tìm được (${t}) chia cho ${s}.`}],alt:'người'}}};
// k thùng sữa, mỗi thùng m hộp, bán s hộp → còn lại
FAM.sua={seed(){const k=rnd(4,8),m=rnd(12,24);return{k,m,s:rnd(15,k*m-20)}},
  p1(k,m){return{lead:'Cửa hàng có tất cả số hộp sữa là:',bad:['Cửa hàng còn lại số hộp sữa là:','Mỗi thùng có số hộp sữa là:'],e:`${m} × ${k}`,ans:m*k,unit:'hộp sữa',
    hint:`${k} thùng, mỗi thùng ${m} hộp → phép nhân.`}},
  one({k,m}){return{s:[`Một cửa hàng có ${k} thùng sữa, [[mỗi thùng]] có ${m} hộp.`,'Hỏi cửa hàng có [[tất cả]] bao nhiêu hộp sữa?'],
    tt:[['Mỗi thùng:',m,'hộp'],['Số thùng:',k,'thùng'],['Tất cả:','?','hộp sữa']],parts:[this.p1(k,m)],alt:'thùng'}},
  two({k,m,s}){const t=k*m;return{s:[`Một cửa hàng có ${k} thùng sữa, [[mỗi thùng]] có ${m} hộp.`,`Cửa hàng đã bán ${s} hộp sữa.`,'Hỏi cửa hàng [[còn lại]] bao nhiêu hộp sữa?'],
    tt:[['Mỗi thùng:',m,'hộp'],['Số thùng:',k,'thùng'],['Đã bán:',s,'hộp'],['Còn lại:','?','hộp sữa']],
    why:'Muốn biết còn lại bao nhiêu, phải tìm cửa hàng có tất cả bao nhiêu hộp sữa trước (đề chưa cho).',
    parts:[this.p1(k,m),{lead:'Cửa hàng còn lại số hộp sữa là:',bad:['Cửa hàng có tất cả số hộp sữa là:','Cửa hàng đã bán số hộp sữa là:'],e:`${t} − ${s}`,ans:t-s,unit:'hộp sữa',
      wrong:[`${t} + ${s}`,`${t} : ${k}`],hint:`Còn lại → lấy tất cả (${t} hộp) trừ số đã bán (${s} hộp).`}],alt:'thùng'}}};
// có a cái kẹo, được cho thêm b cái → (chia đều cho k bạn)
FAM.keo={seed(){const k=rnd(2,5),t=k*rnd(6,15),a=rnd(4,t-4);return{X:pick(GT_NAMES),k,a,b:t-a}},
  p1(X,a,b){return{lead:`${X} có tất cả số cái kẹo là:`,bad:['Mỗi bạn được số cái kẹo là:','Mẹ cho thêm số cái kẹo là:'],e:`${a} + ${b}`,ans:a+b,unit:'cái kẹo',hint:'“Cho thêm” → làm phép cộng.'}},
  one({X,a,b}){return{s:[`${X} có ${a} cái kẹo.`,`Mẹ [[cho thêm]] ${X} ${b} cái kẹo.`,`Hỏi ${X} có [[tất cả]] bao nhiêu cái kẹo?`],
    tt:[['Có:',a,'cái kẹo'],['Cho thêm:',b,'cái kẹo'],['Tất cả:','?','cái kẹo']],parts:[this.p1(X,a,b)],alt:'bạn'}},
  two({X,a,b,k}){const t=a+b;return{s:[`${X} có ${a} cái kẹo.`,`Mẹ [[cho thêm]] ${X} ${b} cái kẹo.`,`${X} [[chia đều]] số kẹo đó cho ${k} bạn.`,'Hỏi mỗi bạn được bao nhiêu cái kẹo?'],
    tt:[['Có:',a,'cái kẹo'],['Cho thêm:',b,'cái kẹo'],['Chia đều cho:',k,'bạn'],['Mỗi bạn:','?','cái kẹo']],
    why:`Muốn biết mỗi bạn được mấy cái, phải tìm ${X} có tất cả bao nhiêu cái kẹo trước (đề chưa cho).`,
    parts:[this.p1(X,a,b),{lead:'Mỗi bạn được số cái kẹo là:',bad:[`${X} có tất cả số cái kẹo là:`,'Mẹ cho thêm số cái kẹo là:'],e:`${t} : ${k}`,ans:t/k,unit:'cái kẹo',
      wrong:[`${t} × ${k}`,`${t} − ${k}`],hint:`“Chia đều” cho ${k} bạn → lấy số kẹo vừa tìm được (${t}) chia cho ${k}.`}],alt:'bạn'}}};
const mkOne=f=>()=>FAM[f].one(FAM[f].seed());
const mkTwo=f=>()=>FAM[f].two(FAM[f].seed());

/* ---------- các dạng chỉ có một phép tính ---------- */
const G1={};
G1.hon=mkOne('hon');G1.kem=mkOne('kem');G1.gap=mkOne('gap');G1.giam=mkOne('giam');
// hỏi "nhiều hơn / ít hơn bao nhiêu" → phép trừ (bẫy: thấy chữ "nhiều hơn" mà vẫn phải trừ)
G1.diff=(less=Math.random()<.4)=>{const C=cmpCtx(),T=cmpTxt(C),a=rnd(C.lo,C.hi),d=rnd(C.dLo,Math.min(C.dHi,a-10)),c=a-d,wc=clampW(6*c/a,2,5);
  const q=less?`Hỏi ${C.bL} ${C.verb} [[ít hơn]] ${C.aL} ${C.ask}?`:`Hỏi ${C.aL} ${C.verb} [[nhiều hơn]] ${C.bL} ${C.ask}?`;
  return{s:[T.has(C.A,a),T.has(C.B,c),q],tt:[[`${C.A}:`,a,C.unit],[`${C.B}:`,c,C.unit],[less?`${C.B} ít hơn:`:`${C.A} nhiều hơn:`,'?',C.unit]],
    dia:segDia([{n:C.sA,segs:[{w:6,t:T.dl(a)}]},{n:C.sB,segs:[{w:wc,t:T.dl(c)},{w:6-wc,t:'?',ghost:true}]}]),
    parts:[{lead:less?`${C.B} ${C.verb} ít hơn ${C.aL} số ${C.what} là:`:`${C.A} ${C.verb} nhiều hơn ${C.bL} số ${C.what} là:`,bad:[T.lT,less?T.lB:T.lA],
      e:`${a} − ${c}`,ans:d,unit:C.unit,hint:`Hỏi “${less?'ít hơn':'nhiều hơn'} bao nhiêu” → lấy số lớn trừ số bé.`}],alt:C.alt}};
// nhân: mỗi … có …, hỏi k … như thế
G1.mul=()=>{const {c,u}=pick(WTHEMES),m=pick([rnd(4,9),rnd(12,25)]),k=rnd(2,m>9?5:9);
  return{s:[`[[Mỗi ${c}]] có ${m} ${u}.`,`Hỏi [[${k} ${c} như thế]] có bao nhiêu ${u}?`],tt:[[`Mỗi ${c}:`,m,u],[`Số ${c}:`,k,c],['Tất cả:','?',u]],
    parts:[{lead:`${k} ${c} có số ${u} là:`,bad:[`Mỗi ${c} có số ${u} là:`,`Số ${c} là:`],e:`${m} × ${k}`,ans:m*k,unit:u,hint:`Mỗi ${c} ${m} ${u}, có ${k} ${c} → ${m} được lấy ${k} lần → phép nhân.`}],alt:c}};
// chia đều
G1.share=()=>{const {c,u}=pick(WTHEMES),k=rnd(2,5),m=pick([rnd(3,9),rnd(11,25)]),t=k*m;
  return{s:[`Có ${t} ${u} [[chia đều]] vào ${k} ${c}.`,`Hỏi mỗi ${c} có bao nhiêu ${u}?`],tt:[['Có:',t,u],['Chia đều vào:',k,c],[`Mỗi ${c}:`,'?',u]],
    parts:[{lead:`Mỗi ${c} có số ${u} là:`,bad:[`Có tất cả số ${u} là:`,`Số ${c} là:`],e:`${t} : ${k}`,ans:m,unit:u,hint:`“Chia đều” vào ${k} ${c} → phép chia cho ${k}.`}],alt:c}};
// chia nhóm: mỗi … m, hỏi được bao nhiêu …
G1.group=()=>{const {c,u}=pick(WTHEMES),m=rnd(3,9),k=pick([rnd(3,9),rnd(11,20)]),t=k*m;
  return{s:[`Có ${t} ${u}, xếp vào các ${c}, [[mỗi ${c} ${m} ${u}]].`,`Hỏi xếp được bao nhiêu ${c}?`],tt:[['Có:',t,u],[`Mỗi ${c}:`,m,u],[`Số ${c}:`,'?',c]],
    parts:[{lead:`Xếp được số ${c} là:`,bad:[`Mỗi ${c} có số ${u} là:`,`Có tất cả số ${u} là:`],e:`${t} : ${m}`,ans:k,unit:c,hint:`Mỗi ${c} ${m} ${u} → lấy ${t} chia cho ${m}.`}],alt:u}};
// một phần mấy của một số
G1.frac=()=>{const n=rnd(2,6),q=rnd(3,30),t=n*q,F=frac(n);return pick([
  ()=>({s:[`Mẹ có ${t} quả cam.`,`Mẹ biếu bà [[${F} số quả cam]] đó.`,'Hỏi mẹ biếu bà bao nhiêu quả cam?'],tt:[['Có:',t,'quả cam'],['Biếu bà:',`${F} số cam`],['Biếu bà:','?','quả cam']],
    lead:'Mẹ biếu bà số quả cam là:',bad:['Mẹ còn lại số quả cam là:','Mẹ có tất cả số quả cam là:'],u:'quả cam',alt:'kg'}),
  ()=>({s:[`Sợi dây dài ${t} m.`,`Bố cắt đi [[${F} sợi dây]].`,'Hỏi bố đã cắt đi bao nhiêu mét dây?'],tt:[['Sợi dây:',t,'m'],['Cắt đi:',`${F} sợi dây`],['Cắt đi:','?','m']],
    lead:'Bố đã cắt đi số mét dây là:',bad:['Sợi dây còn lại số mét là:','Sợi dây dài số mét là:'],u:'m',alt:'cm'}),
  ()=>({s:[`Lớp 3A có ${t} học sinh, trong đó [[${F} số học sinh]] tham gia câu lạc bộ cờ vua.`,'Hỏi lớp 3A có bao nhiêu học sinh tham gia câu lạc bộ cờ vua?'],
    tt:[['Cả lớp:',t,'học sinh'],['Cờ vua:',`${F} số học sinh`],['Cờ vua:','?','học sinh']],
    lead:'Số học sinh tham gia câu lạc bộ cờ vua là:',bad:['Số học sinh không tham gia câu lạc bộ cờ vua là:','Lớp 3A có số học sinh là:'],u:'học sinh',alt:'lớp'}),
].map(f=>()=>{const o=f();return{s:o.s,tt:o.tt,alt:o.alt,parts:[{lead:o.lead,bad:o.bad,e:`${t} : ${n}`,ans:q,unit:o.u,hint:`Tìm ${F} của ${t} → lấy ${t} chia cho ${n}.`}]}}))()};
// số lớn gấp mấy lần số bé
G1.times=()=>{const k=rnd(2,5);return pick([
  ()=>{const a=rnd(2,6);return{s:[`Con gà cân nặng ${a} kg, con ngỗng cân nặng ${a*k} kg.`,'Hỏi con ngỗng cân nặng [[gấp mấy lần]] con gà?'],
    tt:[['Con gà:',a,'kg'],['Con ngỗng:',a*k,'kg'],['Con ngỗng gấp con gà:','?','lần']],a,b:a*k,alt:'kg',
    lead:'Con ngỗng cân nặng gấp con gà số lần là:',bad:['Con ngỗng nặng hơn con gà số ki-lô-gam là:','Cả hai con cân nặng số ki-lô-gam là:']}},
  ()=>{const a=rnd(2,9);return{s:[`Đoạn thẳng AB dài ${a} cm, đoạn thẳng CD dài ${a*k} cm.`,'Hỏi đoạn thẳng CD dài [[gấp mấy lần]] đoạn thẳng AB?'],
    tt:[['AB:',a,'cm'],['CD:',a*k,'cm'],['CD gấp AB:','?','lần']],a,b:a*k,alt:'cm',
    lead:'Đoạn thẳng CD dài gấp đoạn thẳng AB số lần là:',bad:['Đoạn thẳng CD dài hơn đoạn thẳng AB số xăng-ti-mét là:','Cả hai đoạn thẳng dài số xăng-ti-mét là:']}},
  ()=>{const [A,B]=shuffle(GT_NAMES),a=rnd(3,12);return{s:[`${A} có ${a} quyển vở, ${B} có ${a*k} quyển vở.`,`Hỏi số vở của ${B} [[gấp mấy lần]] số vở của ${A}?`],
    tt:[[`${A}:`,a,'quyển vở'],[`${B}:`,a*k,'quyển vở'],[`${B} gấp ${A}:`,'?','lần']],a,b:a*k,alt:'quyển vở',
    lead:`Số vở của ${B} gấp số vở của ${A} số lần là:`,bad:[`${B} có nhiều hơn ${A} số quyển vở là:`,'Cả hai bạn có số quyển vở là:']}},
].map(f=>()=>{const o=f();return{s:o.s,tt:o.tt,alt:o.alt,parts:[{lead:o.lead,bad:o.bad,e:`${o.b} : ${o.a}`,ans:k,unit:'lần',hint:'Hỏi “gấp mấy lần” → lấy số lớn chia cho số bé.'}]}}))()};
// chia có dư: cần ít nhất bao nhiêu … (thêm 1)
G1.least=()=>{const T=pick([{who:'bạn',trip:'đi tham quan',veh:'xe'},{who:'người',trip:'qua sông',veh:'thuyền'},{who:'khách',trip:'đi du lịch',veh:'xe ô tô'}]),
  m=rnd(4,9),q=rnd(3,9),r=rnd(1,m-1),n=m*q+r,{who,veh}=T;
  return{s:[`Có ${n} ${who} ${T.trip}, [[mỗi ${veh} chở được ${m} ${who}]].`,`Hỏi cần [[ít nhất]] bao nhiêu ${veh} để chở hết số ${who} đó?`],
    tt:[['Có:',n,who],[`Mỗi ${veh}:`,m,who],['Cần ít nhất:','?',veh]],
    why:`Chia xong còn dư ${who}, phải làm thêm một phép tính: thêm 1 ${veh} nữa cho số ${who} còn dư.`,
    parts:[{fixedLead:'Ta có:',e:`${n} : ${m}`,eq:`${n} : ${m} = ? (dư ?)`,ans:[q,r],hint:`Chia ${n} ${who} vào các ${veh}, mỗi ${veh} ${m} ${who} → phép chia.`,
        numHint:`Đặt tính rồi tính ${n} : ${m}. Số dư phải bé hơn ${m}.`},
      {lead:`Cần ít nhất số ${veh} là:`,bad:[`Còn thừa số ${who} là:`,`Có tất cả số ${who} là:`],e:`${q} + 1`,ans:q+1,unit:veh,wrong:[`${q} − 1`,`${q} + ${m}`],
        hint:`${q} ${veh} chở được ${q*m} ${who}, còn ${r} ${who} nữa nên cần thêm 1 ${veh}.`}],
    concl:`<i>(${q} ${veh} chở được ${q*m} ${who}, còn ${r} ${who} cần thêm 1 ${veh} nữa.)</i>`,alt:who}};
// chia có dư: được nhiều nhất bao nhiêu …, còn thừa mấy …
G1.most=()=>{const T=pick([
  {s:(n,m)=>[`Có ${n} m vải, [[mỗi bộ quần áo may hết ${m} m]] vải.`,'Hỏi có thể may được [[nhiều nhất]] bao nhiêu bộ quần áo và còn thừa mấy mét vải?'],tt:(n,m)=>[['Có:',n,'m vải'],['Mỗi bộ:',m,'m vải'],['May được:','?','bộ, thừa ? m vải']],
   ans:(q,r)=>`${q} bộ quần áo, thừa ${r} m vải`,cc:(q,r)=>`Vậy may được nhiều nhất ${q} bộ quần áo và còn thừa ${r} m vải.`,w:(q,r)=>[`${q+1} bộ quần áo`,`${r} bộ quần áo, thừa ${q} m vải`],mR:[2,4],qR:[4,9]},
  {s:(n,m)=>[`Có ${n} quả cam, xếp vào các túi, [[mỗi túi ${m} quả]].`,'Hỏi xếp được [[nhiều nhất]] bao nhiêu túi cam và còn thừa mấy quả cam?'],tt:(n,m)=>[['Có:',n,'quả cam'],['Mỗi túi:',m,'quả'],['Xếp được:','?','túi, thừa ? quả']],
   ans:(q,r)=>`${q} túi, thừa ${r} quả cam`,cc:(q,r)=>`Vậy xếp được nhiều nhất ${q} túi cam và còn thừa ${r} quả cam.`,w:(q,r)=>[`${q+1} túi`,`${r} túi, thừa ${q} quả cam`],mR:[4,9],qR:[3,9]},
  {s:(n,m)=>[`Có ${n} bông hoa, cắm vào các lọ, [[mỗi lọ ${m} bông]].`,'Hỏi cắm được [[nhiều nhất]] bao nhiêu lọ hoa và còn thừa mấy bông hoa?'],tt:(n,m)=>[['Có:',n,'bông hoa'],['Mỗi lọ:',m,'bông'],['Cắm được:','?','lọ, thừa ? bông']],
   ans:(q,r)=>`${q} lọ hoa, thừa ${r} bông hoa`,cc:(q,r)=>`Vậy cắm được nhiều nhất ${q} lọ hoa và còn thừa ${r} bông hoa.`,w:(q,r)=>[`${q+1} lọ hoa`,`${r} lọ hoa, thừa ${q} bông hoa`],mR:[3,7],qR:[3,9]},
]);const m=rnd(...T.mR),q=rnd(...T.qR),r=rnd(1,m-1),n=m*q+r;
  return{s:T.s(n,m),tt:T.tt(n,m),why:'Chỉ cần một phép chia có dư: thương là số nhóm, số dư là phần còn thừa.',
    parts:[{fixedLead:'Ta có:',e:`${n} : ${m}`,eq:`${n} : ${m} = ? (dư ?)`,ans:[q,r],hint:`Chia thành các phần, mỗi phần ${m} → phép chia cho ${m}.`,numHint:`Đặt tính rồi tính ${n} : ${m}. Số dư phải bé hơn ${m}.`}],
    concl:T.cc(q,r),dap:T.ans(q,r),dapWrong:T.w(q,r)}};
// bài toán có đơn vị đo
const convPart=(l,v,u)=>({conv:true,fixedLead:'Đổi:',fixedE:true,e:`${l}`,eq:`${l} = ? ${u}`,ans:[v],numHint:{'1 kg':'1 kg = 1000 g.','1 m':'1 m = 100 cm.','1 l':'1 l = 1000 ml.'}[l]||'1 cm = 10 mm.'});
const GU={};
GU.sugar=()=>{const a=rnd(2,8)*100+pick([0,50]);return{s:['Mẹ mua 1 kg đường.',`Mẹ đã dùng ${a} g đường để làm bánh.`,'Hỏi mẹ [[còn lại]] bao nhiêu gam đường?'],
  tt:[['Có:',1,'kg đường'],['Đã dùng:',a,'g'],['Còn lại:','?','g']],
  parts:[convPart('1 kg',1000,'g'),{lead:'Mẹ còn lại số gam đường là:',bad:['Mẹ đã dùng số gam đường là:','Mẹ mua số gam đường là:'],e:`1000 − ${a}`,ans:1000-a,unit:'g',
    wrong:[`1000 + ${a}`,`${a} − 1`],hint:'Đã dùng bớt đi, hỏi còn lại → phép trừ. Nhớ đổi 1 kg = 1000 g trước.'}],alt:'kg'}};
GU.ribbon=()=>{const c=rnd(15,85),X=pick(GT_NAMES);return{s:['Một băng giấy dài 1 m.',`${X} cắt đi ${c} cm.`,'Hỏi băng giấy [[còn lại]] dài bao nhiêu xăng-ti-mét?'],
  tt:[['Băng giấy:',1,'m'],['Cắt đi:',c,'cm'],['Còn lại:','?','cm']],
  parts:[convPart('1 m',100,'cm'),{lead:'Băng giấy còn lại dài số xăng-ti-mét là:',bad:[`${X} đã cắt đi số xăng-ti-mét là:`,'Băng giấy dài số xăng-ti-mét là:'],e:`100 − ${c}`,ans:100-c,unit:'cm',
    wrong:[`100 + ${c}`,`${c} − 1`],hint:'Cắt đi, hỏi còn lại → phép trừ. Nhớ đổi 1 m = 100 cm trước.'}],alt:'m'}};
GU.water=()=>{const m=pick([100,150,200,250]),k=rnd(2,m>=250?3:4);return{s:['Một bình có 1 l nước.',`Mẹ rót ra ${k} cốc, [[mỗi cốc]] ${m} ml.`,'Hỏi trong bình [[còn lại]] bao nhiêu mi-li-lít nước?'],
  tt:[['Có:',1,'l nước'],['Mỗi cốc:',m,'ml'],['Số cốc:',k,'cốc'],['Còn lại:','?','ml']],
  why:'Muốn biết còn lại bao nhiêu, phải tìm số nước đã rót ra trước (đề chưa cho). Bước đổi đơn vị không tính là phép tính.',
  parts:[convPart('1 l',1000,'ml'),{lead:'Mẹ đã rót ra số mi-li-lít nước là:',bad:['Trong bình còn lại số mi-li-lít nước là:','Mỗi cốc có số mi-li-lít nước là:'],e:`${m} × ${k}`,ans:m*k,unit:'ml',
      hint:`${k} cốc, mỗi cốc ${m} ml → phép nhân.`},
    {lead:'Trong bình còn lại số mi-li-lít nước là:',bad:['Mẹ đã rót ra số mi-li-lít nước là:','Trong bình có số mi-li-lít nước là:'],e:`1000 − ${m*k}`,ans:1000-m*k,unit:'ml',
      wrong:[`1000 − ${m}`,`1000 + ${m*k}`],hint:`Còn lại → lấy 1000 ml trừ số nước đã rót ra (${m*k} ml).`}],alt:'l'}};
GU.cookie=()=>{const k=rnd(2,4),mm=5*rnd(21,Math.floor(990/k/5));return{s:[`[[Mỗi gói]] bánh cân nặng ${mm} g.`,`Hỏi [[${k} gói]] bánh như thế cân nặng bao nhiêu gam?`],
  tt:[['Mỗi gói:',mm,'g'],['Số gói:',k,'gói'],['Tất cả:','?','g']],
  parts:[{lead:`${k} gói bánh cân nặng số gam là:`,bad:['Mỗi gói bánh cân nặng số gam là:','Số gói bánh là:'],e:`${mm} × ${k}`,ans:mm*k,unit:'g',hint:`Mỗi gói ${mm} g, có ${k} gói → phép nhân.`}],alt:'gói'}};
GU.temp=()=>{const t=rnd(15,25),d=rnd(3,9),up=Math.random()<.5,v=up?t+d:t-d;
  return{s:[`Buổi sáng, nhiệt độ ngoài trời là ${t} °C.`,up?`Buổi trưa, nhiệt độ [[cao hơn]] buổi sáng ${d} °C.`:`Buổi tối, nhiệt độ [[thấp hơn]] buổi sáng ${d} °C.`,`Hỏi nhiệt độ buổi ${up?'trưa':'tối'} là bao nhiêu độ C?`],
    tt:[['Buổi sáng:',t,'°C'],[up?'Trưa cao hơn:':'Tối thấp hơn:',d,'°C'],[up?'Buổi trưa:':'Buổi tối:','?','°C']],
    parts:[{lead:`Nhiệt độ buổi ${up?'trưa':'tối'} là:`,bad:['Nhiệt độ buổi sáng là:',`Nhiệt độ ${up?'tăng thêm':'giảm đi'} là:`],e:up?`${t} + ${d}`:`${t} − ${d}`,ans:v,unit:'°C',
      hint:up?'“Cao hơn” → phép cộng.':'“Thấp hơn” → phép trừ.'}],dapWrong:[`${t} °C`,`${d} °C`]}};
GU.pen=()=>{const c=rnd(10,16),d=rnd(5,25);return{s:[`Chiếc bút chì dài ${c} cm.`,`Chiếc bút mực dài [[hơn]] bút chì ${d} mm.`,'Hỏi chiếc bút mực dài bao nhiêu mi-li-mét?'],
  tt:[['Bút chì:',c,'cm'],['Bút mực dài hơn:',d,'mm'],['Bút mực:','?','mm']],
  parts:[{...convPart(`${c} cm`,c*10,'mm'),numHint:`1 cm = 10 mm, nên ${c} cm = ${c} × 10 mm.`},
    {lead:'Chiếc bút mực dài số mi-li-mét là:',bad:['Chiếc bút chì dài số mi-li-mét là:','Cả hai chiếc bút dài số mi-li-mét là:'],e:`${c*10} + ${d}`,ans:c*10+d,unit:'mm',
      wrong:[`${c} + ${d}`,`${c*10} − ${d}`],hint:`“Dài hơn” → phép cộng. Phải đổi ${c} cm ra mi-li-mét trước.`}],alt:'cm'}};

/* ---------- bộ chọn bài ---------- */
const ONE_ALL=[G1.hon,G1.kem,G1.diff,G1.gap,G1.giam,G1.mul,G1.share,G1.group,G1.frac,G1.times];
const TWO_A=['hon','kem','gap','gapH','giam'],TWO_B=['gao','banh','sua','keo'];
const take=(gens,n)=>{const out=[];let g=shuffle(gens);while(out.length<n){if(!g.length)g=shuffle(gens);out.push(g.pop()())}return out};
// ba bài: hai bài hai phép tính + một bài "trông giống" nhưng chỉ một phép tính
const mixTwo=fams=>()=>{const f=shuffle(fams);return shuffle([FAM[f[0]].two(FAM[f[0]].seed()),FAM[f[1]].two(FAM[f[1]].seed()),FAM[f[2]].one(FAM[f[2]].seed())])};
// cặp bài sinh đôi: cùng đề, khác câu hỏi
const twins=()=>shuffle([...TWO_A,...TWO_B]).slice(0,2).flatMap(f=>{const s=FAM[f].seed(),P=[FAM[f].one(s),FAM[f].two(s)];return Math.random()<.5?P:P.reverse()});
const anyTwo=()=>pick([...TWO_A,...TWO_B].map(mkTwo))();

/* ---------- màn chơi giải toán ---------- */
function tapSentence(ctx,host,qi){return new Promise(res=>{
  const ss=$$('.sent',host);let done=false;
  ss.forEach((s,i)=>{s.onclick=()=>{
    if(!ctx.alive||done)return;
    if(i===qi){done=true;s.classList.add('q-on');ctx.good('Đúng, đây là câu hỏi!');setTimeout(res,650)}
    else{shakeEl(s);s.classList.add('no');setTimeout(()=>s.classList.remove('no'),900);ctx.bad();ctx.say('Gợi ý: câu hỏi thường bắt đầu bằng chữ “Hỏi” và kết thúc bằng dấu chấm hỏi (?).')}
  }});
})}
const gtStepN=['','①','②','③','④','⑤'];
function gtLv({name,icon,kind='gt',make,lead=true,op=true,num=true,dap=true,op4=false,exam=false,intro}){return lv(name,kind,icon,async ctx=>{
  const probs=make(),st=ctx.stage;
  st.innerHTML=`<div class="card prob gtp" id="pb"></div><div id="np" hidden></div>`;
  const pb=$('#pb',st),npHost=$('#np',st),np=numpad(ctx,npHost);
  const nums=p=>p.tt.filter(r=>typeof r[1]==='number').length;
  const stepsOf=p=>2+nums(p)+p.parts.reduce((a,q)=>a+(lead&&!q.fixedLead?1:0)+(op&&!q.fixedE?1:0)+(num?[].concat(q.ans).length:0),0)+(dap?1:0);
  const total=probs.reduce((a,p)=>a+stepsOf(p),0);let done=0,score=0;
  // mỗi bước: đúng ngay = trọn điểm bước, sai 1 lần = nửa, sai nhiều hơn = 0
  let got=0,cnt=0;
  const step=async fn=>{const m0=ctx.mistakes;await fn();if(!ctx.alive)return;const m=ctx.mistakes-m0;got+=m===0?1:m===1?.5:0;cnt++;done++;ctx.progress(done/total)};
  if(intro){ctx.say(intro);await ctx.sleep(2500);if(!ctx.alive)return}
  for(let i=0;i<probs.length;i++){
    const p=probs[i],last=i===probs.length-1,P=p.parts,nOps=P.filter(q=>!q.conv).length,hasConv=P.some(q=>q.conv);
    const qi=Math.max(0,p.s.findIndex(s=>s.startsWith('Hỏi')));
    got=0;cnt=0;
    pb.innerHTML=`<div class="prob-no">Bài toán ${i+1} / ${probs.length}${exam&&p.pts?` <span class="pts">(${String(p.pts).replace('.',',')} điểm)</span>`:''}</div>
      <p class="prob-t gt-t">${p.s.map((s,j)=>`<span class="sent">${kwh(s)}</span>`).join(' ')}</p>
      <div class="gt-tt" id="tt" hidden><div class="sol-t">Tóm tắt</div>${p.tt.map(([l,v,u])=>`<div class="tt-l"><span class="tt-k">${l}</span> ${v==='?'?'<b class="tt-q">?</b>':typeof v==='number'?'<b class="box">?</b>':v} ${u||''}</div>`).join('')}${p.dia?`<div class="gt-dia-w">${p.dia}</div>`:''}<div class="why" hidden></div></div>
      <div id="ask"><div class="step-l" id="lab"></div><div class="choices" id="ch"></div></div>
      <div id="sol" hidden><div class="sol-box" id="sb"><div class="sol-t">Bài giải</div></div></div>`;
    $('#playScroll').scrollTop=0;npHost.hidden=true;
    const lab=$('#lab',pb),ch=$('#ch',pb),tt=$('#tt',pb),sol=$('#sol',pb),sb=$('#sb',pb),ask=$('#ask',pb);
    const setLab=(n,t)=>{ask.hidden=false;lab.innerHTML=`<span class="stepn">${gtStepN[n]}</span> ${t}`};
    const hl=()=>$$('.kw',pb).forEach(k=>k.classList.add('on'));
    ctx.say(kwPlain(p.s.join(' ')));
    // ① Đọc đề
    setLab(1,'Đọc đề: con chạm vào <b>câu hỏi</b> của bài toán.');ch.innerHTML='';
    await step(()=>tapSentence(ctx,pb,qi));if(!ctx.alive)return;
    tt.hidden=false;setLab(1,'Con điền các số đề bài cho vào <b>Tóm tắt</b>.');
    const tv=p.tt.filter(r=>typeof r[1]==='number').map(r=>r[1]),tb=$$('.box',tt);
    npHost.hidden=false;
    for(let j=0;j<tv.length;j++){
      tb.forEach((b,k)=>b.classList.toggle('cur',k===j));np.setTarget(tb[j]);
      await step(()=>askNum(ctx,np,tv[j],{hint:'Con tìm số này trong đề bài nhé.',hintAfter:1}));if(!ctx.alive)return;
    }
    tb.forEach(b=>b.classList.remove('cur'));npHost.hidden=true;
    setLab(1,`Bài toán này cần <b>mấy phép tính</b>?${hasConv?' <small>(không tính bước đổi đơn vị)</small>':''}`);
    const why=p.why||GT_ONE,ans1=nOps===1?'1 phép tính':'2 phép tính';
    ctx.say('Bài toán này cần mấy phép tính?');
    await step(()=>askChoice(ctx,ch,['1 phép tính','2 phép tính'],ans1,{hint:nOps===1?'Đề đã cho đủ số chưa? Có tính ngay ra điều bài hỏi được không?':why,cls:'small'}));if(!ctx.alive)return;
    const wy=$('.why',tt);wy.hidden=false;wy.innerHTML=`💡 <b>${ans1}.</b> ${why}`;ctx.say(`${ans1}. ${why}`);
    if(lead||op||num)await ctx.sleep(900);if(!ctx.alive)return;
    // ② – ④ từng phép tính
    sol.hidden=false;
    for(let j=0;j<P.length;j++){
      const q=P[j],multi=nOps>1&&!q.conv,k=P.slice(0,j+1).filter(x=>!x.conv).length;
      const pre=multi?`<span class="stepn alt">Phép tính ${k}</span> `:'';
      const row=h(`<div class="gt-row"><div class="gt-lead"></div><div class="sol-eq"></div></div>`);sb.appendChild(row);
      const ld=$('.gt-lead',row),eqEl=$('.sol-eq',row);
      if(q.fixedLead||!lead)ld.innerHTML=q.fixedLead||q.lead;
      else{
        setLab(2,`${pre}Con chọn <b>câu lời giải</b>:`);ctx.say(multi?`Phép tính ${k}: con chọn câu lời giải.`:'Con chọn câu lời giải.');
        ld.innerHTML='<span class="gt-blank">…</span>';row.scrollIntoView({behavior:reduced?'auto':'smooth',block:'nearest'});
        await step(()=>askChoice(ctx,ch,shuffle([q.lead,...q.bad]),q.lead,{cls:'wide',hint:multi&&k===1?`Phép tính 1 tìm điều chưa biết trước. ${p.why||''}`:'Câu lời giải phải nói đúng điều bài hỏi.'}));if(!ctx.alive)return;
        ld.innerHTML=q.lead;
      }
      const eqHtml=(q.eq||`${q.e} = ? (${q.unit})`).replace(/\?/g,'<b class="box">?</b>');
      if(!q.fixedE&&op){
        setLab(3,`${pre}Con chọn <b>phép tính</b> đúng:`);ctx.say('Con chọn phép tính đúng.');
        eqEl.innerHTML='<span class="gt-blank">…</span>';
        const wr=(op4?[...(q.wrong||[]),...gtWrong(q.e,3)].filter((w,x,a)=>w!==q.e&&a.indexOf(w)===x).slice(0,3):(q.wrong||gtWrong(q.e,2))).filter(w=>w!==q.e);
        await step(()=>askChoice(ctx,ch,shuffle([q.e,...wr]),q.e,{cls:'small',hint:()=>{hl();return q.hint||'Đọc lại đề nhé.'}}));if(!ctx.alive)return;
      }
      eqEl.innerHTML=eqHtml;
      const bx=$$('.box',eqEl),av=[].concat(q.ans);
      if(num){
        setLab(4,`${pre}Con tính rồi điền <b>kết quả</b>:`);ch.innerHTML='';npHost.hidden=false;
        ctx.say(q.conv?`${q.e} bằng bao nhiêu ${(u=>UNIT_WORD[u]||u)(q.eq.split(' ').pop())}?`:`${q.e} bằng bao nhiêu?`);
        row.scrollIntoView({behavior:reduced?'auto':'smooth',block:'nearest'});
        for(let m=0;m<av.length;m++){
          bx.forEach((b,x)=>b.classList.toggle('cur',x===m));np.setTarget(bx[m]);
          await step(()=>askNum(ctx,np,av[m],{hint:q.numHint||(()=>opNumHint(q.e))}));if(!ctx.alive)return;
        }
        bx.forEach(b=>b.classList.remove('cur'));npHost.hidden=true;
      }else bx.forEach((b,x)=>{b.textContent=av[x];b.classList.add('ok')});
    }
    if(p.concl)sb.appendChild(h(`<div class="gt-row">${p.concl}</div>`));
    // ⑤ Đáp số
    const fin=P[P.length-1],dapS=p.dap||`${fin.ans} ${fin.unit}`;
    if(dap){
      const w=[...(p.dapWrong||[])];
      if(!p.dapWrong){
        if(p.alt)w.push(`${fin.ans} ${p.alt}`);
        const P0=P.filter(q=>!q.conv);if(P0.length>1)w.push(`${P0[0].ans} ${P0[0].unit}`);
        const g=tv.find(v=>v!==fin.ans);if(g!=null)w.push(`${g} ${fin.unit}`);
        w.push(`${fin.ans+10} ${fin.unit}`);
      }
      setLab(5,'Con chọn <b>đáp số</b> đúng:');ctx.say('Con chọn đáp số đúng.');
      sb.scrollIntoView({behavior:reduced?'auto':'smooth',block:'nearest'});
      await step(()=>askChoice(ctx,ch,mc(dapS,w,3),dapS,{cls:dapS.length>14?'wide':'small',hint:'Đáp số trả lời đúng câu hỏi của bài và phải ghi đơn vị.'}));if(!ctx.alive)return;
    }
    ask.hidden=true;ch.innerHTML='';
    sb.appendChild(h(`<div class="sol-ans">Đáp số: ${dapS}.</div>`));
    if(exam&&p.pts)score+=p.pts*got/cnt;
    ctx.say(`Đáp số: ${dapS}. ${last?(exam?'Con làm xong đề rồi!':'Con giải hết rồi!'):'Sang bài tiếp nhé!'}`);
    await new Promise(res=>{const r=h(`<div class="next-row"><button class="btn go">${last?(exam?'Xem điểm ➜':'Hoàn thành ➜'):'Bài tiếp theo ➜'}</button></div>`);$('button',r).onclick=res;sol.appendChild(r);r.scrollIntoView({behavior:reduced?'auto':'smooth',block:'nearest'})});
    if(!ctx.alive)return;
  }
  if(exam){
    const sc=Math.round(score*2)/2,txt=String(sc).replace('.',',');
    ctx.say(`Con được ${txt} điểm! ${sc>=9?'Xuất sắc!':sc>=7?'Khá lắm! Xem lại các bước sai nhé.':'Mình ôn lại các màn rồi làm lại đề nhé!'}`);
    await ctx.sleep(1500);if(!ctx.alive)return;
    ctx.finish({stars:sc>=9?3:sc>=7?2:1,extra:`<p class="exam-score">Điểm bài luyện: <b>${txt}</b> / 10</p>`});
  }else{const r=ctx.mistakes/total;ctx.finish({stars:r<=.1?3:r<=.25?2:1})}
})}
const deGT=()=>{const a=pick(ONE_ALL)(),b=pick(TWO_A.map(mkTwo))(),c=pick([...TWO_B.map(mkTwo),GU.water,G1.least])();a.pts=2;b.pts=4;c.pts=4;return[a,b,c]};
const GT_EXAM_INTRO='Đề luyện giải toán: 3 bài, 10 điểm. Bước nào đúng ngay lần đầu thì được trọn điểm bước đó. Con đọc kĩ đề nhé!';

LESSONS.push(
{id:'giaitoan',tab:'Giải toán',title:'Giải toán có lời văn',icon:'🪜',note:note(`<p><b>Giải toán theo 5 bước:</b></p>
  <p>① <b>Đọc đề</b>: tìm câu hỏi, viết tóm tắt, rồi tự hỏi: <b>cần mấy phép tính?</b> Nếu điều cần dùng để tính <b>chưa có trong đề</b> thì phải tìm nó trước → bài có <b>2 phép tính</b>.</p>
  <p>② <b>Câu lời giải</b>: nói rõ mình đang tìm gì, ví dụ “Thùng thứ hai có số lít dầu là:”.</p>
  <p>③ <b>Phép tính</b>, ④ <b>kết quả</b> (ghi đơn vị trong ngoặc), ⑤ <b>Đáp số</b> có đơn vị.</p>
  <p>🔑 <b>Từ khoá:</b> nhiều hơn, thêm, tất cả → <b>+</b> · ít hơn, bớt, còn lại → <b>−</b> · gấp … lần, mỗi … có …, hỏi mấy … như thế → <b>×</b> · giảm đi … lần, chia đều, một phần mấy, gấp mấy lần → <b>:</b></p>
  <p>⚠️ <b>Bẫy:</b> hỏi “nhiều hơn <b>bao nhiêu</b>” thì phải <b>trừ</b> (số lớn − số bé). Chia có dư mà hỏi “cần ít nhất mấy xe” thì <b>thêm 1</b>.</p>`),levels:[
  gtLv({name:'Bài toán hỏi gì?',icon:'🔍',lead:false,op:false,num:false,dap:false,make:()=>shuffle([...take(ONE_ALL,3),anyTwo(),anyTwo()])}),
  gtLv({name:'Từ khoá → phép tính',icon:'🔑',lead:false,dap:false,op4:true,make:()=>take(ONE_ALL,5)}),
  gtLv({name:'Câu lời giải đúng',icon:'✍️',op:false,num:false,make:()=>shuffle([...take(ONE_ALL,3),anyTwo()])}),
  gtLv({name:'Nhiều hơn, ít hơn',icon:'➕',make:()=>shuffle([G1.hon(),G1.kem(),G1.diff(false),G1.diff(true)])}),
  gtLv({name:'Gấp lên, giảm đi',icon:'✖️',make:()=>shuffle([G1.gap(),G1.giam(),G1.gap(),G1.giam()])}),
  gtLv({name:'Nhân, chia đều, chia nhóm',icon:'🍪',make:()=>shuffle([G1.mul(),G1.share(),G1.group(),pick([G1.mul,G1.share,G1.group])()])}),
  gtLv({name:'Một phần mấy, gấp mấy lần',icon:'🍰',make:()=>shuffle([G1.frac(),G1.times(),G1.frac(),G1.times()])}),
  gtLv({name:'Chia có dư trong thực tế',icon:'🚌',make:()=>shuffle([G1.least(),G1.most(),G1.least(),G1.most()])}),
  gtLv({name:'Bài toán có đơn vị đo',icon:'📏',make:()=>take(Object.values(GU),4)}),
  gtLv({name:'Một hay hai phép tính?',icon:'🧐',make:twins}),
  gtLv({name:'Hai phép tính (1)',icon:'🪜',make:mixTwo(TWO_A)}),
  gtLv({name:'Hai phép tính (2)',icon:'🧗',make:mixTwo(TWO_B)}),
  gtLv({name:'Đề luyện số 1',icon:'1️⃣',kind:'kt',exam:true,intro:GT_EXAM_INTRO,make:deGT}),
  gtLv({name:'Đề luyện số 2',icon:'2️⃣',kind:'kt',exam:true,intro:GT_EXAM_INTRO,make:deGT}),
  gtLv({name:'Đề luyện số 3',icon:'3️⃣',kind:'kt',exam:true,intro:GT_EXAM_INTRO,make:deGT}),
]},
);
