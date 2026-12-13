/* CISE visual explainer; interval positions are illustrative, not results. */
(() => {
  'use strict';
  const C={bg:'#101319',panel:'#191f28',line:'#36414f',text:'#f3f5f7',muted:'#a7b4c2',teal:'#70e0c4',amber:'#f1bd6b',coral:'#f08a95'};
  const cl=x=>Math.max(0,Math.min(1,x)), ease=x=>{x=cl(x);return x*x*(3-2*x);};
  const rect=(x,y,w,h,fill=C.panel,stroke=C.line,rx=16,ex='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" ${ex}/>`;
  const text=(x,y,s,size=22,col=C.text,ex='')=>`<text x="${x}" y="${y}" font-size="${size}" fill="${col}" ${ex}>${s}</text>`;
  const line=(x,y,a,b,col=C.line,w=2,ex='')=>`<line x1="${x}" y1="${y}" x2="${a}" y2="${b}" stroke="${col}" stroke-width="${w}" ${ex}/>`;
  const dot=(x,y,r=6,col=C.teal,ex='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" ${ex}/>`;
  const arrow=(x,y,a,b,col=C.muted)=>line(x,y,a,b,col,2,'marker-end="url(#ca)"');
  const crystal=(cx,cy,r=35,col=C.teal,p=0)=>{
    const pts=Array.from({length:6},(_,i)=>[cx+r*Math.cos(i*Math.PI/3+p*.18),cy+r*Math.sin(i*Math.PI/3+p*.18)]);
    let s='';for(let i=0;i<6;i++){let j=(i+1)%6;s+=line(...pts[i],...pts[j],col,2);s+=line(...pts[i],cx,cy,col,1);s+=dot(...pts[i],5,col);}return s+dot(cx,cy,7,col);
  };
  const interval=(x1,x2,y,col,progress=1)=>{const m=(x1+x2)/2,a=m-(m-x1)*progress,b=m+(x2-m)*progress;return line(a,y,b,y,col,7,'stroke-linecap="round"')+line(a,y-10,a,y+10,col,3)+line(b,y-10,b,y+10,col,3)+dot(m,y,6,C.bg)+dot(m,y,3,col);};
  const base=(title,b)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 560" role="img" aria-label="CISE animated method illustration" style="font-family:Inter,Arial,sans-serif"><defs><marker id="ca" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10" fill="${C.muted}"/></marker></defs><rect width="1000" height="560" rx="20" fill="${C.bg}"/>${text(40,50,title,29)}${b}${text(40,534,'SCHEMATIC · NOT EXPERIMENTAL DATA',18,C.muted)}</svg>`;
  const steps=[
    {title:'A high score can mislead',caption:'An imperfect proxy can give an infeasible candidate a high reward. Reusing that score can mislead both selection and future search.',duration:5000},
    {title:'Replace point rewards with intervals',caption:'Conditional conformal inference uses historical labeled data to turn the fixed proxy prediction into a candidate-specific reward interval.',duration:5500},
    {title:'Check every required property',caption:'Return a candidate only when every nonempty reward interval lies entirely inside its feasible region. Crossing a boundary means it is not returned.',duration:5500},
    {title:'Evolve the search hypothesis',caption:'Archive all evaluated candidates and intervals. Feedback from accepted and rejected candidates revises the hypothesis, generation strategy, and calibration groups.',duration:6000}
  ];
  function render(step,p){p=cl(p);let b='';
    if(step===0){
      b+=rect(42,101,280,340);b+=text(67,140,'Propose a candidate',24);
      b+=crystal(181,236,62,C.amber,p);b+=text(183,347,'Fixed LLM solver',22,C.muted,'text-anchor="middle"');
      b+=arrow(340,268,419,268);b+=dot(343+72*((p*1.6)%1),268,6,C.amber);
      b+=rect(444,101,508,340);b+=text(471,140,'Proxy reward',24);
      b+=rect(730,186,190,156,'#14322c','none',10);b+=text(826,177,'Feasible region',20,C.teal,'text-anchor="middle"');
      b+=line(475,276,919,276,C.muted,2);b+=line(730,191,730,334,C.teal,2,'stroke-dasharray="6 5"');
      const proxyX=794; b+=dot(proxyX,276,10,C.amber);b+=text(proxyX,241,'Proxy',22,C.amber,'text-anchor="middle"');
      const reveal=ease(p*2-.35), trueX=proxyX-(proxyX-584)*reveal;
      b+=dot(trueX,276,10,C.coral,`opacity="${reveal}"`);b+=line(trueX,293,proxyX,293,C.coral,2,`opacity="${reveal}" stroke-dasharray="5 4"`);
      b+=text(586,332,'True reward',22,C.coral,`text-anchor="middle" opacity="${reveal}"`);
      b+=text(694,391,'High score ≠ feasible candidate',22,C.text,'text-anchor="middle"');
      b+=text(500,488,'True rewards of new candidates are not used during search.',21,C.muted,'text-anchor="middle"');
    }else if(step===1){
      b+=rect(42,103,260,349);b+=text(68,142,'Historical data',24);
      for(let i=0;i<4;i++){let y=172+i*53; b+=rect(67,y,210,38,'#222a35',C.line,8);b+=text(85,y+26,'xᵢ',21,C.muted);b+=text(199,y+26,'r(xᵢ)',21,C.teal,'text-anchor="middle"');}
      b+=arrow(321,275,382,275);b+=dot(323+54*((p*1.7)%1),275,6,C.teal);
      b+=rect(406,103,548,349);b+=text(435,142,'Calibrated reward intervals',24);
      b+=rect(732,163,190,230,'#14322c','none',8);b+=text(827,188,'Feasible',20,C.teal,'text-anchor="middle"');
      b+=line(732,196,732,389,C.teal,2,'stroke-dasharray="6 5"');
      const specs=[[490,843,C.amber],[764,888,C.teal],[688,865,C.amber]];
      specs.forEach((d,i)=>{const y=229+i*64;b+=text(432,y+7,['A','B','C'][i],23);b+=line(479,y,921,y,C.line,2);b+=interval(d[0],d[1],y,d[2],ease(p*2.2-i*.15));});
      b+=text(685,428,'The interval expresses proxy uncertainty.',21,C.muted,'text-anchor="middle"');
      b+=text(500,493,'Same proxy prediction. More information for the decision.',23,C.text,'text-anchor="middle"');
    }else if(step===2){
      const xs=[44,365,686];const names=['Candidate A','Candidate B','Candidate C'];
      xs.forEach((x,i)=>{
        const a=ease(p*2-i*.13), accepted=i===1;
        const stroke=accepted?C.teal:C.amber;
        b+=rect(x,104,270,330,C.panel,stroke,16);
        b+=text(x+24,145,names[i],24);
        b+=crystal(x+225,142,18,stroke,p);
        b+=text(x+22,199,'Property 1',20,C.muted);
        b+=rect(x+142,213,105,54,'#14322c','none',5);b+=line(x+142,213,x+142,267,C.teal,2,'stroke-dasharray="4 4"');
        b+=line(x+24,241,x+246,241,C.line,2);
        const p1=i===0?[x+80,x+215]:[x+162,x+226];b+=interval(p1[0],p1[1],241,accepted?C.teal:C.amber,a);
        b+=text(x+22,300,'Property 2',20,C.muted);
        b+=rect(x+24,315,117,54,'#14322c','none',5);b+=line(x+141,315,x+141,369,C.teal,2,'stroke-dasharray="4 4"');
        b+=line(x+24,343,x+246,343,C.line,2);
        const p2=i===2?[x+99,x+198]:[x+45,x+117];b+=interval(p2[0],p2[1],343,accepted?C.teal:C.amber,a);
        b+=text(x+135,407,accepted?'✓ Accepted':'Not returned',22,accepted?C.teal:C.muted,`text-anchor="middle" opacity="${a}"`);
      });
      b+=text(500,479,'Accept only if every required interval is inside its feasible region.',23,C.text,'text-anchor="middle"');
      b+=text(500,509,'Both accepted and rejected candidates remain in the archive.',20,C.muted,'text-anchor="middle"');
    }else{
      const boxes=[{x:45,y:111,w:325,h:126,h1:'Hypothesis hₜ',h2:'Feature combinations',col:C.amber},{x:626,y:111,w:325,h:126,h1:'Generate candidates',h2:'LLM + fixed proxy',col:C.teal},{x:626,y:331,w:325,h:126,h1:'Interval feedback',h2:'Accepted + rejected',col:C.teal},{x:45,y:331,w:325,h:126,h1:'Refine hₜ₊₁',h2:'New calibration groups',col:C.amber}];
      boxes.forEach((q,i)=>{const active=Math.floor(p*4)%4===i; b+=rect(q.x,q.y,q.w,q.h,C.panel,active?q.col:C.line,16);b+=text(q.x+24,q.y+44,q.h1,25,q.col);b+=text(q.x+24,q.y+89,q.h2,22,C.muted);});
      b+=arrow(389,174,607,174);b+=arrow(788,256,788,312);b+=arrow(607,394,389,394);b+=arrow(207,312,207,256);
      const path=[[386,174,606,174],[788,250,788,313],[607,394,388,394],[207,313,207,253]];
      let q=p*4, n=Math.floor(q)%4, f=q-Math.floor(q), a=path[n];b+=dot(a[0]+(a[2]-a[0])*f,a[1]+(a[3]-a[1])*f,8,n<2?C.teal:C.amber);
      b+=rect(401,246,193,79,'#24302e',C.teal,14);b+=text(498,279,'Search archive',23,C.teal,'text-anchor="middle"');b+=text(498,307,'All intervals',20,C.muted,'text-anchor="middle"');
      b+=line(634,340,594,308,C.teal,2,'stroke-dasharray="5 5"');b+=line(401,307,363,338,C.amber,2,'stroke-dasharray="5 5"');
      b+=text(500,498,'Use interval feedback to guide the next generation.',23,C.text,'text-anchor="middle"');
    }
    return base(steps[Math.max(0,Math.min(3,step))].title,b);
  }
  window.PAPER_VISUALS=window.PAPER_VISUALS||{};
  window.PAPER_VISUALS.cise={steps,render};
})();
