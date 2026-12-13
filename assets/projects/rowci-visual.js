(function () {
  'use strict';
  window.PAPER_VISUALS = window.PAPER_VISUALS || {};
  const C = { bg:'#101319', panel:'#181e27', line:'#34404c', text:'#edf2f5', muted:'#a4afbd', teal:'#70e0c4', amber:'#f1bd6b', coral:'#f08a95' };
  const clamp = v => Math.max(0, Math.min(1, v));
  const ease = v => { v = clamp(v); return v*v*(3-2*v); };
  const mix = (a,b,t) => a+(b-a)*t;
  const esc = t => String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  const math = (key,x,y,w,h) => window.mathSvg(key,x,y,w,h);
  const txt = (x,y,t,size=22,fill=C.text,anchor='start',weight=400,maxWidth) => {
    const width = maxWidth || (anchor === 'middle' ? 2*Math.min(x-38,962-x) : anchor === 'end' ? x-38 : 962-x);
    return `<text x="${x}" y="${y}" fill="${fill}" font-size="${size}" font-weight="${weight}" font-family="Inter,Arial,sans-serif" text-anchor="${anchor}" data-max-width="${width}">${esc(t)}</text>`;
  };
  const panel = (x,y,w,h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="20" fill="${C.panel}" stroke="${C.line}"/>`;
  const line = (x1,y1,x2,y2,color=C.line,width=2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`;
  const dot = (x,y,r,color,opacity=1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" opacity="${opacity}"/>`;
  const capsule = (x,y,w,t,color) => `<rect x="${x}" y="${y}" width="${w}" height="38" rx="12" fill="${color}" fill-opacity=".10" stroke="${color}" stroke-opacity=".45"/>${txt(x+w/2,y+27,t,22,color,'middle',600,w-20)}`;

  function flow(x1,y1,x2,y2,p,color,n=4) {
    let s = line(x1,y1,x2,y2,C.line,3);
    for (let i=0;i<n;i++) {
      const t = (p+i/n)%1;
      s += dot(mix(x1,x2,t),mix(y1,y2,t),5,color,Math.sin(t*Math.PI)*.8);
    }
    return s;
  }
  function documentCard(x,y,color,title,subtitle,lengths) {
    let s = panel(x,y,284,132);
    s += txt(x+22,y+33,title,24,color,'start',600,240);
    s += txt(x+22,y+62,subtitle,22,C.muted,'start',400,240);
    lengths.forEach((w,i) => { s += `<rect x="${x+22}" y="${y+80+i*16}" width="${w}" height="5" rx="2.5" fill="${C.muted}" opacity="${.5-i*.08}"/>`; });
    return s;
  }
  function shell(stage,title,body) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 560" role="img" aria-label="RoWCI illustration: ${esc(title)}" style="width:100%;height:auto;font-family:Inter,Arial,sans-serif"><rect width="1000" height="560" rx="22" fill="${C.bg}"/>${txt(38,38,'RoWCI',22,C.teal,'start',700,300)}${txt(962,38,`0${stage+1} / ${String(steps.length).padStart(2,'0')}`,22,C.muted,'end',400,160)}${txt(38,80,title,30,C.text,'start',600,924)}${body}${line(38,510,962,510)}${txt(38,544,'Schematic illustration',22,C.muted,'start',400,410)}${txt(962,544,'No experimental data shown',22,C.muted,'end',400,410)}</svg>`;
  }

  const steps = [
    { title:'Extract rubric states', duration:5200, caption:'The same fixed LLM extracts categorical rubric answers from source and target texts. These states are designed to retain judgment information while reducing variation in wording and formatting.' },
    { title:'Measure the state shift', duration:5200, caption:'The paper illustrates a change from an 80/20 state mixture to a 40/60 mixture. Calibration gives state A half its original weight and state B three times its original weight. Exact transfer assumes a stable error distribution within each state.' },
    { title:'Reweight calibration errors', duration:5200, caption:'Each source residual measures the gap between a state-only score and its human score. State weights change the mass assigned to each observed residual. The weighted conformal quantile also includes a conservative test-point mass at infinity.' },
    { title:'Return a target score interval', duration:5400, caption:'A new target input receives a state-only score. The weighted conformal cutoff sets the interval radius, with the result restricted to the score range. Practical coverage depends on representation mismatch and statistical estimation error; target human scores are not needed for calibration.' },
    { title:'SCI-BA and RoWCI on the same target', duration:6400, caption:'Both panels use the same illustrative point score and later-revealed human score to isolate calibration. SCI-BA retains a source-error cutoff when a higher-error state becomes more common. RoWCI reweights source residuals toward the target state mix and adjusts the radius without target human labels. This shows one shift scenario with stable within-state errors, not a claim of universal superiority.' }
  ];

  function extract(p) {
    let s = documentCard(38,116,C.teal,'Source inputs','With human scores',[210,236,160]);
    s += documentCard(38,292,C.amber,'Target inputs','No human scores',[236,168,218]);
    s += flow(322,182,400,241,p,C.teal)+flow(322,358,400,292,p,C.amber);
    s += panel(400,190,180,152);
    s += txt(490,229,'Same fixed',22,C.muted,'middle',400,136);
    s += txt(490,268,'LLM',26,C.text,'middle',600,136);
    s += txt(490,306,'extractor',22,C.text,'middle',600,136);
    s += flow(580,241,650,182,p,C.teal)+flow(580,292,650,358,p,C.amber);
    const labels = ['Task','Output','Parts'];
    for (let r=0;r<2;r++) {
      const y = 116+r*176, color = r ? C.amber : C.teal;
      s += panel(650,y,312,132);
      s += txt(674,y+33,r ? 'Target answers' : 'Source answers',24,color,'start',600,264);
      for (let k=0;k<3;k++) {
        const x = 674+k*94, op = clamp(ease(p*2)*3-k*.35);
        s += `<g opacity="${op}">${capsule(x,y+52,76,'2',color)}${txt(x+38,y+115,labels[k],22,C.muted,'middle',400,84)}</g>`;
      }
    }
    s += txt(500,476,'Use the same rubric to compare both domains.',24,C.text,'middle',400,924);
    return shell(0,'Extract comparable judgment states.',s);
  }

  function stateShift(p) {
    let s = panel(38,116,438,250)+panel(524,116,438,250);
    s += txt(62,153,'Source state frequencies',24,C.text,'start',600,390);
    s += txt(548,153,'Target state frequencies',24,C.text,'start',600,390);
    const u = ease(p*1.6), source = [.8,.2], target = [mix(.8,.4,u),mix(.2,.6,u)];
    [source,target].forEach((a,j) => {
      const bx = j ? 548 : 62;
      for (let k=0;k<2;k++) {
        const y = 194+k*68, color = k ? C.amber : C.teal;
        s += txt(bx,y,k ? 'State B' : 'State A',22,color,'start',400,260);
        s += txt(bx+390,y,(a[k]*100).toFixed(0)+'%',22,C.text,'end',600,100);
        s += `<rect x="${bx}" y="${y+13}" width="390" height="26" rx="8" fill="#242d38"/>`;
        s += `<rect x="${bx}" y="${y+13}" width="${390*a[k]}" height="26" rx="8" fill="${color}"/>`;
      }
    });
    s += txt(257,343,'Labeled source',22,C.muted,'middle',400,390);
    s += txt(743,343,'Unlabeled target',22,C.muted,'middle',400,390);
    s += panel(38,389,268,100)+panel(330,389,340,100)+panel(694,389,268,100);
    s += txt(172,421,'State A',22,C.teal,'middle',600,220);
    s += txt(500,421,'State-frequency ratio',22,C.text,'middle',600,292);
    s += txt(828,421,'State B',22,C.amber,'middle',600,220);
    s += math('rowci-weight-a',70,440,204,32);
    s += math('rowci-ratio',366,435,268,43);
    s += math('rowci-weight-b',726,440,204,32);
    return shell(1,'Account for the changing state mix.',s);
  }

  function weightedErrors(p) {
    let s = panel(38,116,924,294);
    s += txt(62,153,'Source calibration errors',24,C.text,'start',600,570);
    s += dot(727,146,6,C.teal)+txt(741,153,'State A',22,C.teal,'start',400,90);
    s += dot(837,146,6,C.amber)+txt(851,153,'State B',22,C.amber,'start',400,87);
    const xs = [108,158,208,258,308,358,408,458,638,768], u = ease(p*1.8);
    for (let i=0;i<xs.length;i++) {
      const b = i>=8, w = b ? 3 : .5, color = b ? C.amber : C.teal;
      const h = mix(45,45*w,u), radius = mix(9,9*Math.sqrt(w),u);
      s += `<rect x="${xs[i]-16}" y="${350-h}" width="32" height="${h}" rx="9" fill="${color}" opacity=".7"/>`;
      s += dot(xs[i],350-h-16,radius,color);
    }
    s += line(78,351,855,351,C.muted,2);
    s += txt(78,388,'Small error',22,C.muted,'start',400,240);
    s += txt(855,388,'Larger error',22,C.muted,'end',400,240);
    const q = mix(575,805,ease((p-.25)*1.6));
    s += `<line x1="${q}" y1="185" x2="${q}" y2="351" stroke="${C.text}" stroke-width="2" stroke-dasharray="6 6"/>`;
    s += math('rowci-cutoff',q+10,194,42,38);
    s += dot(927,339,9,C.coral)+math('rowci-infinity',905,366,44,29);
    s += math('rowci-residual',62,443,402,37);
    s += txt(740,452,'Weighted conformal cutoff',22,C.teal,'middle',600,420);
    s += txt(740,483,'Keep the test mass at infinity.',22,C.muted,'middle',400,420);
    return shell(2,'Reweight the observed calibration errors.',s);
  }

  function interval(p) {
    let s = panel(38,116,270,116)+panel(368,116,272,116)+panel(700,116,262,116);
    s += txt(62,154,'Target input',24,C.amber,'start',600,222);
    s += math('rowci-map',66,180,174,34);
    s += txt(504,154,'State-only score',24,C.text,'middle',600,224);
    s += math('rowci-center',414,179,180,35);
    s += txt(831,154,'Interval radius',24,C.text,'middle',600,214);
    s += math('rowci-cutoff',783,178,96,38);
    s += flow(308,175,368,175,p,C.amber,3)+flow(640,175,700,175,p,C.teal,3);
    s += panel(38,254,924,236);
    s += txt(500,293,'An interval for the human score',25,C.text,'middle',600,876);
    s += txt(500,330,'Predicted score',22,C.text,'middle',400,260);
    s += line(112,366,888,366,C.line,5);
    const radius = mix(0,206,ease(p*2)), cx = 500;
    s += `<rect x="${cx-radius}" y="343" width="${radius*2}" height="46" rx="16" fill="${C.teal}" opacity=".14"/>`;
    s += line(cx-radius,366,cx+radius,366,C.teal,8);
    s += line(cx-radius,347,cx-radius,385,C.teal,3)+line(cx+radius,347,cx+radius,385,C.teal,3);
    s += dot(cx,366,11,C.text)+dot(cx,366,20,C.text,.1+.06*Math.sin(p*Math.PI*4));
    s += txt(112,406,'0',22,C.muted,'middle',400,60)+txt(888,406,'1',22,C.muted,'middle',400,60);
    s += `<g opacity="${ease(p*3)}">${txt(294,406,'Lower bound',22,C.teal,'middle',400,220)}${txt(706,406,'Upper bound',22,C.teal,'middle',400,220)}</g>`;
    s += math('rowci-interval',120,435,760,37);
    return shell(3,'Turn a target score into an interval.',s);
  }

  function compareBaseline(p) {
    let s = txt(500,118,'The higher-error state becomes more common.',22,C.muted,'middle',400,924);
    s += panel(38,138,438,332)+panel(524,138,438,332);
    s += txt(62,176,'SCI-BA · baseline',25,C.text,'start',600,390);
    s += txt(548,176,'RoWCI',25,C.teal,'start',700,390);
    s += txt(62,209,'Keep the source mixture',22,C.muted,'start',400,390);
    s += txt(548,209,'Match the target mixture',22,C.muted,'start',400,390);
    const mixProgress = ease(p*2.1);
    const radiusProgress = ease((p-.15)*2);
    const reveal = ease((p-.55)*4);
    for (let side=0;side<2;side++) {
      const x = side ? 548 : 62;
      const freqB = side ? mix(.2,.6,mixProgress) : .2;
      s += `<rect x="${x}" y="225" width="390" height="23" rx="7" fill="${C.teal}" opacity=".9"/>`;
      s += `<path d="M${x+390*(1-freqB)} 225H${x+383}Q${x+390} 225 ${x+390} 232V241Q${x+390} 248 ${x+383} 248H${x+390*(1-freqB)}Z" fill="${C.amber}"/>`;
      s += txt(x,279,'Higher-error state: '+(freqB*100).toFixed(0)+'%',22,C.amber,'start',400,390);
      s += txt(x,315,side ? 'Target-weighted cutoff' : 'Source cutoff',22,C.muted,'start',400,390);
      const ax = x+2, axisWidth = 386, center = ax+axisWidth*.65;
      const outcome = ax+axisWidth*.34;
      const radius = axisWidth*(side ? mix(.14,.33,radiusProgress) : .14);
      s += line(ax,357,ax+axisWidth,357,C.line,4);
      s += `<rect x="${center-radius}" y="341" width="${radius*2}" height="32" rx="11" fill="${side ? C.teal : C.muted}" opacity=".13"/>`;
      s += line(center-radius,357,center+radius,357,side ? C.teal : C.muted,7);
      s += line(center-radius,344,center-radius,370,side ? C.teal : C.muted,3);
      s += line(center+radius,344,center+radius,370,side ? C.teal : C.muted,3);
      s += dot(center,357,8,C.text);
      s += dot(outcome,357,10,C.coral,reveal);
      s += `<g opacity="${reveal}">${txt(x+195,407,side ? 'Inside this interval' : 'Outside this interval',23,side ? C.teal : C.coral,'middle',600,390)}</g>`;
      s += txt(x+195,452,side ? 'Radius adapts to this shift' : 'Radius stays source-calibrated',22,C.muted,'middle',400,390);
    }
    s += dot(144,491,6,C.text)+txt(158,498,'Same point score',22,C.text,'start',400,260);
    s += dot(523,491,7,C.coral)+txt(537,498,'Same revealed human score',22,C.coral,'start',400,410);
    return shell(4,'The same target, two calibration rules.',s);
  }

  window.PAPER_VISUALS.rowci = {
    steps,
    render(step,progress) {
      return [extract,stateShift,weightedErrors,interval,compareBaseline][Math.max(0,Math.min(4,step))](clamp(progress));
    }
  };
})();
