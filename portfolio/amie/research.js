(() => {
  const api=window.PORTFOLIO_API_URL.replace(/\/$/,'');
  const esc=value=>String(value||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const safe=url=>{if(typeof url!=='string')return '';if(url.startsWith('assets/projects/'))return `${api}/${url}`;try{const parsed=new URL(url);return parsed.protocol==='https:'?parsed.href:'';}catch{return '';}};
  const links=value=>`<div class="evidence-links">${Object.entries(value||{}).map(([label,url])=>safe(url)?`<a href="${esc(safe(url))}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a>`:'').join('')}</div>`;
  function amieReference(area,paragraph){
    const text=esc(paragraph);
    const phrase={'post-training':'ResidencyRL','agents':'AMIE Video','multimodal':'AMIE’s real-time video work','evaluation':'ResidencyRL','clinical':'AMIE’s work on prospective evidence'}[area.id];
    return text.replace(esc(phrase),`<a href="${esc(safe(area.source))}" title="${esc(area.sourceTitle)}" target="_blank" rel="noopener noreferrer">${esc(phrase)}</a>`);
  }
  const projectLink=p=>`<a aria-haspopup="dialog" href="#project-${esc(p.id)}">${esc(p.title)} ↗</a>`;
  const figure=(src,alt)=>safe(src)?`<a class="visual" href="${esc(safe(src))}" target="_blank" rel="noopener noreferrer"><img src="${esc(safe(src))}" alt="${esc(alt)}"></a>`:'';
  const skills=p=>p.skills?`<p class="skills">${esc(p.skills)}</p>`:'';
  const context=(p,timeline=false)=>{
    const event=p.context.replace(/ · [0-9]{4}$/,'');
    if(!p.award)return esc(timeline?event:p.context);
    const year=timeline?'':p.context.match(/[0-9]{4}$/)?.[0] || '';
    return `${esc(year)} <span class="award">🏆 ${esc(event)}&nbsp;· ${esc(p.award)}</span>`
      +(p.medal?` <span class="award">🥉 ${esc(p.medal)}</span>`:'');
  };
  const card=(p,featured)=>`<article class="selected-item${featured?' featured':''}">
    ${safe(p.image)?`<span class="thumb"><img src="${esc(safe(p.image))}" alt=""></span>`:""}<h3>${projectLink(p)}</h3><p class="project-context">${context(p)}</p>
    <p>${esc(p.summary || p.description)}</p>${skills(p)}${links(p.links)}</article>`;
  const miniCard=p=>`<a class="mini-card" href="#project-${esc(p.id)}" aria-haspopup="dialog">
    <strong>${esc(p.title)}</strong><small>${context(p)}</small>
    <span aria-hidden="true">↗</span></a>`;
  function linkedProblem(text, link) {
    const copy = esc(text);
    if (!link?.label || !/^https:\/\//i.test(link.url)) return copy;
    const label = esc(link.label);
    return copy.replace(label, () => `<a class="case-reference" href="${esc(link.url)}" target="_blank" rel="noopener noreferrer">${label}</a>`);
  }
  const details=p=>`
    <h2 id="panel-title">${esc(p.title)}</h2>
    <p class="project-context">${context(p)}</p>
    <p>${esc(p.overview || p.summary || p.description)}</p>
    ${p.metrics?.length?`<dl class="research-metrics">${p.metrics.map(m=>`<div><dt>${esc(m.label)}</dt><dd>${esc(m.value)}</dd></div>`).join('')}</dl>`:''}
    ${skills(p)}${links(p.links)}
    ${figure(p.image,p.imageCaption || p.title)}
    ${safe(p.video)?`<video controls preload="none" src="${esc(safe(p.video))}"></video>`:''}
    ${p.features?.length?`<h3>${esc(p.featureTitle)}</h3><ul class="case-features">${p.features.map(([label,text])=>`<li><strong>${esc(label)}</strong> ${esc(text)}</li>`).join('')}</ul>`:''}
    ${p.contribution?`<h3>${esc(p.methodTitle || 'How it works')}</h3>${p.problem?`<p>${linkedProblem(p.problem,p.problemLink)}</p>`:''}<p>${esc(p.contribution)}</p>${p.method?`<p>${esc(p.method)}</p>`:''}`:''}
    ${(p.sections||[]).map(s=>`<h3>${esc(s.title)}</h3>${s.paragraphs.map(t=>`<p>${esc(t)}</p>`).join('')}`).join('')}
    ${p.result?`<h3>${esc(p.outcomeTitle || 'Results')}</h3><p>${esc(p.result)}</p>`:''}
    ${p.scores?`<table><caption>Four-fold mean MRRMSE · lower is better</caption><thead><tr><th>Method</th><th>Score</th></tr></thead><tbody>${p.scores.map(row=>`<tr><th scope="row">${esc(row[0])}</th><td>${esc(row[1])}</td></tr>`).join('')}</tbody></table>`:''}
    ${(p.figures||[]).map(f=>figure(f.src,f.caption)).join('')}
    ${p.vision?`<h3>Where I’d take it next</h3><p>${esc(p.vision)}</p>`:''}
    ${p.footnote?`<aside class="case-footnote">${esc(p.footnote)}</aside>`:''}`;
  function bindPanel(projects){
    const panel=document.querySelector('#project-panel');
    const expand=document.querySelector('#expand');
    let previousHash='',returnFocus;
    const setExpanded=on=>{
      panel.classList.toggle('expanded',on);
      expand.textContent=on?'side view ↘':'full view ↗';
      expand.setAttribute('aria-pressed',String(on));
    };
    expand.onclick=()=>setExpanded(!panel.classList.contains('expanded'));
    const dismiss=()=>{
      if(history.state?.amiePanel) history.back();
      else {
        history.replaceState(null,'',location.pathname+location.search+previousHash);
        panel.close();
      }
    };
    panel.querySelector('#dismiss').onclick=dismiss;
    panel.oncancel=e=>{e.preventDefault();dismiss();};
    panel.onclick=e=>{if(e.target===panel && e.clientX<panel.getBoundingClientRect().left)dismiss();};
    panel.onclose=()=>{
      document.querySelector('#project-detail').replaceChildren();
      returnFocus?.focus({preventScroll:true});
    };
    function reveal(){
      const p=projects.get(location.hash.slice('#project-'.length));
      if(!location.hash.startsWith('#project-') || !p){
        previousHash=location.hash;
        if(panel.open)panel.close();
        return;
      }
      setExpanded(false);
      document.querySelector('#project-detail').innerHTML=details(p);
      if(!panel.open)panel.showModal();
      panel.scrollTop=0;
    }
    document.querySelector('#research-main').addEventListener('click',e=>{
      const link=e.target.closest('a[href^="#project-"]');
      if(!link || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)return;
      e.preventDefault();
      returnFocus=link;
      history.pushState({amiePanel:true},'',link.hash);
      reveal();
    });
    addEventListener('hashchange',reveal);
    reveal();
    if(previousHash)document.getElementById(previousHash.slice(1))?.scrollIntoView();
  }
  function render(data){
    const resume=document.querySelector('#research-resume');
    if(safe(data.resume)){
      resume.href=safe(data.resume);
      resume.hidden=false;
    }
    const projects=new Map([...data.timeline,...data.projects,...data.supporting].map(p=>[p.id,p]));
    const featured=new Set(data.featured || data.selected);
    document.querySelector('#selected-work').innerHTML=data.selected.filter(id=>projects.has(id)).map(id=>card(projects.get(id),featured.has(id))).join('');
    document.querySelector('#project-journey').innerHTML=data.timeline.map(p=>`
      <a class="journey-card" href="#project-${esc(p.id)}"><span>${esc(p.year)}</span>
      <strong>${esc(p.title)}</strong><small>${context(p,true)}</small>${esc(p.description)}${safe(p.image)?`<img src="${esc(safe(p.image))}" alt="" loading="lazy">`:''}</a>`).join('');
    let rank=0;
    document.querySelector('#research-work').innerHTML=data.areas.map(a=>{
      const related=[...a.projects.map(id=>projects.get(id)),...data.supporting.filter(p=>p.area===a.id)]
        .filter(Boolean).sort((x,y)=>data.selected.includes(y.id)-data.selected.includes(x.id));
      return `<section class="amie-area" id="${esc(a.id)}">
        <h3>${a.id==='clinical'?'Other · ':`<span>0${++rank}</span>`}${esc(a.title)}</h3>
        <div><p>${amieReference(a,a.amie)}</p><p>${amieReference(a,a.fit)}</p>
        ${a.experience?`<p>${esc(a.experience).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>')}</p>`:""}
        ${related.length?`<div class="related">${related.map(miniCard).join('')}</div>`:''}
        </div></section>`;
    }).join('');
    bindPanel(projects);
  }
  async function load(){
    try{
      const response=await fetch(`${api}/research/amie`);
      if(!response.ok)throw Error('unavailable');
      render(await response.json());
    }catch(error){
      console.error(error);
      document.querySelector('#research-work').innerHTML='<p>Projects couldn’t load. <button type="button" id="research-retry">Try again</button></p>';
      document.querySelector('#research-retry').onclick=load;
    }
  }
  load();
})();
