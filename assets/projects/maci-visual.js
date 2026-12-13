/* MACI visual explainer. All positions and bar lengths are schematic. */
(() => {
  'use strict';
  const C = {bg:'#101319', panel:'#191f28', line:'#36414f', text:'#f3f5f7', muted:'#a7b4c2', teal:'#70e0c4', amber:'#f1bd6b', coral:'#f08a95'};
  const clamp = x => Math.max(0, Math.min(1, x));
  const ease = x => {x=clamp(x); return x*x*(3-2*x);};
  const rect = (x,y,w,h,fill=C.panel,stroke=C.line,rx=16,extra='') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" ${extra}/>`;
  const text = (x,y,s,size=22,fill=C.text,extra='') => `<text x="${x}" y="${y}" fill="${fill}" font-size="${size}" ${extra}>${s}</text>`;
  const line = (x1,y1,x2,y2,stroke=C.line,width=2,extra='') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${width}" ${extra}/>`;
  const dot = (x,y,r=5,fill=C.teal,extra='') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
  const arrow = (x1,y1,x2,y2,color=C.line) => line(x1,y1,x2,y2,color,2,'marker-end="url(#ma)"');
  const claim = (x,y,i,w=225,fill=C.panel,stroke=C.line,opacity=1) => `<g opacity="${opacity}">${rect(x,y,w,52,fill,stroke,11)}${text(x+16,y+33,`c${i}`,22,C.text)}${line(x+58,y+23,x+w-20,y+23,stroke,5,'stroke-linecap="round"')}${line(x+58,y+35,x+w-55,y+35,stroke,4,'stroke-linecap="round"')}</g>`;
  const frame = (title,body) => `<svg viewBox="0 0 1000 560" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="MACI animated method illustration" style="font-family:Inter,Arial,sans-serif"><defs><marker id="ma" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10" fill="${C.muted}"/></marker><filter id="mg"><feGaussianBlur stdDeviation="5"/></filter></defs><rect width="1000" height="560" rx="20" fill="${C.bg}"/>${text(40,50,title,29)}${body}${text(40,534,'SCHEMATIC · NOT EXPERIMENTAL DATA',18,C.muted)}</svg>`;
  const steps = [
    {title:'Start with a response',caption:'A long response contains many claims. One unreliable claim can compromise the factuality of the retained answer.',duration:5000},
    {title:'Combine LLM verifiers',caption:'Multiple LLMs score each claim. The ensemble combines their judgments to improve the factuality scores used for filtering.',duration:5000},
    {title:'Calibrate the filter',caption:'Claims are ranked and combined multiplicatively. Held-out documents calibrate the filtering threshold separately within each group.',duration:6000},
    {title:'Retain a calibrated subset',caption:'Keep an informative subset of claims. Under exchangeability, group-conditional calibration controls the probability of retaining any false claim.',duration:6000}
  ];
  function render(step,p) {
    p=clamp(p); let b='';
    if(step===0){
      b+=rect(45,100,345,364); b+=text(72,140,'Generated response',24);
      for(let i=0;i<5;i++){
        const a=ease(p*3-i*.25); const y=168+i*52+(1-a)*14;
        b+=`<g opacity="${a}">${rect(70,y,295,40,'#222a35',i===3?C.coral:C.line,8)}${text(86,y+27,`Claim ${i+1}`,20,i===3?C.coral:C.text)}${line(185,y+21,340,y+21,i===3?C.coral:'#728094',4)}</g>`;
      }
      b+=arrow(410,279,508,279,C.muted);
      const phase=(p*1.4)%1;b+=dot(410+95*phase,279,6,C.teal);
      b+=rect(535,111,415,326);
      b+=text(565,155,'Factuality is a set-level goal',24);
      for(let i=0;i<5;i++){
        const x=585+i*74; const pulse=i===3?1+.15*Math.sin(p*8):1;
        b+=dot(x,235,22*pulse,i===3?C.coral:C.teal);
        b+=text(x,242,i===3?'?':'✓',23,C.bg,'text-anchor="middle"');
      }
      b+=text(565,310,'Preserve useful information.',23,C.muted);
      b+=text(565,351,'Control false-claim retention.',23,C.muted);
      b+=text(565,407,'Every added claim matters.',21,C.amber);
    } else if(step===1){
      b+=text(47,113,'Claim',22,C.muted);b+=text(355,113,'Multiple verifier scores',22,C.muted);b+=text(785,113,'Ensemble',22,C.teal);
      for(let i=0;i<5;i++){
        let y=140+i*62; b+=claim(45,y,i+1,224);
        b+=line(280,y+26,344,y+26,C.line,2);
        for(let j=0;j<3;j++){
          let w=[.9,.84,.82,.37,.57][i]+[.06,-.06,.015][j]; let x=353+j*126;
          b+=rect(x,y+7,105,38,'#202935',C.line,6);b+=rect(x+4,y+11,97*w*ease(p*2.5-j*.15),30,j===1?C.amber:C.teal,'none',4);
        }
        b+=arrow(731,y+26,771,y+26,C.muted);
        const e=[.96,.92,.88,.33,.55][i];b+=rect(792,y+7,158,38,'#202935',C.line,6);b+=rect(796,y+11,150*e*ease(p*2-.3),30,i===3?C.coral:C.teal,'none',4);
        const flow=(p*2+i*.17)%1;b+=dot(282+486*flow,y+26,4,flow>.91?C.amber:C.teal,'opacity=".8"');
      }
      b+=text(400,500,'Complementary judgments → one ranking',23,C.muted,'text-anchor="middle"');
    } else if(step===2){
      b+=rect(40,97,920,365);b+=text(68,137,'Ranked claims',22,C.muted);b+=text(470,137,'Cumulative product of scores',22,C.muted);
      const scores=[.96,.88,.77,.42,.14], q=.58;
      const groupB=p>.5, phase=ease(p*2);
      for(let i=0;i<5;i++){
        const y=168+i*49; const w=455*scores[i]*phase;
        b+=text(76,y+26,`c${[1,2,3,5,4][i]}`,22);
        b+=text(137,y+26,i===0?'p̂₍₁₎':`p̂₍₁₎ × ··· × p̂₍${i+1}₎`,23,C.muted);
        b+=rect(470,y+3,455,32,'#202935','none',6);
        b+=rect(470,y+3,w,32,i<3?C.teal:C.coral,'none',6);
      }
      const qx=470+455*q;
      b+=line(qx,151,qx,414,C.amber,3,'stroke-dasharray="7 6"');
      b+=text(qx+11,443,'Calibrated threshold',21,C.amber,'text-anchor="middle"');
      b+=rect(45,479,222,34,'#202935',C.line,17);b+=text(156,503,groupB?'Group B calibration':'Group A calibration',20,C.teal,'text-anchor="middle"');
      b+=text(294,503,'Held-out documents → group-specific quantile',23,C.muted);
      
    } else {
      b+=text(56,117,'All claims',22,C.muted);b+=text(627,117,'Retained response',22,C.teal);
      const map=[0,1,2,-1,-1];
      for(let i=0;i<5;i++){
        const t=ease(p*2-i*.12), y=140+i*58;
        const keep=i<3;
        b+=claim(45,y,i+1,265,C.panel,keep?C.teal:C.line,keep?.6:1-.55*t);
        if(keep){const x=330+(615-330)*t, yy=y+(151+map[i]*74-y)*t;
          b+=claim(x,yy,i+1,305,'#16322f',C.teal,t);
        }else{b+=text(350,y+33,'Filtered',21,C.muted,`opacity="${t}"`);}
      }
      b+=rect(600,135,345,240,'none',C.teal,18);
      b+=text(773,420,'Useful content, calibrated risk',22,C.teal,'text-anchor="middle"');
      b+=text(500,484,'P(retained set ⊆ true claims | group) ≥ 1 − α',27,C.text,'text-anchor="middle"');
      b+=text(500,511,'Under the exchangeability assumptions in the paper',19,C.muted,'text-anchor="middle"');
    }
    return frame(steps[Math.max(0,Math.min(3,step))].title,b);
  }
  window.PAPER_VISUALS=window.PAPER_VISUALS||{};
  window.PAPER_VISUALS.maci={steps,render};
})();
