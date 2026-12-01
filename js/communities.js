'use strict';
window.MakerLinkCommunities = (() => {
  const data = window.MakerLinkData;
  const escape = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const key = user => `makerlink.communities.v1.${encodeURIComponent(user.username)}`;
  const find = id => data.suggestedCommunities.find(item => item.id === id);
  const resolve = route => data.suggestedCommunities.find(item => route === `comunidades/${item.id}`);
  function initial(user) {
    const preferences = window.MakerLinkOnboarding.load(user);
    return user.username === 'eduardo' && !preferences.interests.length ? data.demoProfile.communities : preferences.communities;
  }
  function read(user) {
    try {
      const raw = localStorage.getItem(key(user));
      if (raw === null) return { ids: [...initial(user)], error: false };
      const saved = JSON.parse(raw);
      if (!Array.isArray(saved) || saved.some(id => !find(id))) return { ids: [...initial(user)], error: true };
      return { ids: [...new Set(saved)], error: false };
    } catch { return { ids: [...initial(user)], error: true }; }
  }
  const memberships = user => read(user).ids;
  function toggleButton(community, user) {
    const joined = memberships(user).includes(community.id);
    return `<button class="button ${joined ? 'secondary' : 'primary'}" data-community-toggle="${community.id}" aria-pressed="${joined}" aria-label="${joined ? 'Sair de' : 'Participar de'} ${escape(community.name)}">${joined ? 'Sair da comunidade' : 'Participar'}</button>`;
  }
  function renderList(user, icon) {
    const selected = window.MakerLinkOnboarding.load(user).communities;
    const joined = memberships(user);
    return `<div class="page-heading"><div><h1>Comunidades</h1><p>Interesses em comum. Conhecimento que se constrói junto.</p></div></div><p class="community-list-intro">Explore os domínios, conheça as pessoas e aprenda com suas práticas. Você pode começar apenas observando.</p><div class="communities-grid">${data.suggestedCommunities.map(community => `<article class="card community-directory-card" data-community-id="${community.id}"><span class="community-icon">${icon(community.icon)}</span><span class="tag">${community.area}</span><h2>${community.name}</h2><p>${community.description}</p><small>${community.members} membros · Base fictícia</small><div class="community-markers">${selected.includes(community.id) ? '<span class="tag onboarding-mark">Selecionada no onboarding</span>' : ''}${joined.includes(community.id) ? '<span class="badge">Você participa</span>' : ''}</div><div class="community-card-actions"><a class="button secondary" href="#comunidades/${community.id}">Acessar comunidade</a>${toggleButton(community, user)}</div></article>`).join('')}</div>`;
  }
  function participants(community, user) {
    const members = data.profiles.filter(profile => profile.communities.includes(community.id)).map(profile => {
      const author = data.posts.find(post => post.authorId === profile.id);
      return { name: author.author, initials: author.initials, level: author.role, color: author.color, route: `perfil/${profile.id}` };
    });
    if (memberships(user).includes(community.id)) members.push({ name: user.name, initials: user.initials, level: 'Aprendiz', color: '', route: 'perfil', own: true });
    return members;
  }
  function publications(community, user) {
    return window.MakerLinkContent.visible(user).filter(post => post.communityId === community.id).sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt) || a.id.localeCompare(b.id));
  }
  function render(community, user, icon) {
    const members = participants(community, user);
    const posts = publications(community, user);
    return `<div class="page-heading"><div><h1>${community.name}</h1><p>${community.area} · ${community.members} membros na base fictícia</p></div><a class="button secondary" href="#comunidades">Todas as comunidades</a></div><section class="card community-domain" aria-labelledby="community-domain-title"><span class="community-icon">${icon(community.icon)}</span><div><span class="eyebrow">DOMÍNIO</span><h2 id="community-domain-title">${community.area}</h2><p>${community.description}</p><h3>Nosso objetivo</h3><p>${data.communityObjectives[community.id]}</p></div><div class="community-domain-actions">${toggleButton(community, user)}${window.MakerLinkOnboarding.load(user).communities.includes(community.id) ? '<span class="tag onboarding-mark">Selecionada no onboarding</span>' : ''}</div></section>
      <section class="onboarding-callout community-guidance" aria-labelledby="community-guidance-title"><h2 id="community-guidance-title">Chegando agora? Você já faz parte da aprendizagem.</h2><p>Comece observando os projetos e as conversas. Experimente uma prática, faça uma pergunta quando se sentir à vontade e compartilhe o que aprendeu aos poucos. Não é preciso ser especialista para contribuir.</p></section>
      <section class="card profile-section" aria-labelledby="community-members-title"><span class="eyebrow">COMUNIDADE</span><h2 id="community-members-title">Pessoas que aprendem juntas</h2><p class="profile-note">Amostra de participantes fictícios e sua participação local. Níveis reconhecem colaboração, não apenas experiência técnica.</p><ul class="community-member-list">${members.map(member => `<li><a class="avatar ${member.color}" href="#${member.route}" aria-label="Ver perfil de ${escape(member.name)}">${escape(member.initials)}</a><div><a class="author-link" href="#${member.route}">${escape(member.name)}</a>${member.own ? '<small>Você</small>' : ''}<span class="badge">${member.level}</span></div></li>`).join('')}</ul></section>
      <section aria-labelledby="community-practice-title"><span class="eyebrow">PRÁTICA COMPARTILHADA</span><div class="section-heading community-practice-heading"><div><h2 id="community-practice-title">Projetos, dúvidas e tutoriais</h2><p class="profile-note">${posts.length} ${posts.length === 1 ? 'publicação' : 'publicações'} · Mais recentes primeiro</p></div><a class="button primary" href="#publicar/${community.id}">${icon('plus')} Criar publicação</a></div><p class="community-list-intro">Documente experimentos, compare soluções e compartilhe aprendizados deste domínio.</p><div class="community-posts">${posts.length ? posts.map(post => window.MakerLinkFeed.renderPost(post, user, icon, 'Prática compartilhada desta comunidade · Ordem cronológica.')).join('') : '<div class="card profile-section"><p class="muted">Ainda não há publicações nesta comunidade. Que tal compartilhar uma descoberta ou uma dúvida?</p></div>'}</div></section>`;
  }
  function click(event, user, refresh, notify, openInfo) {
    const button = event.target.closest('[data-community-toggle]');
    if (!button || !user) return;
    const community = find(button.dataset.communityToggle);
    const route = location.hash.slice(1);
    if (!community || (route !== 'comunidades' && resolve(route)?.id !== community.id) || window.MakerLinkAuth.guard(route) !== route) return;
    const state = read(user);
    if (state.error) { openInfo('Participação não alterada', 'Não foi possível ler suas comunidades locais. Confira o armazenamento do navegador antes de tentar novamente.'); return; }
    const joined = state.ids.includes(community.id);
    const next = joined ? state.ids.filter(id => id !== community.id) : [...state.ids, community.id];
    try { localStorage.setItem(key(user), JSON.stringify(next)); }
    catch { openInfo('Não foi possível salvar', 'O armazenamento está indisponível ou cheio. Sua participação não foi alterada.'); return; }
    refresh(false);
    document.querySelector(`[data-community-toggle="${community.id}"]`).focus();
    notify(joined ? `Você saiu de ${community.name}.` : `Você participa de ${community.name}. Explore no seu ritmo!`);
  }
  return { find, resolve, memberships, participants, publications, renderList, render, click };
})();
