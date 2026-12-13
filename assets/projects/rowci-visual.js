(function () {
  'use strict';
  window.PAPER_VISUALS = window.PAPER_VISUALS || {};
  const C = { bg:'#101319', panel:'#181e27', line:'#34404c', text:'#edf2f5', muted:'#a4afbd', teal:'#70e0c4', amber:'#f1bd6b', coral:'#f08a95' };
  const clamp = v => Math.max(0, Math.min(1, v));
  const ease = v => { v=clamp(v); return v*v*(3-2*v); };
  const mix = (a,b,t) => a+(b-a)*t;
  const txt = (x,y,t,size=22,fill=C.text,anchor='start',weight=400) => `<text x="${x}" y="${y}" fill="${fill}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}">${t}</text>`;
  const panel = (x,y,w,h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="20" fill="${C.panel}" stroke="${C.line}"/>`;
  const line = (x1,y1,x2,y2,color=C.line,width=2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`;
  const dot = (x,y,r,color,opacity=1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" opacity="${opacity}"/>`;
  const capsule = (x,y,w,t,color) => `<rect x="${x}" y="${y}" width="${w}" height="38" rx="12" fill="${color}" fill-opacity=".10" stroke="${color}" stroke-opacity=".45"/>${txt(x+w/2,y+26,t,20,color,'middle',600)}`;
  function flow(x1,y1,x2,y2,p,color,n=4) {
    let s=line(x1,y1,x2,y2,C.line,3);
    for(let i=0;i<n;i++){const t=(p+i/n)%1;s+=dot(mix(x1,x2,t),mix(y1,y2,t),5,color,Math.sin(t*Math.PI)*.8);}
    return s;
  }
  function documentCard(x,y,color,title,lines) {
    let s=panel(x,y,292,122)+txt(x+20,y+31,title,22,color,'start',600);
    lines.forEach((w,i)=>{s+=`<rect x="${x+20}" y="${y+49+i*17}" width="${w}" height="5" rx="2.5" fill="${C.muted}" opacity="${.55-i*.08}"/>`;});
    return s;
  }
  function shell(stage,title,body){return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 560" role="img" aria-label="RoWCI illustration: ${title}" style="width:100%;height:auto;font-family:Inter,Arial,sans-serif"><rect width="1000" height="560" rx="22" fill="${C.bg}"/>${txt(38,38,'RoWCI',21,C.teal,'start',700)}${txt(962,38,`0${stage+1} / 04`,20,C.muted,'end')}${txt(38,80,title,30,C.text,'start',600)}${body}${line(38,510,962,510)}${txt(38,542,'Schematic · not experimental data',20,C.muted)}${txt(962,542,'Transfer the error law',20,C.teal,'end')}</svg>`;}

  const steps = [
    { title:'Extract rubric states', duration:5200, caption:'A fixed LLM extractor maps both source and target texts to categorical rubric-answer vectors. The representation is designed to retain judgment information while reducing nuisance variation such as wording and formatting.' },
    { title:'Measure the state shift', duration:5200, caption:'Source and target can have different state frequencies. In the paper’s two-state example, proportions change from (0.8, 0.2) to (0.4, 0.6), giving importance weights (0.5, 3). Error distributions must remain stable within states for exact transfer.' },
    { title:'Reweight calibration errors', duration:5200, caption:'Source residuals use a state-only scorer: Eᵢ = |s_Z(Ẑᵢ) − Yᵢ|. Estimated state weights change how much each residual contributes to the conformal quantile, including a conservative test-point mass at infinity.' },
    { title:'Return a target score interval', duration:5400, caption:'For a new target input, RoWCI centers an interval at s_Z(Ẑ) and uses the weighted conformal cutoff as its radius, clipped to [0, 1]. Practical coverage loss depends on representation mismatch and statistical estimation error; target human scores are not used for calibration.' }
  ];

  function extract(p){
    let s=documentCard(38,127,C.teal,'Source text + human score',[216,236,165]);
    s+=documentCard(38,304,C.amber,'Target text · no score',[244,168,220]);
    s+=flow(330,188,430,244,p,C.teal)+flow(330,365,430,300,p,C.amber);
    s+=panel(430,207,140,136)+txt(500,251,'Fixed LLM',21,C.text,'middle',600)+txt(500,286,'extractor',21,C.text,'middle');
    s+=flow(570,244,652,188,p,C.teal)+flow(570,300,652,365,p,C.amber);
    s+=panel(652,127,310,122)+panel(652,304,310,122);
    s+=txt(672,158,'Source state Ẑ',22,C.teal,'start',600)+txt(672,335,'Target state Ẑ',22,C.amber,'start',600);
    const labels=['Task','Output','Parts'];
    const e=ease(p*2);
    for(let r=0;r<2;r++)for(let k=0;k<3;k++){
      const x=671+k*94,y=177+r*177,op=clamp(e*3-k*.35);
      s+=`<g opacity="${op}">${capsule(x,y,85,['2','2','2'][k],r?C.amber:C.teal)}${txt(x+42.5,y+60,labels[k],20,C.muted,'middle')}</g>`;
    }
    s+=txt(807,458,'Same rubric · both domains',21,C.muted,'middle');
    s+=txt(38,475,'Wording can change. Judgment states can stay comparable.',23,C.text);
    return shell(0,'Keep judgment information. Compress text variation.',s);
  }

  function stateShift(p){
    let s=panel(38,111,438,294)+panel(524,111,438,294);
    s+=txt(64,148,'Source state frequencies',23,C.text,'start',600)+txt(550,148,'Target state frequencies',23,C.text,'start',600);
    const u=ease(Math.min(1,p*1.6));
    const source=[.8,.2],target=[mix(.8,.4,u),mix(.2,.6,u)];
    [source,target].forEach((a,j)=>{
      const bx=j?550:64;
      for(let k=0;k<2;k++){
        const y=194+k*92,col=k?C.amber:C.teal;
        s+=txt(bx,y,'State '+(k?'B':'A'),22,col);
        s+=`<rect x="${bx}" y="${y+12}" width="365" height="28" rx="8" fill="#242d38"/>`;
        s+=`<rect x="${bx}" y="${y+12}" width="${365*a[k]}" height="28" rx="8" fill="${col}"/>`;
        s+=txt(bx+365,y,(j&&p<.65?'→ ':'')+(a[k]*100).toFixed(0)+'%',22,C.text,'end',600);
      }
    });
    s+=txt(257,382,'Human-scored calibration',20,C.muted,'middle')+txt(743,382,'Unlabeled target inputs',20,C.muted,'middle');
    s+=capsule(54,431,260,'State A: w = 0.5',C.teal)+capsule(686,431,260,'State B: w = 3',C.amber);
    s+=txt(500,457,'w(Z) = P₁(Z) / P₀(Z)',26,C.text,'middle',600);
    s+=txt(500,493,'Exact transfer assumes a stable error distribution within each state.',20,C.muted,'middle');
    return shell(1,'Correct the mixture, state by state.',s);
  }

  function weightedErrors(p){
    let s=panel(38,110,924,323)+txt(62,147,'Held-out source residuals',23,C.text,'start',600);
    s+=capsule(690,125,111,'A × 0.5',C.teal)+capsule(818,125,116,'B × 3',C.amber);
    const xs=[98,148,198,248,298,348,398,448,638,768];
    const u=ease(p*1.8);
    for(let i=0;i<xs.length;i++){
      const b=i>=8,w=b?3:.5,col=b?C.amber:C.teal,h=mix(60,60*w,u),r=mix(9,9*Math.sqrt(w),u);
      s+=`<rect x="${xs[i]-16}" y="${365-h}" width="32" height="${h}" rx="9" fill="${col}" opacity=".7"/>`;
      s+=dot(xs[i],365-h-16,r,col);
    }
    s+=line(72,366,895,366,C.muted,2)+txt(72,401,'0',20,C.muted)+txt(880,401,'Larger error',20,C.muted,'end');
    const q=mix(575,805,ease((p-.25)*1.6));
    s+=`<line x1="${q}" y1="184" x2="${q}" y2="367" stroke="${C.text}" stroke-width="2" stroke-dasharray="6 6"/>`;
    s+=txt(q+12,225,'t̂α',25,C.text,'start',600);
    s+=dot(929,353,9,C.coral)+txt(929,400,'∞',25,C.coral,'middle');
    s+=txt(62,466,'Eᵢ = |s_Z(Ẑᵢ) − Yᵢ|',26,C.text,'start',600);
    s+=txt(936,464,'Weighted (1 − α) quantile',25,C.teal,'end',600);
    s+=txt(936,493,'Include the test-point weight at ∞.',20,C.muted,'end');
    return shell(2,'Change the weight, not the observed error.',s);
  }

  function interval(p){
    let s=panel(38,112,280,106)+txt(62,148,'New target input',23,C.amber,'start',600)+txt(62,185,'X → Ẑ',27,C.text);
    s+=flow(318,166,385,166,p,C.amber,3)+panel(385,112,258,106)+txt(514,149,'State-only scorer',23,C.text,'middle',600)+txt(514,186,'s_Z(Ẑ)',28,C.teal,'middle',600);
    s+=flow(643,166,710,166,p,C.teal,3)+panel(710,112,252,106)+txt(836,149,'Weighted cutoff',23,C.text,'middle',600)+txt(836,186,'t̂α(Ẑ)',28,C.amber,'middle',600);
    s+=panel(38,244,924,242)+txt(500,285,'Human-score prediction interval',25,C.text,'middle',600);
    s+=line(112,356,888,356,C.line,5);
    const radius=mix(0,206,ease(p*2)),cx=500;
    s+=`<rect x="${cx-radius}" y="333" width="${radius*2}" height="46" rx="16" fill="${C.teal}" opacity=".14"/>`;
    s+=line(cx-radius,356,cx+radius,356,C.teal,8)+line(cx-radius,337,cx-radius,375,C.teal,3)+line(cx+radius,337,cx+radius,375,C.teal,3);
    s+=dot(cx,356,11,C.text)+dot(cx,356,20,C.text,.1+.06*Math.sin(p*Math.PI*4));
    s+=txt(112,397,'0',21,C.muted,'middle')+txt(888,397,'1',21,C.muted,'middle')+txt(cx,322,'s_Z(Ẑ)',23,C.text,'middle');
    s+=txt(cx-radius-12,399,'−t̂α',21,C.teal,'end')+txt(cx+radius+12,399,'+t̂α',21,C.teal);
    s+=txt(500,452,'[s_Z(Ẑ) − t̂α, s_Z(Ẑ) + t̂α] ∩ [0, 1]',28,C.text,'middle',600);
    return shell(3,'Reuse source labels. Quantify target uncertainty.',s);
  }

  window.PAPER_VISUALS.rowci = {
    steps,
    render(step,progress){const p=clamp(progress);return [extract,stateShift,weightedErrors,interval][Math.max(0,Math.min(3,step))](p);}
  };
})();
