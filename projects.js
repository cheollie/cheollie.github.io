(() => {
  'use strict';
  const projects = window.PORTFOLIO_PROJECTS;
  const catalog = document.querySelector('#catalog');
  const panel = document.querySelector('#project-panel');
  const viewer = document.querySelector('#image-viewer');
  const params = new URLSearchParams(location.search);
  const views = ['overview', 'design', 'engineering', 'all'];
  let view = views.includes(params.get('view')) ? params.get('view') : 'overview';
  let returnFocus;
  let filterView = view;
  const esc = value => String(value || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function description(p) {
    const link=p.descriptionLink;
    const text=esc(p.description);
    return link?.text && /^https:\/\//i.test(link.url || '') ? text.replace(esc(link.text),`<a href="${esc(link.url)}" target="_blank" rel="noopener noreferrer">${esc(link.text)}</a>`) : text;
  }
  function artifactIcon(label,href){
    const value=`${label} ${href}`.toLowerCase();
    let shape;
    if(value.includes('github.com/') || /^(code|repository|repo) /.test(value)) shape='<path fill="currentColor" stroke="none" d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.86c-2.78.6-3.37-1.18-3.37-1.18-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.89 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.64-1.34-2.22-.25-4.56-1.11-4.56-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.58 9.58 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.69-4.57 4.94.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2z"/>';
    else if(value.includes('devpost')) shape='<path d="M7 3h10l5 9-5 9H7L2 12Z"/><path d="M9 7h3a5 5 0 0 1 0 10H9Z"/>';
    else if(value.includes('figma')) shape='<g stroke="none"><path fill="currentColor" d="M12 2H8.5a3.5 3.5 0 0 0 0 7H12V2Zm0 7H8.5a3.5 3.5 0 0 0 0 7H12V9Zm0 7H8.5a3.5 3.5 0 1 0 3.5 3.5V16Zm0-14h3.5a3.5 3.5 0 0 1 0 7H12V2Z"/><circle fill="currentColor" cx="15.5" cy="12.5" r="3.5"/></g>';
    else if(value.includes('archive.org') || value.includes('wayback')) shape='<path d="m2 7 10-5 10 5ZM3 21h18M5 9v9m5-9v9m4-9v9m5-9v9"/>';
    else if(/pdf|download/.test(value)) shape='<path d="M14 2H5v20h14V7Z"/><path d="M14 2v5h5M8 13h8m-8 4h6"/>';
    else if(/video|youtube|demo/.test(value)) shape='<rect x="2" y="5" width="20" height="14" rx="3"/><path d="m10 9 5 3-5 3Z"/>';
    else shape='<path d="M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>';
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shape}</svg>`;
  }
  const artifacts = p => `<div class="artifact-links artifact-icons">${Object.entries(p.links).map(([label, href]) => `<a href="${esc(href)}" target="_blank" rel="noopener noreferrer" title="${esc(label)}" aria-label="${esc(label)} — ${esc(p.title)}">${artifactIcon(label,href)}</a>`).join('')}</div>`;
  const tags = p => `<div class="work-tags">${p.tags.slice(0,3).map(t => `<span>${esc(t)}</span>`).join('')}${(p.awards || []).map(a => `<span class="award-tag" title="${esc(a.detail)}" aria-label="Award: ${esc(a.label)}">🏆 ${esc(a.label)}</span>`).join('')}</div>`;
  function media(p) {
    if (p.images.length) return `<img src="${esc(p.coverImage || p.images[0])}" alt="${esc(p.title)} — project preview" loading="lazy" decoding="async">${p.previewLabel ? `<span class="media-caption">${esc(p.previewLabel)}</span>` : ''}`;
    if (p.video) return `<video src="${esc(p.video)}" muted playsinline preload="metadata" aria-label="${esc(p.title)} animation"></video><span class="media-caption">animation · open to play</span>`;
    return `<span class="text-preview"><small>${esc(p.context)}</small><strong>${esc(p.title)}</strong><small>project details ↗</small></span>`;
  }
  function card(p) {
    return `<article class="work-card" data-card-project="${esc(p.id)}" tabindex="0" aria-label="Explore ${esc(p.title)}"><button class="work-media" data-project="${p.id}" aria-label="Explore ${esc(p.title)}">${media(p)}</button><p class="work-context">${esc(p.context)} <span class="work-year">· ${esc(p.yearLabel || 'c. 2022–23')}</span></p><button class="work-title" data-project="${p.id}">${esc(p.title)}</button><p class="work-description">${description(p)}</p>${tags(p)}${artifacts(p)}</article>`;
  }
  const yearValue = p => {
    const m = String(p.yearLabel || '').match(/(20\d{2})(?:[–-](\d{4}|\d{2}))?/);
    return m ? Number(m[2] ? (m[2].length === 2 ? '20' + m[2] : m[2]) : m[1]) : 0;
  };
  const newestFirst = list => [...list].sort((a,b) => yearValue(b) - yearValue(a));
  const selected = (lens = view) => projects.filter(p => !p.hiddenFromAll && (p.display ? p.display.selectedViews.includes(lens) : p.featured)).sort((a,b) => (a.selectedOrder?.[lens] ?? 999) - (b.selectedOrder?.[lens] ?? 999));
  const inView = p => p.display ? p.display.views.includes(view) : !p.archiveOnly;
  function shelf(id, title, subtitle, items, large = false) {
    items = items.filter(p => !p.hiddenFromAll && inView(p));
    if (!large) items = newestFirst(items);
    if (!items.length) return '';
    return `<section class="portfolio-shelf"><div class="shelf-heading"><div><h2>${title}</h2><p>${subtitle}</p></div><div class="shelf-tools"><button class="view-shelf" data-filter="${id}">view all ↗</button><button data-scroll="-1" aria-label="Scroll ${title} left">←</button><button data-scroll="1" aria-label="Scroll ${title} right">→</button></div></div><div class="portfolio-row ${large ? 'featured' : ''}">${items.map(card).join('')}</div></section>`;
  }
  function filterItems(key) {
    if (key === 'selected') return selected(filterView);
    if (projects.some(p => p.shelves?.includes(key))) return projects.filter(p => p.shelves?.includes(key));
    if (key === 'personal') return projects.filter(p => p.group === 'personal' || (p.group === 'motion' && p.eng));
    if (key === 'selected-design') return selected('design');
    if (key === 'built') return projects.filter(p => p.eng && !p.featured && !['identity','art','competitions'].includes(p.group));
    if (key === 'creative') return projects.filter(p => ['identity','editorial','merch','art','motion','spaces'].includes(p.group));
    if (key === 'competition') return projects.filter(p => p.id === 'lyonctf' || p.group === 'competitions');
    if (key === 'interfaces') return projects.filter(p => p.design && ['hackathon','community','coursework'].includes(p.group));
    return projects.filter(p => p.group === key || p.sections?.includes(key));
  }
  function renderView() {
    document.querySelectorAll('[data-view]').forEach(a => a.setAttribute('aria-current', a.dataset.view === view ? 'page' : 'false'));
    document.querySelector('#work-count').textContent = projects.filter(p => !p.hiddenFromAll).length;
    if (view === 'all') { renderAll(); return; }
    if(view==='engineering'){renderEngineering();return;}
    if(view==='design'){renderDesign();return;}
    let output = shelf('selected', 'selected work', 'A few places to start.', selected(), true);
    if (view === 'overview') {
      output += shelf('products','products & interfaces','Interfaces, workflows, and the people they were made for.',filterItems('products'));
      output += shelf('brands','identities & campaigns','Visual systems for organizations and communities.',filterItems('brands'));
      output += shelf('print','print & physical objects','Editorial design, event materials, and merch.',filterItems('print'));
      output += shelf('play','interactive & playful','Games, tools, and small worlds.',filterItems('play'));
      output += shelf('studies','creative studies','Lettering, animation, and imagined spaces.',filterItems('studies'));
      output += shelf('technical','research & technical experiments','Exploring ideas through software and hardware.',filterItems('technical'));
    } else if (view === 'design') {
      output = shelf('selected-design','selected design','Product design, visual identities, and editorial work.',selected(),true);
      output += shelf('products','products & interfaces','From Figma explorations to working experiences.',filterItems('products'));
      output += shelf('brands','identities & campaigns','Visual systems for organizations and communities.',filterItems('brands'));
      output += shelf('print','print & physical objects','Editorial design, event materials, and merch.',filterItems('print'));
      output += shelf('motion','animation & 3D','Moving characters and interactive scenes.',filterItems('motion'));
      output += shelf('studies','art & spaces','Lettering, illustration, and imagined rooms.',filterItems('studies'));
    } else {
      output += shelf('hackathon-builds','hackathon builds','Short timelines, teams, and plenty of experiments.',filterItems('hackathon-builds'));
      output += shelf('personal-community','personal & community projects','Software made for myself and the people around me.',filterItems('personal-community'));
      output += shelf('research-coursework','coursework & research','Learning by building.',filterItems('research-coursework'));
    }
    const remaining=projects.filter(p=>p.display && inView(p) && !p.hiddenFromAll && !output.includes(`data-project="${p.id}"`));
    output += shelf('other','more work','More from this view.',remaining);
    catalog.innerHTML = output;
  }
  function renderDesign(){
    const categories={products:'UI / UX',brands:'branding & graphics',print:'print & merch',motion:'animation & 3D',studies:'art & spaces'};
    const category=p=>Object.keys(categories).find(key=>p.shelves?.includes(key)) || (p.group==='motion'?'motion':p.design && ['hackathon','community','personal','coursework'].includes(p.group)?'products':'studies');
    const rank=p=>Object.keys(categories).indexOf(category(p));
    const items=projects.filter(p=>!p.hiddenFromAll && inView(p)).sort((a,b)=>rank(a)-rank(b) || (a.selectedOrder?.design ?? 999)-(b.selectedOrder?.design ?? 999) || yearValue(b)-yearValue(a));
    let active='';
    catalog.innerHTML=`<div class="design-filters tech-pills" role="group" aria-label="Design disciplines"><button class="tech-pill" data-design-filter="" aria-pressed="true">everything</button>${Object.entries(categories).map(([key,label])=>`<button class="tech-pill" data-design-filter="${key}" aria-pressed="false">${label}</button>`).join('')}</div><p class="catalog-count" id="design-count" role="status"></p><div class="design-grid"></div>`;
    const update=()=>{
      const list=items.filter(p=>!active || category(p)===active);
      catalog.querySelector('.design-grid').innerHTML=list.map(card).join('');
      document.querySelector('#design-count').textContent=`${list.length} projects`;
      catalog.querySelectorAll('[data-design-filter]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.designFilter===active)));
    };
    catalog.querySelector('.design-filters').addEventListener('click',e=>{const button=e.target.closest('[data-design-filter]');if(button){active=active===button.dataset.designFilter?'':button.dataset.designFilter;update();}});update();
  }
  function renderEngineering(){
    const items=projects.filter(p=>!p.hiddenFromAll && inView(p)).sort((a,b)=>(a.display?.engineeringOrder ?? a.engineeringOrder ?? 999)-(b.display?.engineeringOrder ?? b.engineeringOrder ?? 999));
    const areas={health:'♡ health',bio:'⌘ bio ML',agents:'✧ AI & agents',web:'▣ web & apps',hardware:'▦ hardware',games:'◇ games'};
    const sources={hackathon:'hackathons',coursework:'school & research',community:'clubs',personal:'personal projects',competitions:'competitions'};
    let area='',source='',layout='grid';
    const pills=(values,kind)=>Object.entries(values).map(([key,label])=>`<button type="button" class="tech-pill ${kind==='area'?'category-'+key:''}" data-tech-${kind}="${esc(key)}" aria-pressed="false">${esc(label)}</button>`).join('');
    catalog.innerHTML=`<div class="tech-filter-bar"><div class="tech-pills" role="group" aria-label="Filter technical area">${pills(areas,'area')}</div><div class="tech-pills" role="group" aria-label="Filter project source">${pills(Object.fromEntries([...new Set(items.map(p=>p.group))].map(g=>[g,sources[g]||g])),'source')}<button type="button" id="tech-clear" class="tech-pill tech-clear" aria-label="Clear all engineering filters" disabled>× clear</button></div><input id="tech-search" type="search" placeholder="Find a project…" aria-label="Search technical projects"></div><div class="tech-results-toolbar"><p id="tech-count" class="catalog-count" role="status"></p><div class="tech-layout-switch" role="group" aria-label="Project layout"><button type="button" data-tech-layout="list" aria-pressed="false">list</button><button type="button" data-tech-layout="grid" aria-pressed="true">grid</button></div></div><div class="tech-list-heading" aria-hidden="true" hidden><span>#</span><span>project</span><span>area</span><span>links</span><span>year</span></div><div class="engineering-list tech-grid"></div>`;
    const search=document.querySelector('#tech-search');
    const update=()=>{
      const q=search.value.toLowerCase().trim();
      const list=items.filter(p=>(!area || p.engineeringCategories?.includes(area)) && (!source || p.group===source) && [p.title,p.description,...p.tags].join(' ').toLowerCase().includes(q));
      catalog.querySelector('.engineering-list').innerHTML=list.map((p,index)=>{
        const image=p.coverImage||p.images?.[0],selected=p.display?.selectedViews.includes('overview');
        return `<article class="tech-project ${selected?'engineering-selected':''}" data-card-project="${esc(p.id)}" tabindex="0" aria-label="Explore ${esc(p.title)}"><span class="tech-number">${index+1}</span><div class="tech-project-main">${image?`<button class="tech-thumb" data-project="${esc(p.id)}" aria-label="Explore ${esc(p.title)}"><img src="${esc(image)}" alt="" loading="lazy" decoding="async"></button>`:'<span class="tech-thumb tech-thumb-empty" aria-hidden="true">⌘</span>'}<div class="tech-project-copy"><button class="work-title" data-project="${esc(p.id)}">${esc(p.title)}</button><p class="tech-context">${esc(p.context)}</p><p class="work-description">${description(p)}</p></div></div><div class="engineering-categories">${(p.engineeringCategories||['web']).map(k=>`<span class="category-${esc(k)}">${esc(areas[k]||'')}</span>`).join('')}</div><div class="tech-year-links"><div class="tech-project-links">${artifacts(p)}</div><span class="tech-year">${esc(p.yearLabel)}</span></div></article>`;
      }).join('') || '<p class="empty-catalog">No projects match these filters.</p>';
      document.querySelector('#tech-count').textContent=`${list.length} projects`;
      catalog.querySelectorAll('[data-tech-area]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.techArea===area)));
      catalog.querySelectorAll('[data-tech-source]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.techSource===source)));
      document.querySelector('#tech-clear').disabled=!(area||source||q);
    };
    catalog.querySelector('.tech-filter-bar').addEventListener('click',e=>{
      const button=e.target.closest('button');if(!button)return;
      if(button.hasAttribute('data-tech-area'))area=area===button.dataset.techArea?'':button.dataset.techArea;
      if(button.hasAttribute('data-tech-source'))source=source===button.dataset.techSource?'':button.dataset.techSource;
      if(button.id==='tech-clear'){area='';source='';search.value='';}update();
    });
    catalog.querySelector('.tech-layout-switch').addEventListener('click',e=>{
      const button=e.target.closest('[data-tech-layout]');if(!button)return;
      layout=button.dataset.techLayout;
      catalog.querySelector('.engineering-list').classList.toggle('tech-grid',layout==='grid');
      catalog.querySelector('.tech-list-heading').hidden=layout==='grid';
      catalog.querySelectorAll('[data-tech-layout]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.techLayout===layout)));
    });
    search.addEventListener('input',update);update();
  }
  function renderAll(preset = '') {
    const groups = [...new Set(projects.map(p => p.group))];
    const tagList = [...new Set(projects.flatMap(p => p.tags))].sort();
    catalog.innerHTML = `<h2 class="catalog-label">the whole collection</h2><div class="catalog-shortcuts" aria-label="Browse disciplines"><button data-quick-tag="">everything</button><button data-quick-tag="calligraphy">calligraphy</button><button data-quick-tag="architecture">architecture</button><button data-quick-tag="graphic design">graphics</button><button data-quick-tag="editorial design">editorial</button><button data-quick-tag="UI design">interfaces</button></div><div class="catalog-controls"><input type="search" id="project-search" aria-label="Search projects" placeholder="Search projects, skills, or organizations…"><select id="context-filter" aria-label="Filter by context"><option value="">all contexts</option>${groups.map(g => `<option value="${g}">${g}</option>`).join('')}</select><select id="tag-filter" aria-label="Filter by skill"><option value="">all disciplines</option>${tagList.map(t => `<option>${esc(t)}</option>`).join('')}</select><select id="artifact-filter" aria-label="Filter by artifact"><option value="">all artifacts</option><option value="Figma">Figma</option><option value="code">code</option><option value="Devpost">Devpost</option><option value="video">video</option><option value="PDF">PDF</option></select></div><p class="catalog-count" role="status" id="result-count"></p><div class="catalog-grid" id="all-grid"></div>`;
    const categories = {products:'products & interfaces',brands:'identities & campaigns',print:'print & physical objects',play:'interactive & playful',studies:'creative studies',technical:'research & technical experiments'};
    catalog.querySelector('.catalog-controls').insertAdjacentHTML('beforeend',`<select id="shelf-filter" aria-label="Filter by collection category"><option value="">all categories</option>${Object.entries(categories).map(([id,title]) => `<option value="${id}">${title}</option>`).join('')}</select>`);
    if (categories[preset]) document.querySelector('#shelf-filter').value = preset;
    if (groups.includes(preset)) document.querySelector('#context-filter').value = preset;
    const update = () => {
      const q = document.querySelector('#project-search').value.toLowerCase().trim();
      const group = document.querySelector('#context-filter').value;
      const tag = document.querySelector('#tag-filter').value;
      const artifact = document.querySelector('#artifact-filter').value;
      const category = document.querySelector('#shelf-filter').value;
      const presetItems = preset ? filterItems(preset) : projects;
      const list = presetItems.filter(p => !p.hiddenFromAll && (!category || p.shelves?.includes(category)) && (!q || [p.title,p.description,p.context,p.yearLabel,...p.tags,...(p.collectionSections || []).map(part => part.title),...(p.technologies || []),...(p.sourceFiles || [])].join(' ').toLowerCase().includes(q)) && (!group || p.group === group) && (!tag || p.tags.includes(tag)) && (!artifact || (artifact === 'video' ? p.video || p.collectionSections?.some(part => part.video) : p.links[artifact] || p.collectionSections?.some(part => part.links?.[artifact]))));
      catalog.querySelectorAll('[data-quick-tag]').forEach(b => b.setAttribute('aria-pressed',String(b.dataset.quickTag === tag)));
      document.querySelector('#result-count').textContent = `${list.length} ${list.length === 1 ? 'project' : 'projects'}`;
      document.querySelector('#all-grid').innerHTML = list.length ? newestFirst(list).map(card).join('') : '<p class="empty-catalog">No matches yet. <button id="reset-filters">Clear filters</button></p>';
    };
    catalog.querySelectorAll('input,select').forEach(el => el.addEventListener('input',update));
    update();
  }
  const galleries = new Map();
  const galleryCache = new Map();
  let nextGallery = 0;
  let activeGallery, imageIndex = 0;
  function registerGallery(items, title) {
    const key = JSON.stringify([title,items]);
    if (galleryCache.has(key)) return galleryCache.get(key);
    const id = String(++nextGallery);
    galleries.set(id,{items,title});galleryCache.set(key,id);
    return id;
  }
  function bento(id) {
    const group = galleries.get(id);
    if (!group?.items.length) return '';
    const count = group.items.length;
    return `<div class="photo-bento" data-count="${Math.min(count,5)}">${group.items.slice(0,5).map((item,i) => `<button class="bento-tile" data-gallery="${id}" data-image-index="${i}" data-enlarge="${esc(item.src)}" ${item.theme ? `data-image-theme="${esc(item.theme)}"` : ''} aria-label="${i === 4 && count > 5 ? `View all ${count} images` : `View ${esc(item.caption)}`}"><img src="${esc(item.src)}" alt="${esc(item.caption)}" loading="lazy" decoding="async">${i === 4 && count > 5 ? `<span class="bento-more">view all ${count}<span>+${count-5} more</span></span>` : ''}</button>`).join('')}</div><button class="gallery-open" data-gallery="${id}" data-image-index="0">${count === 1 ? 'view image' : `view all ${count} images`} ↗</button>`;
  }
  function projectGallery(p) {
    const parts = p.collectionSections || (p.postGalleries?.length ? [...p.postGalleries.map(post => ({...post,links:{'published post':post.url}})),{title:'More campaign work',images:p.images,imageLabels:p.imageLabels}] : [{title:p.title,images:p.images,imageLabels:p.imageLabels,imageThemes:p.imageThemes}]);
    const buckets = parts.map(part => ({...part,items:(part.images || []).filter(src => p.images.includes(src) || p.postGalleries?.some(post => post.images.includes(src))).map(src => {
      const i=part.images.indexOf(src),label=part.imageLabels?.[i];
      return {src,caption:label && !/^Project gallery$|gallery \d+/i.test(label) ? `${part.title} · ${label}` : `${part.title} · image ${i+1}`,theme:part.imageThemes?.[i] || ''};
    })}));
    const extra = p.images.filter(src => !buckets.some(bucket => bucket.items.some(item => item.src === src)));
    if(extra.length) buckets.push({title:'More work',items:extra.map((src,i)=>({src,caption:`${p.title} · image ${i+1}`,theme:''}))});
    const all=[...new Map(buckets.flatMap(part=>part.items).map(item=>[item.src,item])).values()];
    const allId=registerGallery(all,p.title);
    const tabs=buckets.filter(part=>part.items.length).map(part=>({id:registerGallery(part.items,part.title),title:part.title,links:part.links}));
    const videos=[...new Set([p.video,...parts.map(part=>part.video)].filter(Boolean))];
    return `<section class="project-photos" aria-label="Project gallery">${tabs.length>1 ? `<div class="photo-tabs" role="group" aria-label="Photo categories"><button data-photo-tab="${allId}" aria-pressed="true">all <span>${all.length}</span></button>${tabs.map(tab=>`<button data-photo-tab="${tab.id}" aria-pressed="false">${esc(tab.title)}</button>`).join('')}</div>` : ''}<div class="photo-preview">${bento(allId)}</div>${tabs.some(tab=>Object.keys(tab.links || {}).length) ? `<div class="artifact-links">${tabs.map(tab=>Object.entries(tab.links || {}).map(([label,url])=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(tab.title)} · ${esc(label)} ↗</a>`).join('')).join('')}</div>` : ''}${videos.map(src=>`<video class="gallery-video" controls playsinline preload="none" src="${esc(src)}"></video>`).join('')}</section>`;
  }
  function showImage(index) {
    const group=galleries.get(activeGallery);if(!group?.items.length)return;
    imageIndex=(index+group.items.length)%group.items.length;
    const item=group.items[imageIndex],img=document.querySelector('#full-image');
    viewer.classList.remove('is-zoomed');viewer.dataset.theme=item.theme;
    document.querySelector('#gallery-zoom').setAttribute('aria-pressed','false');
    img.src=item.src;img.alt=item.caption;
    document.querySelector('#gallery-caption').textContent=item.caption;
    document.querySelector('#gallery-count').textContent=`${imageIndex+1} / ${group.items.length}`;
    for(const button of viewer.querySelectorAll('[data-thumb]'))button.setAttribute('aria-current',String(Number(button.dataset.thumb)===imageIndex));
    viewer.querySelector(`[data-thumb="${imageIndex}"]`)?.scrollIntoView?.({block:'nearest',inline:'nearest'});
    document.querySelector('#gallery-prev').disabled=group.items.length<2;
    document.querySelector('#gallery-next').disabled=group.items.length<2;
  }
  function openGallery(id,index) {
    const group=galleries.get(id);if(!group?.items.length)return;
    activeGallery=id;
    document.querySelector('#gallery-thumbnails').innerHTML=group.items.map((item,i)=>`<button data-thumb="${i}" aria-label="Image ${i+1}: ${esc(item.caption)}" data-image-theme="${esc(item.theme)}"><img src="${esc(item.src)}" alt="" loading="lazy"></button>`).join('');
    if(!viewer.open)viewer.showModal();
    showImage(index);
    document.querySelector('#close-image').focus();
  }
  function linkedProblem(text, link) {
    const copy = esc(text);
    if (!link?.label || !/^https:\/\//i.test(link.url)) return copy;
    const label = esc(link.label);
    return copy.replace(label, () => `<a class="case-reference" href="${esc(link.url)}" target="_blank" rel="noopener noreferrer">${label}</a>`);
  }
  function caseText(p) {
    const section = (title, text) => text ? `<h3>${esc(title)}</h3><p>${esc(text)}</p>` : '';
    const paragraphs = (p.detail || '').split(/\r?\n\s*\r?\n/);
    if (!p.caseStudy || paragraphs.length < 3) {
      return section('my contribution', p.role) + section('about the project', p.detail);
    }
    const [problem, approach, outcome, ...next] = paragraphs;
    const [intro, method] = p.caseHeadings || ['the problem', 'how it works'];
    if (p.features?.length) {
      return `<h3>${esc(intro)}</h3><ul class="case-features">${p.features.map(([label, text]) =>
        `<li><strong>${esc(label)}</strong> ${esc(text)}</li>`).join('')}</ul>`
        + `<h3>${esc(method)}</h3><p>${linkedProblem(problem, p.problemLink)}</p><p>${esc(p.role)}</p><p>${esc(approach)}</p>`
        + (p.sections || []).map(s => `<h3>${esc(s.title)}</h3>${s.paragraphs.map(t => `<p>${esc(t)}</p>`).join('')}`).join('')
        + section(p.outcomeTitle || 'Results', outcome)
        + section('Where I’d take it next', next.join(' '))
        + (p.footnote ? `<aside class="case-footnote">${esc(p.footnote)}</aside>` : '');
    }
    return section(intro, problem) + `<p>${esc(p.role)}</p>`
      + section(method, approach) + `<p>${esc(outcome)}</p>`
      + section('where I’d take it next', next.join(' '));
  }
  function caseMetrics(p) {
    if (!p.metrics?.length) return '';
    return `<dl class="case-metrics">${p.metrics.map(m =>
      `<div><dt>${esc(m.label)}</dt><dd>${esc(m.value)}</dd></div>`
    ).join('')}</dl>`;
  }
  function detail(p, fullPage = false) {
    const gallery = projectGallery(p);
    const scenes = (p.embeds || []).map(scene => `<section class="project-scene"><h3>${esc(scene.title)}</h3><iframe src="${esc(scene.url)}" title="${esc(scene.title)}" loading="lazy" allow="fullscreen" referrerpolicy="strict-origin-when-cross-origin"></iframe></section>`).join('');
    const related = (p.relatedWork || []).filter(item => projects.some(project => project.id === item.id));
    return `<div class="panel-body${p.caseStudy ? ' case-story' : ''}"><p class="work-context">${esc(p.context)} <span class="work-year">· ${esc(p.yearLabel || '')}</span></p><h2 id="panel-title">${esc(p.title)}</h2><p class="panel-description">${description(p)}</p>${caseMetrics(p)}${p.caseStudy ? '' : tags(p)}${artifacts(p)}${scenes}${gallery}${caseText(p)}${p.technologies?.length ? `<h3>built with</h3><p>${p.technologies.map(esc).join(' · ')}</p>` : ''}${p.references && !p.postGalleries ? `<h3>published posts</h3><div class="artifact-links">${Object.entries(p.references).map(([label,url]) => `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a>`).join('')}</div>` : ''}${related.length ? `<h3>related work</h3><div class="artifact-links">${related.map(item => `<button data-project="${esc(item.id)}">${esc(item.label)} ↗</button>`).join('')}</div>` : ''}${!fullPage ? `<a class="panel-case-link" href="?view=${view}&case=${p.id}">open project page ↗</a>` : ''}</div>`;
  }
  function openProject(id, updateURL = true) {
    let p = projects.find(p => p.id === id); if (!p) return;
    p = projects.find(project => project.id === p.groupedInto) || p;
    id = p.id;
    returnFocus = document.activeElement;
    document.querySelector('#panel-content').innerHTML = detail(p);
    panel.scrollTop = 0;
    if (!panel.open) panel.showModal();
    document.querySelector('#close-panel').focus();
    if (updateURL) { const url=new URL(location.href);url.searchParams.set('project',id);history.pushState({},'',url); }
  }
  function closeProject() {
    panel.querySelectorAll('video').forEach(v => v.pause());
    panel.close();
    const url=new URL(location.href);url.searchParams.delete('project');history.replaceState({},'',url);
    if (returnFocus?.isConnected) returnFocus.focus();
  }
  document.querySelector('#close-panel').addEventListener('click',closeProject);
  panel.addEventListener('close', () => { document.querySelector('#panel-content').innerHTML = ''; });
  panel.addEventListener('cancel',e => {e.preventDefault();closeProject();});
  panel.addEventListener('click',e => {if(e.target === panel && e.clientX < panel.getBoundingClientRect().left) closeProject();});
  document.querySelector('#close-image').addEventListener('click',() => viewer.close());
  document.querySelector('#gallery-prev').addEventListener('click',()=>showImage(imageIndex-1));
  document.querySelector('#gallery-next').addEventListener('click',()=>showImage(imageIndex+1));
  document.querySelector('#gallery-zoom').addEventListener('click',()=>{const zoomed=viewer.classList.toggle('is-zoomed');document.querySelector('#gallery-zoom').setAttribute('aria-pressed',String(zoomed));});
  document.addEventListener('keydown',e=>{if(!viewer.open)return;if(e.key==='ArrowLeft' || e.key==='ArrowRight'){e.preventDefault();showImage(imageIndex+(e.key==='ArrowLeft'?-1:1));}});
  let touchStart;
  const stage=document.querySelector('.gallery-stage');
  stage.addEventListener('touchstart',e=>{touchStart=e.touches.length===1 ? {x:e.touches[0].clientX,y:e.touches[0].clientY} : null;},{passive:true});
  stage.addEventListener('touchend',e=>{if(!touchStart || viewer.classList.contains('is-zoomed'))return;const dx=e.changedTouches[0].clientX-touchStart.x,dy=e.changedTouches[0].clientY-touchStart.y;if(Math.abs(dx)>50 && Math.abs(dx)>Math.abs(dy)*1.5)showImage(imageIndex+(dx<0?1:-1));touchStart=null;},{passive:true});
  viewer.addEventListener('close',()=>{document.querySelector('#full-image').removeAttribute('src');document.querySelector('#gallery-thumbnails').innerHTML='';activeGallery=null;});

  document.addEventListener('error',e => {
    if(e.target.tagName !== 'IMG') return;
    const preview=e.target.closest('.work-media');
    if(preview) {
      const p=projects.find(p=>p.id===preview.dataset.project);
      if(p) preview.innerHTML=`<span class="text-preview"><small>${esc(p.context)}</small><strong>${esc(p.title)}</strong><small>project details ↗</small></span>`;
    }
  },true);
  document.addEventListener('click',e => {
    const photoTab=e.target.closest('[data-photo-tab]'); if(photoTab) {const section=photoTab.closest('.project-photos');section.querySelectorAll('[data-photo-tab]').forEach(button=>button.setAttribute('aria-pressed',String(button===photoTab)));section.querySelector('.photo-preview').innerHTML=bento(photoTab.dataset.photoTab);return;}
    const project=e.target.closest('[data-project]');
    const card=e.target.closest('[data-card-project]');
    if(project) openProject(project.dataset.project);
    else if(card && !e.target.closest('a,button,input,select,textarea') && !window.getSelection?.()?.toString()) openProject(card.dataset.cardProject);
    const galleryButton=e.target.closest('[data-gallery]'); if(galleryButton) openGallery(galleryButton.dataset.gallery,Number(galleryButton.dataset.imageIndex || 0));
    const thumb=e.target.closest('[data-thumb]'); if(thumb) showImage(Number(thumb.dataset.thumb));
    const scroll=e.target.closest('[data-scroll]'); if(scroll) scroll.closest('.portfolio-shelf').querySelector('.portfolio-row').scrollBy({left:Number(scroll.dataset.scroll)*500,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    const quick=e.target.closest('[data-quick-tag]'); if(quick) {const select=document.querySelector('#tag-filter');select.value=quick.dataset.quickTag;select.dispatchEvent(new Event('input'));}
    const filter=e.target.closest('[data-filter]'); if(filter) {filterView=view;view='all';const url=new URL(location.href);url.search='?view=all';history.pushState({},'',url);renderView();renderAll(filter.dataset.filter);}
    const tab=e.target.closest('[data-view]'); if(tab) {e.preventDefault();view=tab.dataset.view;history.pushState({},'',`?view=${view}`);renderView();}
    if(e.target.id === 'reset-filters') renderAll();
  });
  document.addEventListener('keydown',e=>{
    if((e.key==='Enter' || e.key===' ') && e.target.matches('[data-card-project]')){e.preventDefault();openProject(e.target.dataset.cardProject);}
  });
  function route() {
    const query=new URLSearchParams(location.search);
    view=views.includes(query.get('view'))?query.get('view'):'overview';
    let p=projects.find(p=>p.id===query.get('case'));
    p=projects.find(project=>project.id===p?.groupedInto) || p;
    document.querySelector('.portfolio-tabs').hidden=!!p;
    document.querySelector('.portfolio-intro').hidden=!!p;
    if(p){catalog.innerHTML=`<article class="case-reading"><a class="case-back" href="?view=${view}">← back to projects</a>${detail(p,true)}</article>`;document.title=`${p.title} · cheollie`;}
    else {renderView();document.title='Projects · cheollie';}
    if(query.has('project')) openProject(query.get('project'),false);else if(panel.open) panel.close();
  }
  addEventListener('popstate',route);
  route();
})();
