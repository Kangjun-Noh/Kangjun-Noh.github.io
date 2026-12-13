/* Original schematic animations. Paper references are in data/papers.json. */
(() => {
  'use strict';
  const V = window.PAPER_VISUALS = window.PAPER_VISUALS || {};
  const C = {bg:'#101319',panel:'#171d26',line:'#303b49',ink:'#f3f6f9',muted:'#a8b5c6',teal:'#70e0c4',amber:'#f1bd6b',rose:'#f08a95',blue:'#94baff'};
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
  const ease = p => { p=Math.max(0,Math.min(1,p)); return p*p*(3-2*p); };
  const mix = (a,b,p) => a+(b-a)*p;
  const txt = (x,y,t,size=22,color=C.ink,anchor='start',weight=500) => `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" text-anchor="${anchor}" font-weight="${weight}">${esc(t)}</text>`;
  const rect = (x,y,w,h,fill=C.panel,stroke=C.line,r=16) => {
    const fillColor = /^#[0-9a-f]{8}$/i.test(fill) ? fill.slice(0,7) : fill;
    const fillOpacity = fillColor === fill ? 1 : parseInt(fill.slice(7),16)/255;
    const strokeColor = /^#[0-9a-f]{8}$/i.test(stroke) ? stroke.slice(0,7) : stroke;
    const strokeOpacity = strokeColor === stroke ? 1 : parseInt(stroke.slice(7),16)/255;
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fillColor}" fill-opacity="${fillOpacity}" stroke="${strokeColor}" stroke-opacity="${strokeOpacity}" stroke-width="1.5"/>`;
  };
  const dot = (x,y,r=7,color=C.teal,opacity=1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" opacity="${opacity}"/>`;
  const line = (x1,y1,x2,y2,color=C.line,width=2,opacity=1) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" opacity="${opacity}" stroke-linecap="round"/>`;
  const arrow = (x1,y1,x2,y2,color=C.muted,opacity=1) => line(x1,y1,x2,y2,color,2.5,opacity)+`<path d="M${x2-8},${y2-6} L${x2},${y2} L${x2-8},${y2+6}" fill="none" stroke="${color}" stroke-width="2.5" opacity="${opacity}"/>`;
  const flow = (x1,y1,x2,y2,p,color=C.teal,n=3) => Array.from({length:n},(_,i)=>{const q=(p+i/n)%1;return dot(mix(x1,x2,q),mix(y1,y2,q),5,color,Math.sin(q*Math.PI));}).join('');
  const badge = (x,y,w,label,color=C.teal) => rect(x,y,w,40,color+'13',color,20)+txt(x+w/2,y+27,label,20,color,'middle',600);
  const footer = () => txt(40,533,'Schematic · not experimental data',20,C.muted);
  const svg = (label,body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 560" role="img" aria-label="${esc(label)}" font-family="Arial" style="width:100%;height:auto;display:block;font-family:Inter,ui-sans-serif,system-ui,sans-serif"><rect width="1000" height="560" rx="24" fill="${C.bg}"/>${body}${footer()}</svg>`;
  const title = (a,b) => txt(40,55,a,30,C.ink,'start',650)+txt(40,91,b,21,C.muted);
  const words = (x,y,labels,color=C.teal,width=250) => labels.map((s,i)=>rect(x,y+i*58,width,44,C.panel,color+'88',10)+txt(x+16,y+29+i*58,s,21,color)).join('');
  const doc = (x,y,w,h,color=C.muted,highlight=-1) => rect(x,y,w,h,C.panel,C.line,12)+Array.from({length:5},(_,i)=>line(x+20,y+30+i*24,x+w-22-(i%2)*24,y+30+i*24,i===highlight?color:C.line,i===highlight?6:4)).join('');

  V.lbc = {
    steps:[
      {title:'A new variable appears',caption:'At test time, a table can contain a meaningful variable absent from the training schema.',duration:5000},
      {title:'Turn values into language',caption:'Categorical changes, variable order, and indicators make the input easier for an LLM to interpret.',duration:5000},
      {title:'Use pretrained knowledge',caption:'The language-based classifier can interpret new variable names without another round of task training.',duration:5000},
      {title:'Map language scores to classes',caption:'A verbalizer combines vocabulary scores into the target class prediction.',duration:5000}
    ],
    render(step,p){
      const e=ease(p); let b='';
      if(step===0){
        b+=title('New columns. Familiar language.','Out-of-variable generalization');
        b+=rect(40,134,390,300)+txt(64,173,'Training schema',23,C.muted);
        b+=rect(570,134,390,300)+txt(594,173,'Test schema',23,C.muted);
        ['Size','Weight'].forEach((s,i)=>{b+=badge(65+i*176,199,152,s,C.blue);b+=badge(595+i*111,199,100,s,C.blue);});
        for(let r=0;r<3;r++){b+=txt(108,280+r*52,['small','large','small'][r],22,C.muted);b+=txt(287,280+r*52,['low','high','low'][r],22,C.muted);b+=txt(612,280+r*52,['small','large','small'][r],21,C.muted);b+=txt(722,280+r*52,['low','high','low'][r],21,C.muted);}
        b+=`<g opacity="${e}" transform="translate(${(1-e)*44} 0)">${badge(817,199,120,'Material')}${['wood','metal','glass'].map((s,i)=>txt(877,280+i*52,s,21,C.teal,'middle')).join('')}</g>`;
        b+=arrow(451,288,548,288,C.teal)+flow(451,288,544,288,p);
        b+=txt(765,476,'A new variable carries meaning',23,C.teal,'middle');
      }else if(step===1){
        b+=title('Give a table a readable interface.','Structured features become an ordered language prompt');
        b+=words(40,164,['Size: large','Weight: low','Material: metal'],C.blue,265);
        b+=arrow(330,266,410,266,C.teal)+flow(330,266,404,266,p);
        b+=rect(435,144,525,295,C.panel,C.teal+'66');
        b+=txt(462,188,'Language prompt',23,C.teal);
        const ls=['Size is large.','Weight is low.','Material is metal.','What is the class?'];
        ls.forEach((s,i)=>{const a=ease((p-i*.12)*3);b+=`<g opacity="${a}" transform="translate(${12*(1-a)} 0)">${txt(463,242+i*45,s,25,i===2?C.teal:C.ink)}</g>`;});
        b+=badge(40,417,265,'Categories + indicators',C.amber);
      }else if(step===2){
        b+=title('A new name can still be understood.','Linguistic knowledge connects an unseen feature to the task');
        b+=words(40,173,['Size is large.','Weight is low.','Material is metal.'],C.muted,260);
        b+=arrow(319,267,393,267,C.teal)+flow(319,267,393,267,p);
        b+=rect(413,150,235,276,C.panel,C.teal);
        b+=txt(530,196,'Language model',23,C.ink,'middle',650);
        const nodes=[[485,255],[575,244],[526,318],[477,358],[585,355]];
        nodes.forEach((a,i)=>nodes.slice(i+1).forEach((d,j)=>{if((i+j)%2===0)b+=line(a[0],a[1],d[0],d[1],C.teal,2,.3+.2*Math.sin(p*6.28+i));}));
        nodes.forEach((a,i)=>{b+=dot(a[0],a[1],9+2*Math.sin(p*6.28+i),i===2?C.amber:C.teal);});
        b+=arrow(666,267,731,267,C.teal)+flow(666,267,731,267,p);
        b+=rect(752,183,208,170)+txt(856,228,'Vocabulary',23,C.muted,'middle');
        ['Class words','Related words'].forEach((s,i)=>{b+=txt(855,277+i*44,s,21,i?C.amber:C.teal,'middle');});
        b+=txt(530,479,'Task adaptation uses LoRA; new features use language.',22,C.muted,'middle');
      }else{
        b+=title('Read class evidence, not free-form text.','The verbalizer aggregates vocabulary-level predictions');
        const ys=[178,253,328];
        ['Class word A','Related word A','Class word B'].forEach((s,i)=>{b+=badge(40,ys[i],250,s,i===2?C.amber:C.teal);b+=line(306,ys[i]+20,463,268,i===2?C.amber:C.teal,2,.35)+flow(306,ys[i]+20,463,268,p,i===2?C.amber:C.teal,2);});
        b+=rect(465,193,230,151,C.panel,C.teal)+txt(580,258,'Verbalizer',27,C.ink,'middle',650)+txt(580,298,'Aggregate scores',20,C.muted,'middle');
        b+=arrow(710,268,764,268,C.teal)+flow(710,268,764,268,p);
        b+=rect(785,169,175,222)+txt(872,214,'Prediction',22,C.muted,'middle');
        b+=rect(812,245,120*mix(.2,1,e),18,C.teal,C.teal,9)+txt(811,297,'Class A',26,C.teal);
        b+=rect(812,321,70*mix(.2,1,e),13,C.amber,C.amber,6);
        b+=txt(500,466,'A fixed class decision from flexible language input',24,C.ink,'middle');
      }
      return svg(this.steps[step].caption,b);
    }
  };

  const gaussian=(cx,y,sigma,height,color,opacity=1)=>{
    let points=[];for(let x=cx-3*sigma;x<=cx+3*sigma;x+=4)points.push([x,y-height*Math.exp(-.5*((x-cx)/sigma)**2)]);
    return `<path d="M${cx-3*sigma},${y} ${points.map(a=>'L'+a[0].toFixed(1)+','+a[1].toFixed(1)).join(' ')} L${cx+3*sigma},${y}Z" fill="${color}" fill-opacity="0.125" stroke="${color}" stroke-width="3" opacity="${opacity}"/>`;
  };
  V.uec = {
    steps:[
      {title:'Embeddings can disagree',caption:'Different text encoders provide complementary representations, but their reliability varies.',duration:5000},
      {title:'Turn points into distributions',caption:'A post-hoc Laplace approximation represents each embedding with a mean and uncertainty.',duration:5000},
      {title:'Adapt the ensemble weights',caption:'Query-specific uncertainty controls how strongly each probabilistic embedding contributes.',duration:5000},
      {title:'Compare with uncertainty',caption:'The similarity score uses both the mean and variance of the combined representation.',duration:5000}
    ],
    render(step,p){
      const e=ease(p);let b='';
      if(step===0){
        b+=title('Two embeddings, two opinions.','A deterministic point does not reveal its uncertainty');
        b+=badge(40,144,225,'The same query',C.ink);
        b+=rect(40,219,225,70)+txt(152,264,'Encoder A',24,C.teal,'middle');
        b+=rect(40,334,225,70)+txt(152,379,'Encoder B',24,C.amber,'middle');
        b+=arrow(281,254,432,254,C.teal)+flow(281,254,432,254,p,C.teal);
        b+=arrow(281,369,432,369,C.amber)+flow(281,369,432,369,p,C.amber);
        b+=rect(453,137,507,309)+line(489,408,928,408,C.line)+line(489,408,489,173,C.line);
        b+=dot(625+Math.sin(p*6.28)*5,254,13,C.teal)+dot(816+Math.cos(p*6.28)*5,335,13,C.amber);
        b+=txt(625,221,'Model A',23,C.teal,'middle')+txt(816,379,'Model B',23,C.amber,'middle');
        b+=txt(706,478,'How much should each model contribute?',23,C.muted,'middle');
      }else if(step===1){
        b+=title('Represent confidence around each point.','Post-hoc probabilistic embedding generation');
        b+=rect(40,139,440,309)+rect(520,139,440,309);
        b+=txt(260,185,'Encoder A',24,C.teal,'middle')+txt(740,185,'Encoder B',24,C.amber,'middle');
        b+=line(83,388,435,388,C.line)+line(563,388,915,388,C.line);
        b+=gaussian(260,388,mix(3,34,e),140,C.teal)+gaussian(740,388,mix(3,66,e),90,C.amber);
        b+=dot(260,388,9,C.teal)+dot(740,388,9,C.amber);
        b+=txt(260,427,'Narrower uncertainty',22,C.teal,'middle')+txt(740,427,'Wider uncertainty',22,C.amber,'middle');
        b+=txt(500,486,'Keep both the location and the spread.',24,C.ink,'middle');
      }else if(step===2){
        b+=title('Weight the representations adaptively.','Uncertainty informs the ensemble coefficients');
        b+=rect(40,137,290,310)+txt(185,181,'Probabilistic inputs',22,C.muted,'middle');
        b+=gaussian(183,297,27,75,C.teal)+gaussian(183,409,47,58,C.amber);
        b+=line(347,272,477,272,C.teal,7)+flow(347,272,477,272,p,C.teal,4);
        b+=line(347,383,477,316,C.amber,3)+flow(347,383,477,316,p,C.amber,2);
        b+=rect(490,199,213,171,C.panel,C.teal)+txt(597,252,'Adaptive',26,C.ink,'middle',650)+txt(597,286,'coefficients',26,C.ink,'middle',650)+txt(597,331,'Per query',21,C.muted,'middle');
        b+=arrow(720,287,779,287,C.teal)+flow(720,287,779,287,p);
        b+=rect(798,178,162,221)+txt(879,222,'Ensemble',23,C.teal,'middle');
        b+=gaussian(879,354,20,85,C.teal);
        b+=txt(500,483,'Estimated uncertainty changes each model’s influence.',22,C.muted,'middle');
      }else{
        b+=title('Similarity should see the spread, too.','Uncertainty-aware comparison of probabilistic embeddings');
        b+=rect(40,136,290,310)+txt(185,182,'Query distribution',22,C.teal,'middle');
        b+=gaussian(185,376,34,119,C.teal);
        b+=arrow(346,288,420,288,C.teal)+flow(346,288,420,288,p);
        b+=rect(441,190,210,194,C.panel,C.teal)+txt(546,240,'Similarity',26,C.ink,'middle',650)+txt(546,285,'Mean',22,C.teal,'middle')+txt(546,321,'+ uncertainty',22,C.amber,'middle');
        b+=arrow(668,288,734,288,C.teal)+flow(668,288,734,288,p);
        b+=rect(755,136,205,310)+txt(857,181,'Candidates',22,C.muted,'middle');
        ['Document A','Document B','Document C'].forEach((s,i)=>{b+=txt(778,234+i*75,s,20,i===0?C.teal:C.ink);b+=rect(778,250+i*75,(143-i*34)*mix(.15,1,e),10,i===0?C.teal:C.line,i===0?C.teal:C.line,5);});
        b+=txt(500,484,'A representation and a similarity rule that model uncertainty',22,C.muted,'middle');
      }
      return svg(this.steps[step].caption,b);
    }
  };

  const graph=(x,y,scale,variant,p)=>{
    const ns=[[55,50],[200,50],[55,177],[200,177],[128,292]];
    const edges=variant==='final'?[[0,1],[0,2],[1,3],[2,4],[3,4]]:[[0,1],[0,2],[2,3],[4,3]];
    let out=`<g transform="translate(${x},${y}) scale(${scale})">`;
    edges.forEach(([a,d],i)=>{const dx=ns[d][0]-ns[a][0],dy=ns[d][1]-ns[a][1],len=Math.hypot(dx,dy),ux=dx/len,uy=dy/len;const sx=ns[a][0]+ux*28,sy=ns[a][1]+uy*28,ex=ns[d][0]-ux*31,ey=ns[d][1]-uy*31;out+=line(sx,sy,ex,ey,variant==='final'?C.teal:C.muted,3,.8);out+=`<path d="M${ex-ux*10-uy*6},${ey-uy*10+ux*6} L${ex},${ey} L${ex-ux*10+uy*6},${ey-uy*10-ux*6}" fill="none" stroke="${variant==='final'?C.teal:C.muted}" stroke-width="3"/>`;out+=flow(sx,sy,ex,ey,(p+i*.13)%1,variant==='final'?C.teal:C.muted,1);});
    ns.forEach(([nx,ny],i)=>{out+=dot(nx,ny,27,C.panel)+`<circle cx="${nx}" cy="${ny}" r="27" fill="none" stroke="${C.teal}" stroke-width="2"/>`+txt(nx,ny+8,String.fromCharCode(65+i),23,C.ink,'middle');});
    return out+'</g>';
  };
  V.magic = {
    steps:[
      {title:'Start with a candidate graph',caption:'MAGIC revises a directed graph of chronic-disease relationships.',duration:5000},
      {title:'Bring evidence into the prompt',caption:'Statistical feedback and retrieved clinical knowledge guide graph correction.',duration:5000},
      {title:'Ask multiple models to correct',caption:'Five LLMs propose adding, removing, or reversing edges; voting combines their proposals.',duration:5000},
      {title:'Refine and evaluate',caption:'The revised graph is assessed against an expert-informed reference and refined iteratively.',duration:5000}
    ],
    render(step,p){
      let b='';
      if(step===0){
        b+=title('A graph is a hypothesis to refine.','Multi-LLM Assisted Graph Inference and Correction');
        b+=rect(40,132,400,344)+graph(111,156,.9,'initial',p);
        b+=rect(498,168,462,272)+txt(531,214,'Candidate relationships',25,C.ink);
        b+=txt(531,268,'Which edges are supported?',23,C.teal)+txt(531,315,'Which direction is plausible?',23,C.amber)+txt(531,362,'What evidence is missing?',23,C.muted);
        b+=txt(240,456,'Illustrative nodes A–E',21,C.muted,'middle');
      }else if(step===1){
        b+=title('Give the graph a feedback loop.','Data-derived statistics + external clinical context');
        b+=rect(40,143,310,138)+txt(62,183,'Statistical feedback',24,C.teal)+txt(62,225,'φ · BDeu · duration',22,C.muted);
        b+=rect(40,321,310,138)+txt(62,361,'Clinical knowledge',24,C.amber)+txt(62,403,'Retrieved context',22,C.muted);
        b+=line(368,215,522,296,C.teal,3,.45)+flow(368,215,522,296,p,C.teal);
        b+=line(368,390,522,296,C.amber,3,.45)+flow(368,390,522,296,p,C.amber);
        b+=rect(543,175,417,252,C.panel,C.teal)+txt(574,224,'Correction prompt',27,C.ink);
        b+=line(576,269,918,269,C.muted,4)+line(576,306,884,306,C.muted,4)+line(576,343,902,343,C.teal,5)+line(576,380,835,380,C.muted,4);
      }else if(step===2){
        b+=title('Combine several graph critiques.','Proposals → consensus voting → candidate edits');
        for(let i=0;i<5;i++){const x=40+i*190;b+=rect(x,148,160,82,C.panel,i%2?C.amber:C.teal)+txt(x+80,198,`LLM ${i+1}`,25,C.ink,'middle');b+=line(x+80,249,500,320,i%2?C.amber:C.teal,2,.35)+flow(x+80,249,500,320,p,i%2?C.amber:C.teal,2);}
        b+=rect(339,314,322,81,C.panel,C.teal)+txt(500,364,'Consensus voting',27,C.ink,'middle');
        ['Add','Remove','Reverse'].forEach((s,i)=>{b+=badge(187+i*230,439,166,s,[C.teal,C.rose,C.amber][i]);});
      }else{
        b+=title('Revise the graph, then evaluate it.','Repeated correction connects evidence with graph structure');
        b+=rect(40,135,350,342)+graph(90,160,.85,'initial',p)+txt(215,456,'Before',22,C.muted,'middle');
        b+=rect(610,135,350,342)+graph(660,160,.85,'final',p)+txt(785,456,'Revised candidate',22,C.teal,'middle');
        b+=arrow(412,278,586,278,C.teal)+flow(412,278,580,278,p,C.teal,3);
        b+=txt(500,237,'Refine',24,C.teal,'middle');
        b+=txt(500,343,'Compare with',21,C.muted,'middle')+txt(500,373,'reference DAG',21,C.muted,'middle');
      }
      return svg(this.steps[step].caption,b);
    }
  };

  V.tcbert = {
    steps:[
      {title:'Read the document by sentence',caption:'A Korean language model embeds technology-commercialization text and predicts sentence tags.',duration:5000},
      {title:'Keep purpose-specific evidence',caption:'Tag probabilities weight the sentences used to form each document’s purpose-specific representation.',duration:5000},
      {title:'Choose what matters',caption:'Different user purposes emphasize different parts of the same document.',duration:5000},
      {title:'Recommend for that purpose',caption:'Compare tag-aware document representations to produce recommendations tailored to the selected purpose.',duration:5000}
    ],
    render(step,p){
      const e=ease(p);let b='';
      if(step===0){
        b+=title('A document contains several kinds of value.','Sentence-level understanding for technology commercialization');
        b+=doc(40,154,229,280,C.teal,Math.floor(p*5)%5)+txt(154,469,'Document',22,C.muted,'middle');
        b+=arrow(285,289,379,289,C.teal)+flow(285,289,379,289,p);
        b+=rect(398,207,222,168,C.panel,C.teal)+txt(509,262,'TC-BERT',29,C.ink,'middle',650)+txt(509,309,'Embed + tag',22,C.muted,'middle');
        b+=arrow(638,289,714,289,C.teal)+flow(638,289,714,289,p);
        ['Technology need','Problem definition','Other purposes'].forEach((s,i)=>{b+=rect(735,164+i*94,225,66,C.panel,[C.teal,C.amber,C.blue][i])+txt(848,206+i*94,s,20,[C.teal,C.amber,C.blue][i],'middle');});
      }else if(step===1){
        b+=title('Pool the sentences that fit the purpose.','Purpose-specific document representations');
        ['Sentence 1','Sentence 2','Sentence 3','Sentence 4'].forEach((s,i)=>{const col=i===0||i===2?C.teal:C.line;b+=rect(40,143+i*80,251,57,C.panel,col)+txt(62,180+i*80,s,23,i===0||i===2?C.teal:C.muted);b+=line(311,171+i*80,484,295,col,i===0||i===2?5:2,.5);if(i===0||i===2)b+=flow(311,171+i*80,484,295,p,C.teal,2);});
        b+=rect(503,201,226,181,C.panel,C.teal)+txt(616,247,'Tag-weighted',25,C.ink,'middle')+txt(616,284,'representation',25,C.ink,'middle')+txt(616,333,'Technology need',20,C.teal,'middle');
        b+=arrow(748,295,800,295,C.teal)+flow(748,295,800,295,p);
        for(let i=0;i<6;i++)b+=rect(824,177+i*39,110,27,C.teal+(i%2?'20':'50'),C.teal+'60',6);
        b+=txt(880,449,'Embedding',21,C.muted,'middle');
      }else if(step===2){
        const active=p<.5?0:1;const col=active?C.amber:C.teal;
        b+=title('The goal changes what is relevant.','The same document can answer different needs');
        b+=badge(40,143,371,'Technology need',active===0?C.teal:C.muted)+badge(589,143,371,'Problem definition',active===1?C.amber:C.muted);
        b+=doc(350,221,300,226,col,active===0?1:3);
        b+=line(active===0?225:774,197,500,221,col,4,.7)+flow(active===0?225:774,197,500,221,p,col,2);
        b+=words(40,271,['Why is it needed?','Purpose-specific view'],C.teal,260);
        b+=words(700,271,['What problem is solved?','Purpose-specific view'],C.amber,260);
        b+=txt(500,482,'Select a purpose → emphasize its evidence',23,col,'middle');
      }else{
        b+=title('Match documents through the selected purpose.','Tag-aware similarity supports a tailored recommendation list');
        b+=rect(40,146,281,295)+txt(180,189,'Target document',23,C.muted,'middle')+doc(104,212,151,161,C.teal,1)+txt(180,410,'Technology need',21,C.teal,'middle');
        b+=arrow(339,294,421,294,C.teal)+flow(339,294,421,294,p);
        b+=rect(439,207,193,176,C.panel,C.teal)+txt(535,262,'Compare',25,C.ink,'middle')+txt(535,300,'tag-aware',22,C.muted,'middle')+txt(535,337,'embeddings',22,C.muted,'middle');
        b+=arrow(650,294,716,294,C.teal)+flow(650,294,716,294,p);
        b+=rect(736,146,224,295)+txt(848,189,'Recommendations',20,C.muted,'middle');
        ['Document B','Document C','Document A'].forEach((s,i)=>{const y=238+i*67+(1-e)*(2-i)*15;b+=txt(761,y,s,22,i===0?C.teal:C.ink);b+=rect(761,y+14,157-i*36,7,i===0?C.teal:C.line,i===0?C.teal:C.line,3);});
        b+=txt(500,485,'Document relevance depends on the consumer’s objective.',22,C.muted,'middle');
      }
      return svg(this.steps[step].caption,b);
    }
  };
})();
