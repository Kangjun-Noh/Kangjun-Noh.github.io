/* CISE: schematic interval geometry; mathematical notation uses LaTeX SVG paths. */
(() => {
  'use strict';
  const C={bg:'#101319',panel:'#191f28',line:'#36414f',text:'#f3f5f7',muted:'#a7b4c2',teal:'#70e0c4',amber:'#f1bd6b',coral:'#f08a95'};
  const cl=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=cl(x);return x*x*(3-2*x);};
  const rect=(x,y,w,h,fill=C.panel,stroke=C.line,rx=16,ex='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" ${ex}/>`;
  const label=(x,y,s,maxWidth,size=24,col=C.text,anchor='start',ex='')=>`<text x="${x}" y="${y}" fill="${col}" font-family="Arial,Helvetica,sans-serif" font-size="${size}" text-anchor="${anchor}" data-max-width="${maxWidth}" ${ex}>${s}</text>`;
  const line=(x,y,a,b,col=C.line,w=2,ex='')=>`<line x1="${x}" y1="${y}" x2="${a}" y2="${b}" stroke="${col}" stroke-width="${w}" ${ex}/>`;
  const dot=(x,y,r=6,col=C.teal,ex='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" ${ex}/>`;
  const arrow=(x,y,a,b)=>line(x,y,a,b,C.muted,2,'marker-end="url(#c-arrow)"');
  const math=(key,x,y,w,h)=>window.mathSvg(key,x,y,w,h);
  const crystal=(cx,cy,r=35,col=C.teal,p=0)=>{const pts=Array.from({length:6},(_,i)=>[cx+r*Math.cos(i*Math.PI/3+p*.18),cy+r*Math.sin(i*Math.PI/3+p*.18)]);let s='';for(let i=0;i<6;i++){const j=(i+1)%6;s+=line(...pts[i],...pts[j],col,2)+line(...pts[i],cx,cy,col,1)+dot(...pts[i],5,col);}return s+dot(cx,cy,7,col);};
  const interval=(x1,x2,y,col,progress=1)=>{const m=(x1+x2)/2,a=m-(m-x1)*progress,b=m+(x2-m)*progress;return line(a,y,b,y,col,7,'stroke-linecap="round"')+line(a,y-10,a,y+10,col,3)+line(b,y-10,b,y+10,col,3)+dot(m,y,6,C.bg)+dot(m,y,3,col);};
  const base=(title,b)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 560" role="img" aria-label="CISE method illustration" font-family="Arial,Helvetica,sans-serif"><defs><marker id="c-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10" fill="${C.muted}"/></marker></defs><rect width="1000" height="560" rx="20" fill="${C.bg}"/>${label(40,50,title,920,30)}${b}${label(40,542,'Schematic illustration',500,20,C.muted)}</svg>`;
  const steps=[
    {title:'A high score can mislead',caption:'An imperfect proxy can give an infeasible candidate a high reward. That misleading score can affect both candidate selection and future search.',duration:5000},
    {title:'Give each prediction an interval',caption:'Historical labeled data calibrate uncertainty around the fixed proxy prediction. Conditional conformal inference constructs a reward interval for each candidate.',duration:5500},
    {title:'Check every required property',caption:'Return a candidate only when every nonempty reward interval lies entirely inside its feasible region. If any interval crosses a boundary, the candidate is not returned.',duration:5500},
    {title:'Use feedback to improve the search',caption:'Archive accepted and rejected candidates with their intervals. This evidence revises the search hypothesis and the calibration groups used for the next generation.',duration:6000},
    {title:'Same candidate, different feedback',caption:'LLEMA uses proxy point rewards as evolutionary feedback. For the same candidate, CISE sees an interval crossing the feasibility boundary, withholds the candidate, and uses that uncertainty to refine its hypothesis. The later true reward is shown only for this schematic example.',duration:6500}
  ];
  function render(step,p){p=cl(p);step=Math.max(0,Math.min(4,step));let b='';
    if(step===0){
      b+=rect(42,104,280,340);b+=label(66,145,'Candidate proposal',232,24);
      b+=crystal(182,239,63,C.amber,p);b+=label(182,354,'Fixed LLM solver',232,23,C.muted,'middle');
      b+=arrow(340,272,419,272);b+=dot(343+72*((p*1.6)%1),272,6,C.amber);
      b+=rect(444,104,508,340);b+=label(473,145,'Proxy reward',450,25);
      b+=rect(736,192,186,159,'#14322c','none',10);b+=label(829,181,'Feasible region',184,22,C.teal,'middle');
      b+=line(475,280,919,280,C.muted,2);b+=line(736,197,736,343,C.teal,2,'stroke-dasharray="6 5"');
      const proxyX=800;b+=dot(proxyX,280,10,C.amber);b+=label(proxyX,244,'Proxy',125,24,C.amber,'middle');
      const reveal=ease(p*2-.35),trueX=proxyX-(proxyX-584)*reveal;
      b+=dot(trueX,280,10,C.coral,`opacity="${reveal}"`)+line(trueX,298,proxyX,298,C.coral,2,`opacity="${reveal}" stroke-dasharray="5 4"`);
      b+=label(586,339,'True reward',200,23,C.coral,'middle',`opacity="${reveal}"`);
      b+=label(698,404,'A score can overstate feasibility.',450,24,C.text,'middle');
      b+=label(500,496,'New true rewards are unavailable during the search.',900,23,C.muted,'middle');
    }else if(step===1){
      b+=rect(42,104,280,351);b+=label(66,145,'Historical data',232,25);
      b+=label(70,188,'Input',115,22,C.muted);b+=label(223,188,'Reward',85,22,C.muted,'middle');
      for(let i=0;i<4;i++){const y=206+i*54;b+=rect(67,y,230,40,'#222a35',C.line,8)+label(82,y+28,`Sample ${i+1}`,110,22,C.text)+dot(223,y+20,8,C.teal);}
      b+=arrow(341,278,386,278);b+=dot(343+37*((p*1.7)%1),278,6,C.teal);
      b+=rect(411,104,543,351);b+=label(438,145,'Calibrated reward intervals',489,25);
      b+=rect(737,170,188,226,'#14322c','none',8);b+=label(831,196,'Feasible',170,22,C.teal,'middle');
      b+=line(737,207,737,390,C.teal,2,'stroke-dasharray="6 5"');
      const specs=[[496,846,C.amber],[769,891,C.teal],[692,869,C.amber]];
      specs.forEach((d,i)=>{const y=239+i*64;b+=label(437,y+8,['A','B','C'][i],32,24);b+=line(482,y,925,y,C.line,2);b+=interval(d[0],d[1],y,d[2],ease(p*2.2-i*.15));});
      b+=label(682,433,'Wider intervals express more uncertainty.',489,23,C.muted,'middle');
      b+=label(500,500,'A point estimate becomes an uncertainty-aware decision.',900,24,C.text,'middle');
    }else if(step===2){
      const xs=[44,365,686];
      xs.forEach((x,i)=>{const a=ease(p*2-i*.13),accepted=i===1,col=accepted?C.teal:C.amber;
        b+=rect(x,104,270,330,C.panel,col,16);b+=label(x+23,146,`Candidate ${['A','B','C'][i]}`,172,24);b+=crystal(x+226,141,18,col,p);
        b+=label(x+24,199,'Property 1',222,22,C.muted);b+=rect(x+143,214,103,53,'#14322c','none',5)+line(x+143,214,x+143,267,C.teal,2,'stroke-dasharray="4 4"')+line(x+24,241,x+246,241,C.line,2);
        const p1=i===0?[x+80,x+216]:[x+164,x+227];b+=interval(p1[0],p1[1],241,col,a);
        b+=label(x+24,300,'Property 2',222,22,C.muted);b+=rect(x+24,315,117,54,'#14322c','none',5)+line(x+141,315,x+141,369,C.teal,2,'stroke-dasharray="4 4"')+line(x+24,343,x+246,343,C.line,2);
        const p2=i===2?[x+99,x+198]:[x+45,x+117];b+=interval(p2[0],p2[1],343,col,a);
        b+=label(x+135,408,accepted?'Accepted':'Not returned',222,23,accepted?C.teal:C.muted,'middle',`opacity="${a}"`);
      });
      b+=math('cise-acceptance',350,449,300,40);
      b+=label(500,515,'Every required property must pass.',900,24,C.text,'middle');
    }else if(step===3){
      const boxes=[{x:45,y:111,w:325,h:126,h1:'Current hypothesis',h2:'Feature combinations',col:C.amber},{x:626,y:111,w:325,h:126,h1:'Generate candidates',h2:'Fixed LLM and proxy',col:C.teal},{x:626,y:331,w:325,h:126,h1:'Interval feedback',h2:'Accepted and rejected',col:C.teal},{x:45,y:331,w:325,h:126,h1:'Refine hypothesis',h2:'New calibration groups',col:C.amber}];
      boxes.forEach((q,i)=>{const active=Math.floor(p*4)%4===i;b+=rect(q.x,q.y,q.w,q.h,C.panel,active?q.col:C.line,16)+label(q.x+24,q.y+44,q.h1,q.w-48,25,q.col)+label(q.x+24,q.y+89,q.h2,q.w-48,23,C.muted);});
      b+=arrow(389,174,607,174)+arrow(788,256,788,312)+arrow(607,394,389,394)+arrow(207,312,207,256);
      const path=[[386,174,606,174],[788,250,788,313],[607,394,388,394],[207,313,207,253]],q=p*4,n=Math.floor(q)%4,f=q-Math.floor(q),a=path[n];
      b+=dot(a[0]+(a[2]-a[0])*f,a[1]+(a[3]-a[1])*f,8,n<2?C.teal:C.amber);
      b+=rect(401,246,193,79,'#24302e',C.teal,14)+label(498,280,'Archive',149,24,C.teal,'middle')+label(498,309,'Every interval',165,22,C.muted,'middle');
      b+=line(634,340,594,308,C.teal,2,'stroke-dasharray="5 5"')+line(401,307,363,338,C.amber,2,'stroke-dasharray="5 5"');
      b+=label(500,502,'Use interval feedback to guide the next generation.',900,24,C.text,'middle');
    }else{
      b+=label(500,96,'Same material candidate. Same proxy score.',920,24,C.muted,'middle');
      const grow=ease(p*3-.3),truth=ease(p*3-1.8),decision=ease(p*3-1.0);
      [{x:44,title:'LLEMA',sub:'Point reward feedback'},{x:516,title:'CISE',sub:'Calibrated interval feedback'}].forEach((method,side)=>{
        const x=method.x,threshold=x+250,proxy=x+290,trueReward=x+220;
        b+=rect(x,120,440,332,C.panel,side?C.teal:C.line,16);
        b+=label(x+27,158,method.title,386,27,side?C.teal:C.text);
        b+=label(x+27,191,method.sub,386,22,C.muted);
        b+=rect(threshold,224,158,107,'#14322c','none',8);
        b+=label(x+332,218,'Feasible',146,22,C.teal,'middle');
        b+=line(x+30,280,x+410,280,C.line,2)+line(threshold,230,threshold,329,C.teal,2,'stroke-dasharray="5 5"');
        if(side)b+=interval(x+210,x+370,280,C.amber,grow);
        else b+=dot(proxy,280,9,C.amber);
        b+=label(proxy,252,'Proxy',106,22,C.amber,'middle');
        b+=dot(trueReward,280,8,C.coral,`opacity="${truth}"`)+label(trueReward-6,322,'True',102,22,C.coral,'middle',`opacity="${truth}"`);
        b+=label(x+220,377,side?'Boundary-crossing interval':'Favorable point prediction',388,23,side?C.amber:C.text,'middle');
        b+=label(x+220,414,side?'Not returned; refine hypothesis':'Can reinforce optimistic error',388,22,side?C.teal:C.coral,'middle',`opacity="${decision}"`);
      });
      b+=label(500,489,'The interval exposes uncertainty hidden by a point score.',920,23,C.text,'middle');
      b+=label(500,519,'True rewards are revealed only by later validation.',920,22,C.muted,'middle');
    }
    return base(steps[step].title,b);
  }
  window.PAPER_VISUALS=window.PAPER_VISUALS||{};
  window.PAPER_VISUALS.cise={steps,render};
})();
