'use strict';
/* ReportLens core: deterministic parser + reference-range flagging.
   NO diagnosis. Explanations are rule-based templates. */
const TESTS = [
 // key, names/aliases, unit, low, high, en, hi, questionEn, questionHi
 ['hemoglobin',['hemoglobin','haemoglobin','hb','hgb'],'g/dL',12,15.5,'Carries oxygen in blood.','Khoon mein oxygen le jaata hai.','Could low/high hemoglobin relate to my symptoms?','Kya hemoglobin ka kam/zyada hona mere lakshanon se juda hai?'],
 ['wbc',['wbc','total wbc','white blood cell','leucocyte','tlc'],'/cumm',4000,11000,'Infection-fighting white cells.','Sankraman se ladne wali safed koshikayein.','Does my WBC suggest infection or inflammation?','Kya WBC sankraman ya soojan ki taraf ishara karta hai?'],
 ['platelets',['platelet','platelets','plt'],'/cumm',150000,450000,'Help blood clot.','Khoon jamne mein madad karte hain.','Is my platelet count safe for procedures?','Kya platelet count kisi procedure ke liye surakshit hai?'],
 ['rbc',['rbc','red blood cell'],'mill/cumm',3.8,5.8,'Red cells carrying oxygen.','Oxygen le jaane wali laal koshikayein.','What could affect my RBC count?','RBC count ko kya prabhavit kar sakta hai?'],
 ['glucose_fasting',['fasting glucose','glucose fasting','fbs','fasting blood sugar'],'mg/dL',70,99,'Blood sugar after fasting.','Khaali pet khoon mein sugar.','Should I repeat fasting sugar or do HbA1c?','Kya fasting sugar dobara ya HbA1c karna chahiye?'],
 ['glucose_pp',['post prandial glucose','ppbs','glucose pp','postprandial'],'mg/dL',70,140,'Blood sugar after a meal.','Khaane ke baad khoon mein sugar.','Is my after-meal sugar pattern a concern?','Kya khaane ke baad ki sugar chinta ki baat hai?'],
 ['hba1c',['hba1c','glycated hemoglobin','a1c'],'%',4,5.6,'Average sugar over ~3 months.','Lagbhag 3 mahine ki ausat sugar.','What HbA1c target is right for me?','Mere liye sahi HbA1c lakshya kya hai?'],
 ['creatinine',['creatinine','serum creatinine'],'mg/dL',0.6,1.3,'Waste filtered by kidneys.','Gurdon dwara saaf kiya gaya kachra.','How is my kidney function overall?','Meri kidney ki sthiti kul mila kar kaisi hai?'],
 ['urea',['urea','blood urea','bun'],'mg/dL',15,40,'Protein waste cleared by kidneys.','Gurdon dwara saaf protein kachra.','Could hydration or diet affect my urea?','Kya paani ya khaana urea ko prabhavit kar sakta hai?'],
 ['alt',['alt','sgpt','alanine aminotransferase'],'U/L',7,56,'Liver enzyme.','Liver ka enzyme.','What could raise my liver enzymes?','Liver enzymes badhne ki wajah kya ho sakti hai?'],
 ['ast',['ast','sgot','aspartate aminotransferase'],'U/L',10,40,'Enzyme in liver and muscle.','Liver aur maanspeshi ka enzyme.','Should liver tests be repeated?','Kya liver test dobara karna chahiye?'],
 ['bilirubin',['bilirubin','total bilirubin'],'mg/dL',0.1,1.2,'Yellow pigment from red-cell breakdown.','Laal koshika tootne se banna peela rang.','Why might bilirubin be outside range?','Bilirubin range se baahar kyun ho sakta hai?'],
 ['cholesterol',['total cholesterol','cholesterol'],'mg/dL',0,200,'Total blood cholesterol.','Khoon mein kul cholesterol.','What lifestyle steps fit my lipid report?','Lipid report ke hisaab se jeevan-shaili mein kya badlein?'],
 ['ldl',['ldl','ldl cholesterol'],'mg/dL',0,100,'"Bad" cholesterol carrying fat to arteries.','"Bura" cholesterol.','What LDL target should I aim for?','LDL ka lakshya kya rakhein?'],
 ['hdl',['hdl','hdl cholesterol'],'mg/dL',40,1000,'"Good" cholesterol clearing fat.','"Achha" cholesterol.','How can I improve HDL safely?','HDL surakshit tareeke se kaise badhayein?'],
 ['triglycerides',['triglycerides','triglyceride','tg'],'mg/dL',0,150,'Blood fat from food and sugar.','Khaane aur sugar se banni khoon ki charbi.','Could recent food affect triglycerides?','Kya haal ke khaane se triglycerides badh sakte hain?'],
 ['tsh',['tsh','thyroid stimulating hormone'],'mIU/L',0.4,4.5,'Brain signal controlling thyroid.','Thyroid ko niyantrit karne wala sanket.','Do I need T3/T4 or a repeat TSH?','Kya T3/T4 ya dobara TSH chahiye?'],
 ['vitamin_d',['vitamin d','25-oh vitamin d','vit d'],'ng/mL',30,100,'Vitamin for bones and immunity.','Haddiyon aur rog-pratirodh ke liye vitamin.','Do I need a vitamin D supplement, and how much?','Kya vitamin D supplement chahiye, kitna?'],
 ['vitamin_b12',['vitamin b12','b12','cobalamin'],'pg/mL',200,900,'Vitamin for nerves and red cells.','Nas aur laal koshikaon ke liye vitamin.','Could B12 explain tingling or fatigue?','Kya B12 jhanjhanahat ya thakaan ki wajah ho sakta hai?'],
 ['iron',['serum iron','iron'],'mcg/dL',60,170,'Iron circulating in blood.','Khoon mein ghoomta iron.','Should ferritin be checked with iron?','Kya iron ke saath ferritin bhi check karein?'],
 ['ferritin',['ferritin'],'ng/mL',15,200,'Stored iron in the body.','Shareer mein jama iron.','Are my iron stores enough?','Kya iron ka bhandaar paryaapt hai?'],
 ['sodium',['sodium','na+'],'mmol/L',135,145,'Salt balance and fluid control.','Namak aur paani ka santulan.','Could medicines affect my sodium?','Kya dawaaiyan sodium ko prabhavit kar sakti hain?'],
 ['potassium',['potassium','k+'],'mmol/L',3.5,5.1,'Mineral for heart and muscles.','Dil aur maanspeshiyon ke liye khanij.','Is my potassium level safe?','Kya potassium star surakshit hai?'],
 ['uric_acid',['uric acid'],'mg/dL',3.5,7.2,'Waste that can form crystals in joints.','Jodon mein crystal bana sakne wala kachra.','What diet changes help uric acid?','Uric acid ke liye khaane mein kya badlein?'],
 ['esr',['esr','erythrocyte sedimentation rate'],'mm/hr',0,20,'General inflammation marker.','Soojan ka saamaanya sanket.','What might ESR be pointing to in my case?','Mere case mein ESR kis taraf ishara kar sakta hai?'],
];
const BY_KEY = Object.fromEntries(TESTS.map(t=>[t[0],{key:t[0],aliases:t[1],unit:t[2],low:t[3],high:t[4],en:t[5],hi:t[6],qEn:t[7],qHi:t[8]}]));
function parseNumber(s){return parseFloat(String(s).replace(/,/g,''));}
const escRe=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
// longest alias first; word boundaries stop 'alt' matching inside 'health' etc.
const CANDIDATES=TESTS.flatMap(t=>t[1].map(a=>[a,t[0]])).sort((a,b)=>b[0].length-a[0].length)
  .map(([a,k])=>[new RegExp('(?<![a-z0-9])'+escRe(a)+'(?![a-z0-9])','i'),a,k]);
// Convert common alternate units to the table unit; unknown units pass through.
function convertValue(key,value,after){
  const u=after.toLowerCase();
  const has=re=>re.test(u);
  let v=value;
  if(has(/\blakhs?\b/)&&(key==='platelets'||key==='wbc')) v=value*100000;
  else if(has(/\bthousand\b/)&&key==='wbc') v=value*1000;
  else if(has(/x\s*10\^?9\s*\/\s*l|10\^9\/l/)&&(key==='wbc'||key==='platelets')) v=value*1000;
  else if(key==='hemoglobin'&&has(/g\s*\/\s*l\b/)) v=value/10;
  else if((key==='glucose_fasting'||key==='glucose_pp')&&has(/mmol\s*\/\s*l/)) v=value*18.016;
  else if((key==='cholesterol'||key==='ldl'||key==='hdl')&&has(/mmol\s*\/\s*l/)) v=value*38.67;
  else if(key==='triglycerides'&&has(/mmol\s*\/\s*l/)) v=value*88.57;
  else if(key==='creatinine'&&has(/(µmol|umol)\s*\/\s*l/)) v=value/88.4;
  else if(key==='bilirubin'&&has(/(µmol|umol)\s*\/\s*l/)) v=value/17.1;
  else if(key==='vitamin_d'&&has(/nmol\s*\/\s*l/)) v=value/2.496;
  else if(key==='vitamin_b12'&&has(/pmol\s*\/\s*l/)) v=value*1.355;
  else if(key==='iron'&&has(/(µmol|umol)\s*\/\s*l/)) v=value*5.585;
  return Math.round(v*100)/100;
}
function parseReport(text){
  const out=[]; const seen=new Set();
  const lines=String(text||'').split(/\r?\n/);
  for(const rawLine of lines){
    // Drop parenthetical reference ranges and the '25-OH' prefix so their
    // numbers are never read as the result value.
    const line=rawLine.replace(/\([^)]*\)/g,' ').replace(/25\s*-?\s*oh\b/gi,' ');
    for(const [re,alias,key] of CANDIDATES){
      if(seen.has(key)) continue;
      const hit=line.match(re); if(!hit) continue;
      const after=line.slice(hit.index+alias.length);
      const m=after.match(/[:\-]?\s*[<>]?\s*(\d[\d,]*\.?\d*)/);
      if(!m) continue;
      const value=convertValue(key,parseNumber(m[1]),after.slice(m.index+m[0].length));
      if(!isFinite(value)) continue;
      seen.add(key); out.push({key,value,raw:rawLine.trim()}); break;
    }
  }
  return out;
}
function flag(value,def){ if(value<def.low) return 'low'; if(value>def.high) return 'high'; return 'normal'; }
function analyze(text){
  return parseReport(text).map(r=>{const def=BY_KEY[r.key];const status=flag(r.value,def);
    const range=`${def.low}–${def.high===1000?'∞':def.high} ${def.unit}`;
    const explainEn = status==='normal'
      ? `${def.en} Your value ${r.value} ${def.unit} is within the usual reference range (${range}).`
      : `${def.en} Your value ${r.value} ${def.unit} is ${status}er than the usual reference range (${range}). This alone does not diagnose anything — labs, age, medicines and symptoms matter. Please discuss with your doctor.`;
    const explainHi = status==='normal'
      ? `${def.hi} Aapka maan ${r.value} ${def.unit} saamaanya range (${range}) ke andar hai.`
      : `${def.hi} Aapka maan ${r.value} ${def.unit} saamaanya range (${range}) se ${status==='low'?'kam':'zyada'} hai. Isse akela koi beemari pakki nahi hoti — lab, umar, dawaai aur lakshan bhi mahatvapurna hain. Doctor se baat karein.`;
    return {...r,name:({wbc:'WBC',hba1c:'HbA1c',alt:'ALT',ast:'AST',ldl:'LDL',hdl:'HDL',tsh:'TSH',rbc:'RBC',esr:'ESR',platelets:'Platelets'}[r.key]||def.aliases[0].replace(/\b\w/g,c=>c.toUpperCase())),unit:def.unit,low:def.low,high:def.high,status,explainEn,explainHi,qEn:def.qEn,qHi:def.qHi};
  });
}
const SAMPLES=[
 {label:'Sample A — Jan 2026 (anonymized sample)',text:'Hemoglobin 10.8 g/dL\nWBC 8200 /cumm\nPlatelets 210000 /cumm\nFasting Glucose 112 mg/dL\nHbA1c 6.1 %\nCreatinine 0.9 mg/dL\nALT 38 U/L\nTotal Cholesterol 212 mg/dL\nLDL 138 mg/dL\nHDL 42 mg/dL\nTriglycerides 180 mg/dL\nTSH 3.2 mIU/L\nVitamin D 18 ng/mL'},
 {label:'Sample B — Apr 2026 (anonymized sample)',text:'Hemoglobin 11.9 g/dL\nWBC 7600 /cumm\nPlatelets 235000 /cumm\nFasting Glucose 104 mg/dL\nHbA1c 5.8 %\nCreatinine 0.85 mg/dL\nALT 31 U/L\nTotal Cholesterol 188 mg/dL\nLDL 112 mg/dL\nHDL 46 mg/dL\nTriglycerides 142 mg/dL\nTSH 2.8 mIU/L\nVitamin D 27 ng/mL'},
 {label:'Sample C — Jul 2026 (anonymized sample)',text:'Hemoglobin 12.6 g/dL\nWBC 7100 /cumm\nPlatelets 248000 /cumm\nFasting Glucose 96 mg/dL\nHbA1c 5.5 %\nCreatinine 0.8 mg/dL\nALT 27 U/L\nTotal Cholesterol 172 mg/dL\nLDL 96 mg/dL\nHDL 51 mg/dL\nTriglycerides 118 mg/dL\nTSH 2.4 mIU/L\nVitamin D 34 ng/mL'},
];
function trendSeries(key){return SAMPLES.map(s=>{const r=analyze(s.text).find(x=>x.key===key);return r?r.value:null;});}
function summaryText(results,lang){
  const hi=lang==='hi';
  const lines=[hi?'ReportLens saar (beemari ka nidaan NAHI)':'ReportLens summary (NOT a diagnosis)',''];
  for(const r of results) lines.push(`• ${r.name}: ${r.value} ${r.unit} [${r.status.toUpperCase()}] — ${hi?r.explainHi:r.explainEn}`);
  const qs=results.filter(r=>r.status!=='normal');
  if(qs.length){lines.push('',hi?'Doctor se poochhne wale sawaal:':'Questions to ask your doctor:');qs.forEach(r=>lines.push(`- ${hi?r.qHi:r.qEn}`));}
  lines.push('',hi?'Yeh sirf jaankari hai. Apni report doctor ko dikhayein.':'Information only. Show your report to your doctor.');
  return lines.join('\n');
}
if(typeof module!=='undefined') module.exports={TESTS,BY_KEY,parseReport,analyze,flag,SAMPLES,trendSeries,summaryText};

/* ---------- Browser UI ---------- */
if(typeof document!=='undefined'){
  const $=id=>document.getElementById(id); let lang='en', current=[];
  const L={en:{normal:'Normal',low:'Low',high:'High'},hi:{normal:'Saamaanya',low:'Kam',high:'Zyada'}};
  function render(results){
    current=results;
    const abnormal=results.filter(r=>r.status!=='normal').length;
    $('stats').textContent=results.length?`${results.length} values found · ${abnormal} outside usual range · ${results.length-abnormal} normal`:'';
    $('results').innerHTML=results.map(r=>`<article class="card ${r.status}">
      <div class="row"><h3>${r.name}</h3><span class="badge ${r.status}">${L[lang][r.status]}</span></div>
      <p class="val">${r.value} <small>${r.unit}</small> <span class="range">usual ${r.low}–${r.high===1000?'∞':r.high}</span></p>
      <div class="bar"><i style="left:${Math.max(0,Math.min(100,(r.value/((r.high===1000?80:r.high)*1.4))*100))}%"></i></div>
      <p>${lang==='hi'?r.explainHi:r.explainEn}</p></article>`).join('')
      || '<p class="empty">No known tests found. Try pasting lines like “Hemoglobin 12.4 g/dL”.</p>';
    const qs=results.filter(r=>r.status!=='normal');
    $('questions').innerHTML=qs.length?`<h2>${lang==='hi'?'Doctor se poochhein':'Ask your doctor'}</h2><ul>${qs.map(r=>`<li>${lang==='hi'?r.qHi:r.qEn}</li>`).join('')}</ul>`:'';
    drawTrend();
  }
  function drawTrend(){
    const key=$('trendKey').value, vals=trendSeries(key), def=BY_KEY[key];
    const c=$('trend'),ctx=c.getContext('2d');ctx.clearRect(0,0,c.width,c.height);
    if(vals.some(v=>v===null)){$('trendNote').textContent='No sample trend for this test.';return;} const max=Math.max(...vals,def.high)*1.15,min=0;
    const X=i=>50+i*(c.width-90)/(vals.length-1), Y=v=>c.height-35-(v-min)/(max-min)*(c.height-70);
    ctx.strokeStyle='#5fd38d';ctx.setLineDash([5,5]);ctx.beginPath();ctx.moveTo(40,Y(def.high));ctx.lineTo(c.width-20,Y(def.high));ctx.stroke();
    ctx.setLineDash([]);ctx.strokeStyle='#ffb627';ctx.lineWidth=3;ctx.beginPath();
    vals.forEach((v,i)=>i?ctx.lineTo(X(i),Y(v)):ctx.moveTo(X(i),Y(v)));ctx.stroke();
    ctx.fillStyle='#f4ede1';ctx.font='13px system-ui';
    vals.forEach((v,i)=>{ctx.beginPath();ctx.arc(X(i),Y(v),5,0,7);ctx.fill();ctx.fillText(String(v),X(i)-10,Y(v)-12);ctx.fillText(['Jan','Apr','Jul'][i],X(i)-10,c.height-12);});
    $('trendNote').textContent=`${def.aliases[0]} across 3 anonymized sample reports (labelled samples, not your data). Dashed = upper usual limit ${def.high} ${def.unit}.`;
  }
  document.addEventListener('DOMContentLoaded',()=>{
    $('trendKey').innerHTML=Object.values(BY_KEY).filter(d=>trendSeries(d.key).every(v=>v!==null)).map(d=>`<option value="${d.key}">${d.aliases[0]}</option>`).join('');
    $('trendKey').value='hemoglobin';
    $('sampleBtns').innerHTML=SAMPLES.map((s,i)=>`<button data-i="${i}">${s.label}</button>`).join('');
    $('sampleBtns').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$('input').value=SAMPLES[+b.dataset.i].text;render(analyze($('input').value));});
    $('analyze').onclick=()=>render(analyze($('input').value));
    $('lang').onclick=()=>{lang=lang==='en'?'hi':'en';$('lang').textContent=lang==='en'?'हिंदी में देखें':'View in English';render(current);};
    $('trendKey').onchange=drawTrend;
    $('export').onclick=()=>{if(!current.length){$('stats').textContent='Add a report first — nothing to export yet.';return;}const blob=new Blob([summaryText(current,lang)],{type:'text/plain'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='reportlens-summary.txt';a.click();};
    $('copy').onclick=async()=>{if(!current.length){$('stats').textContent='Add a report first — nothing to copy yet.';return;}try{await navigator.clipboard.writeText(summaryText(current,lang));$('copy').textContent='Copied ✓';}catch(e){$('copy').textContent='Copy blocked — use Export';}setTimeout(()=>$('copy').textContent='Copy summary',1500);};
    $('photo').onchange=async e=>{
      const f=e.target.files[0]; if(!f)return;
      $('ocrStatus').textContent='Reading photo with OCR (Tesseract.js)… first run downloads the engine.';
      try{
        if(!window.Tesseract) await new Promise((res,rej)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';s.onload=res;s.onerror=rej;document.head.appendChild(s);});
        const {data}=await Tesseract.recognize(f,'eng');
        $('input').value=data.text; render(analyze(data.text));
        $('ocrStatus').textContent='OCR done — please verify every value against your report before trusting flags.';
      }catch(err){ $('ocrStatus').textContent='OCR could not load (offline?). Paste the report text instead — that path always works.'; }
    };
    $('input').value=SAMPLES[0].text; render(analyze(SAMPLES[0].text));
  });
}
