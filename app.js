(() => {
  const data = Array.isArray(window.ACHIEVEMENTS) ? window.ACHIEVEMENTS : [];
  const state = { year:'all', direction:'all', level:'all', search:'', sort:'year-desc', limit:24 };
  const cards = document.getElementById('cards');
  const emptyState = document.getElementById('emptyState');
  const loadMoreBtn = document.getElementById('loadMoreBtn');
  const visibleCount = document.getElementById('visibleCount');
  const activeFilters = document.getElementById('activeFilters');
  const searchInput = document.getElementById('searchInput');
  const sortSelect = document.getElementById('sortSelect');
  const resetBtn = document.getElementById('resetBtn');


  const levelRank = {'Международный':4,'Республиканский':3,'Областной':2,'Городской':1};
  const esc = s => String(s ?? '').replace(/[&<>"]/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
  const normalize = s => String(s ?? '').toLocaleLowerCase('ru-RU').replace(/ё/g,'е');

  function directionMatches(recordDirection, selected){
    if(selected === 'all') return true;
    if(recordDirection === selected) return true;
    if(recordDirection === 'Учебная и эстетическая направленности' && (selected === 'Учебная направленность' || selected === 'Эстетическая направленность')) return true;
    return false;
  }

  function filtered(){
    const q = normalize(state.search.trim());
    const arr = data.filter(r => {
      if(state.year !== 'all' && String(r.year) !== state.year) return false;
      if(!directionMatches(r.direction, state.direction)) return false;
      if(state.level !== 'all' && r.level !== state.level) return false;
      if(q){
        const hay = normalize([r.competition,r.winner,r.award,r.level,r.direction,r.year].join(' '));
        if(!hay.includes(q)) return false;
      }
      return true;
    });
    arr.sort((a,b) => {
      if(state.sort === 'year-asc') return a.year-b.year || (levelRank[b.level]||0)-(levelRank[a.level]||0);
      if(state.sort === 'level') return (levelRank[b.level]||0)-(levelRank[a.level]||0) || b.year-a.year;
      if(state.sort === 'name') return String(a.winner).localeCompare(String(b.winner),'ru');
      return b.year-a.year || (levelRank[b.level]||0)-(levelRank[a.level]||0);
    });
    return arr;
  }

  function directionShort(d){
    if(d.startsWith('Учебная и')) return 'Учебная / эстетическая';
    return d.replace(' направленность','');
  }

  function cardHtml(r){
    return `<article class="achievement-card">
      <div class="card-top"><span class="year-pill">${r.year}</span><span class="level-pill">${esc(r.level)}</span></div>
      <span class="direction-pill">${esc(directionShort(r.direction))}</span>
      <h3>${esc(r.competition)}</h3>
      <div class="person"><span class="person-icon">★</span><div><strong>${esc(r.winner || 'Команда школы')}</strong><small>учащийся / участники школы</small></div></div>
      <div class="award"><span>Результат</span><span>${esc(r.award || 'отмечен(а)')}</span></div>
    </article>`;
  }

  function renderActiveFilters(){
    const tags=[];
    if(state.year!=='all') tags.push(state.year);
    if(state.direction!=='all') tags.push(state.direction.replace(' направленность',''));
    if(state.level!=='all') tags.push(state.level);
    if(state.search.trim()) tags.push('Поиск: '+state.search.trim());
    activeFilters.innerHTML = tags.length ? tags.map(t=>`<span class="active-tag">${esc(t)}</span>`).join('') : '<span class="active-tag">Показаны все результаты</span>';
  }

  function render(){
    const arr=filtered();
    visibleCount.textContent=arr.length.toLocaleString('ru-RU');
    const shown=arr.slice(0,state.limit);
    cards.innerHTML=shown.map(cardHtml).join('');
    emptyState.hidden=arr.length!==0;
    loadMoreBtn.hidden=arr.length<=state.limit;
    renderActiveFilters();
  }

  document.querySelectorAll('.chips').forEach(group => {
    group.addEventListener('click', e => {
      const btn=e.target.closest('.chip'); if(!btn) return;
      group.querySelectorAll('.chip').forEach(x=>x.classList.remove('active'));
      btn.classList.add('active');
      state[group.dataset.filter]=btn.dataset.value;
      state.limit=24; render();
    });
  });
  searchInput.addEventListener('input',()=>{state.search=searchInput.value;state.limit=24;render();});
  sortSelect.addEventListener('change',()=>{state.sort=sortSelect.value;render();});
  loadMoreBtn.addEventListener('click',()=>{state.limit+=24;render();});
  resetBtn.addEventListener('click',()=>{
    state.year=state.direction=state.level='all';state.search='';state.sort='year-desc';state.limit=24;
    searchInput.value='';sortSelect.value='year-desc';
    document.querySelectorAll('.chips').forEach(g=>{g.querySelectorAll('.chip').forEach(x=>x.classList.toggle('active',x.dataset.value==='all'));});
    render();
  });

  render();

})();
