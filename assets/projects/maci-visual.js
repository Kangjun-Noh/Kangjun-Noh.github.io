/* MACI: illustrative geometry only; all mathematical notation uses LaTeX SVG paths. */
(() => {
  'use strict';
  const C={bg:'#101319',panel:'#191f28',line:'#36414f',text:'#f3f5f7',muted:'#a7b4c2',teal:'#70e0c4',amber:'#f1bd6b',coral:'#f08a95'};
  const clamp=x=>Math.max(0,Math.min(1,x));
  const ease=x=>{x=clamp(x);return x*x*(3-2*x);};
  const rect=(x,y,w,h,fill=C.panel,stroke=C.line,rx=16,ex='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" ${ex}/>`;
  const label=(x,y,s,maxWidth,size=24,fill=C.text,anchor='start',ex='')=>`<text x="${x}" y="${y}" fill="${fill}" font-family="Arial,Helvetica,sans-serif" font-size="${size}" text-anchor="${anchor}" data-max-width="${maxWidth}" ${ex}>${s}</text>`;
  const line=(x1,y1,x2,y2,col=C.line,w=2,ex='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${w}" ${ex}/>`;
  const dot=(x,y,r=5,col=C.teal,ex='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" ${ex}/>`;
  const arrow=(x1,y1,x2,y2)=>line(x1,y1,x2,y2,C.muted,2,'marker-end="url(#m-arrow)"');
  const math=(key,x,y,w,h)=>window.mathSvg(key,x,y,w,h);
  const check=(x,y,col=C.bg)=>`<path d="M${x-8},${y} l6,6 l11,-13" fill="none" stroke="${col}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
  const claim=(x,y,i,w=240,fill=C.panel,col=C.line,opacity=1)=>`<g opacity="${opacity}">${rect(x,y,w,50,fill,col,10)}${label(x+16,y+32,`Claim ${i}`,90,22)}${line(x+117,y+20,x+w-19,y+20,col,4,'stroke-linecap="round"')}${line(x+117,y+32,x+w-40,y+32,col,3,'stroke-linecap="round"')}</g>`;
  const frame=(title,body)=>`<svg viewBox="0 0 1000 560" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="MACI method illustration" font-family="Arial,Helvetica,sans-serif"><defs><marker id="m-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10" fill="${C.muted}"/></marker></defs><rect width="1000" height="560" rx="20" fill="${C.bg}"/>${label(40,50,title,920,30)}${body}${label(40,542,'Schematic illustration',500,20,C.muted)}</svg>`;
  const steps=[
    {title:'One answer contains many claims',caption:'A long response can mix factual and unreliable claims. The goal is to retain useful information while controlling false-claim retention.',duration:5000},
    {title:'Combine the verifier judgments',caption:'Multiple LLMs score each claim. Their ensemble produces a factuality ranking used by the filtering rule.',duration:5000},
    {title:'Calibrate the product filter',caption:'Rank claims by their ensemble scores and form cumulative products. Held-out documents determine a threshold separately within each group. The illustration shows one realized outcome of the randomized boundary rule.',duration:6000},
    {title:'Keep an informative subset',caption:'Retain claims using the calibrated filter. Under exchangeability, the probability that all retained claims are factual is controlled within each group.',duration:6000},
    {title:'Same answer, different filtering',caption:'BCI uses one calibrated global threshold for individual claims. MACI combines ranked claim scores with group-specific calibration. In this realized filtering outcome, it preserves more useful claims. Outcomes depend on the example, calibrated thresholds, and randomized boundary inclusion.',duration:6500}
  ];
  function render(step,p){p=clamp(p);step=Math.max(0,Math.min(4,step));let b='';
    if(step===0){
      b+=rect(45,104,350,360);b+=label(72,145,'Generated answer',296,25);
      for(let i=0;i<5;i++){const a=ease(p*3-i*.25),y=170+i*52+(1-a)*10;
        b+=`<g opacity="${a}">${rect(70,y,300,40,'#222a35',i===3?C.coral:C.line,8)}${label(86,y+27,`Claim ${i+1}`,100,22,i===3?C.coral:C.text)}${line(199,y+21,345,y+21,i===3?C.coral:'#728094',4)}</g>`;
      }
      b+=arrow(415,283,510,283);b+=dot(418+86*((p*1.4)%1),283,6);
      b+=rect(540,115,410,328);
      b+=label(570,158,'Check the entire retained set',350,24);
      for(let i=0;i<5;i++){const x=589+i*72,r=i===3?23*(1+.1*Math.sin(p*8)):23;
        b+=dot(x,237,r,i===3?C.coral:C.teal);
        b+=i===3?label(x,245,'?',30,25,C.bg,'middle'):check(x,237);
      }
      b+=label(570,310,'Keep useful content.',350,24,C.muted);
      b+=label(570,351,'Control factuality risk.',350,24,C.muted);
      b+=label(570,411,'Each added claim matters.',350,22,C.amber);
    }else if(step===1){
      b+=label(48,116,'Claims',245,24,C.muted);
      b+=label(543,116,'Three LLM verifiers',370,24,C.muted,'middle');
      b+=label(865,116,'Ensemble',170,24,C.teal,'middle');
      for(let i=0;i<5;i++){let y=143+i*60;b+=claim(45,y,i+1,239);b+=line(297,y+25,340,y+25);
        for(let j=0;j<3;j++){const value=[[.94,.96,.98],[.90,.92,.94],[.84,.88,.92],[.20,.30,.49],[.41,.59,.65]][i][j],x=354+j*126;
          b+=rect(x,y+6,104,38,'#202935',C.line,6);b+=rect(x+4,y+10,96*value*ease(p*2.5-j*.15),30,j===1?C.amber:C.teal,'none',4);
        }
        b+=arrow(734,y+25,774,y+25);
        const v=[.96,.92,.88,.33,.55][i];b+=rect(792,y+6,158,38,'#202935',C.line,6);b+=rect(796,y+10,150*v*ease(p*2-.3),30,i===3?C.coral:C.teal,'none',4);
        const f=(p*2+i*.17)%1;b+=dot(299+471*f,y+25,4,C.teal,'opacity=".75"');
      }
      b+=label(500,499,'Combine complementary judgments into one ranking.',900,24,C.muted,'middle');
    }else if(step===2){
      b+=rect(44,97,912,61,'#182722',C.line,12);
      b+=label(70,136,'Held-out examples',280,24,C.teal);
      for(let i=0;i<6;i++){const x=352+i*24;b+=rect(x,115,15,22,'#365b50',C.teal,3);}
      b+=arrow(512,127,574,127);b+=label(606,136,'A threshold for each group',320,24,C.text);
      b+=rect(44,178,912,283);
      b+=label(71,213,'Ranked claims',250,23,C.muted);b+=label(460,213,'Cumulative product',450,23,C.muted);
      const products=[.96,.88,.77,.42,.14],order=[1,2,3,5,4],phase=ease(p*2),qx=460+455*.58;
      for(let i=0;i<5;i++){const y=231+i*42;
        b+=label(74,y+25,`Claim ${order[i]}`,111,22);
        b+=math(`maci-product-${i+1}`,215,y-1,170,34);
        b+=rect(460,y+3,455,30,'#202935','none',5);
        b+=rect(460,y+3,455*products[i]*phase,30,i<3?C.teal:C.coral,'none',5);
      }
      b+=line(qx,222,qx,446,C.amber,3,'stroke-dasharray="7 6"');
      b+=line(qx,464,qx,480,C.amber,2);b+=label(qx,507,'Calibrated threshold',300,23,C.amber,'middle');
      b+=label(71,499,'Add claims in ranked order.',440,22,C.muted);
    }else if(step===3){
      b+=label(55,109,'All claims',270,24,C.muted);b+=label(626,109,'Retained answer',310,24,C.teal);
      for(let i=0;i<5;i++){const a=ease(p*2-i*.12),y=131+i*55,keep=i<3;
        b+=claim(45,y,i+1,265,C.panel,keep?C.teal:C.line,keep?.6:1-.55*a);
        if(keep){const x=340+275*a,yy=y+(147+i*71-y)*a;b+=claim(x,yy,i+1,305,'#16322f',C.teal,a);}
        else b+=label(349,y+32,'Filtered',150,22,C.muted,'start',`opacity="${a}"`);
      }
      b+=rect(599,131,347,221,'none',C.teal,17);
      b+=label(773,388,'Preserve useful information.',330,22,C.teal,'middle');
      b+=label(500,442,'Group-level factuality control',850,24,C.text,'middle');
      b+=math('maci-guarantee',225,451,550,45);
      b+=label(500,520,'Under the exchangeability assumptions in the paper.',900,22,C.muted,'middle');
    }else{
      b+=label(500,96,'Same five claims and illustrative scores.',900,24,C.muted,'middle');
      const order=[1,2,3,5,4],scores=[.96,.92,.88,.55,.33],products=[.96,.8832,.7772,.4275,.1411];
      const reveal=ease(p*2.5-.4);
      [{x:44,title:'BCI',sub:'Global cutoff on claim scores',cutoff:.94,values:scores,kept:1},
       {x:516,title:'MACI',sub:'Group cutoff on score products',cutoff:.58,values:products,kept:3}].forEach((method,side)=>{
        b+=rect(method.x,120,440,332,C.panel,side?C.teal:C.line,16);
        b+=label(method.x+26,157,method.title,388,27,side?C.teal:C.text);
        b+=label(method.x+26,189,method.sub,388,22,C.muted);
        const start=method.x+137,barWidth=271,cut=start+barWidth*method.cutoff;
        for(let i=0;i<5;i++){
          const y=210+i*42,keep=i<method.kept,col=keep?C.teal:C.muted;
          b+=label(method.x+25,y+24,`Claim ${order[i]}`,102,22,col,'start',`opacity="${keep?1:1-.38*reveal}"`);
          b+=rect(start,y+5,barWidth,27,'#232b36','none',5);
          b+=rect(start,y+5,barWidth*method.values[i],27,keep?C.teal:'#6d7988','none',5,`opacity="${keep?1:1-.62*reveal}"`);
        }
        b+=line(cut,205,cut,418,C.amber,3,'stroke-dasharray="6 5"');
        b+=label(method.x+220,440,side?'More useful claims retained here':'Can discard useful claims',388,22,side?C.teal:C.muted,'middle');
      });
      b+=label(500,490,'Both methods calibrate risk; their filtering rules differ.',920,23,C.text,'middle');
      b+=label(500,520,'BCI: Basic Conformal Inference. Example outcomes are schematic.',920,22,C.muted,'middle');
    }
    return frame(steps[step].title,b);
  }
  window.PAPER_VISUALS=window.PAPER_VISUALS||{};
  window.PAPER_VISUALS.maci={steps,render};
})();
