(() => {
  const api=window.PORTFOLIO_API_URL.replace(/\/$/,'');
  const esc=value=>String(value||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const safe=url=>{if(typeof url!=='string')return '';if(url.startsWith('assets/projects/'))return `${api}/${url}`;try{const parsed=new URL(url);return parsed.protocol==='https:'?parsed.href:'';}catch{return '';}};
  const links=value=>`<div class="evidence-links">${Object.entries(value||{}).map(([label,url])=>safe(url)?`<a href="${esc(safe(url))}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a>`:'').join('')}</div>`;
  function amieReference(area){
    const text=esc(area.amie);
    const phrase={'post-training':'ResidencyRL','agents':'AMIE Video','multimodal':'AMIE’s real-time video work','evaluation':'ResidencyRL','clinical':'AMIE’s work on prospective evidence'}[area.id];
    return text.replace(esc(phrase),`<a href="${esc(safe(area.source))}" title="${esc(area.sourceTitle)}" target="_blank" rel="noopener noreferrer">${esc(phrase)}</a>`);
  }
  async function load(){
    const target=document.querySelector('#research-work');
    try{
      const response=await fetch(`${api}/research/amie`);if(!response.ok)throw Error('unavailable');const data=await response.json();
      const journey=document.querySelector('#project-journey');
      journey.innerHTML=data.timeline.map((p,index)=>`<button class="journey-card" data-journey="${index}" aria-label="${esc(p.year)}: explore ${esc(p.title)}"><span class="journey-year">${esc(p.year)}</span><span class="journey-dot" aria-hidden="true"></span>${safe(p.image)?`<img src="${esc(safe(p.image))}" alt="" loading="lazy">`:'<span class="journey-no-image" aria-hidden="true">'+esc(p.year)+'</span>'}<strong>${esc(p.title)}</strong><span class="journey-description">${esc(p.description)}</span></button>`).join('');
      const dialog=document.querySelector('#journey-dialog');let journeyTrigger;
      journey.addEventListener('click',e=>{const button=e.target.closest('[data-journey]');if(!button)return;journeyTrigger=button;const p=data.timeline[Number(button.dataset.journey)];document.querySelector('#journey-detail').innerHTML=`<p class="project-context">${esc(p.year)}</p><h2 id="journey-dialog-title">${esc(p.title)}</h2>${safe(p.image)?`<img src="${esc(safe(p.image))}" alt="${esc(p.title)} project preview">`:''}<p>${esc(p.description)}</p>${links(p.links)}`;dialog.showModal();});
      dialog.querySelector('.journey-close').addEventListener('click',()=>dialog.close());
      dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
      dialog.addEventListener('close',()=>journeyTrigger?.focus());
      const projectById=new Map(data.projects.map(p=>[p.id,p]));
      const evidence=p=>`<article class="area-project"><div class="area-project-copy"><p class="project-context">${esc(p.context)}</p><h3>${esc(p.title)}</h3><p>${esc(p.built)}</p>${links(p.links)}<details class="project-depth"><summary>Scope &amp; limitations</summary><p class="project-status">${esc(p.status)}</p></details></div>${safe(p.image)?`<figure><a href="${esc(safe(p.image))}" target="_blank" rel="noopener noreferrer" aria-label="Open ${esc(p.title)} project visual"><img src="${esc(safe(p.image))}" alt="${esc(p.title)} — original project visual" loading="lazy"></a><figcaption>view full size ↗</figcaption>${safe(p.video)?`<video controls preload="none" src="${esc(safe(p.video))}" aria-label="Original project demo"></video>`:''}</figure>`:''}</article>`;
      target.innerHTML=data.areas.map((area,index)=>`<section class="amie-area" id="${esc(area.id)}"><header class="area-heading"><h2>${esc(area.title)}</h2><p class="area-interest">${esc(area.fit)}</p><p class="amie-context">${amieReference(area)}</p></header><div class="area-evidence">${area.projects.map(id=>projectById.get(id)).filter(Boolean).map(evidence).join('')}</div>${area.support?data.secondary.filter(p=>p.title===area.support).map(p=>`<article class="supporting-evidence"><h3>${esc(p.title)}</h3><p>${esc(p.description)}</p>${links(p.links)}</article>`).join(''):''}<p class="area-question">${esc(area.next)}</p></section>`).join('');
    }catch{target.innerHTML='<p>Project evidence is temporarily unavailable. <button type="button" id="research-retry">Try again</button> or <a href="mailto:chelsea7wong@gmail.com">email me for the project materials</a>.</p>';document.querySelector('#research-retry').addEventListener('click',load);}
  }
  load();
})();
