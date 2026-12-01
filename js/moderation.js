'use strict';
window.MakerLinkModeration = (() => {
  const data = window.MakerLinkData;
  const key = 'makerlink.moderation.v1';
  const reasons = ['Spam', 'Conteúdo ofensivo', 'Desinformação', 'Assédio', 'Conteúdo inadequado', 'Outros'];
  const decisions = ['Manter publicação', 'Remover publicação', 'Advertir usuário'];
  const statuses = ['Pendente', 'Em análise', 'Resolvida'];
  const escape = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const priority = reason => ['Assédio', 'Conteúdo ofensivo', 'Conteúdo inadequado'].includes(reason) ? 'Alta' : reason === 'Spam' ? 'Baixa' : 'Média';
  const scope = (post, user) => post.local ? `user:${user.username}` : 'seed';
  const snapshot = post => ({ title: post.title, text: post.text, author: post.author, type: post.type, community: post.community });
  function samples() {
    return data.moderationSamples.map(sample => ({ ...sample, scope: 'seed', post: snapshot(data.posts.find(post => post.id === sample.postId)), reporterUsername: 'exemplo', priority: priority(sample.reason), decidedBy: sample.decision ? 'Equipe demonstrativa' : null, decidedAt: sample.decision ? sample.createdAt : null }));
  }
  function valid(report) {
    return report && typeof report.id === 'string' && /^[a-z0-9-]+$/.test(report.id) && typeof report.postId === 'string' && (report.scope === 'seed' || (typeof report.scope === 'string' && /^user:[a-z0-9_]{3,24}$/.test(report.scope))) && report.post && ['title', 'text', 'author', 'type', 'community'].every(field => typeof report.post[field] === 'string') && report.post.title.length <= 120 && report.post.text.length <= 5000 && report.post.author.length <= 80 && reasons.includes(report.reason) && statuses.includes(report.status) && typeof report.description === 'string' && report.description.length <= 1000 && Number.isFinite(Date.parse(report.createdAt)) && typeof report.reporterUsername === 'string' && (report.status === 'Resolvida' ? decisions.includes(report.decision) && typeof report.decidedBy === 'string' && Number.isFinite(Date.parse(report.decidedAt)) : report.decision === null);
  }
  function read() {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return { reports: samples(), error: false };
      const saved = JSON.parse(raw);
      if (!saved || !Array.isArray(saved.reports) || !saved.reports.every(valid) || new Set(saved.reports.map(report => report.id)).size !== saved.reports.length) throw Error('Invalid reports');
      return { reports: saved.reports.map(report => ({ ...report, priority: priority(report.reason) })), error: false };
    } catch { return { reports: samples(), error: true }; }
  }
  function removed(post, user) {
    return read().reports.some(report => report.postId === post.id && report.scope === scope(post, user) && report.status === 'Resolvida' && report.decision === 'Remover publicação');
  }
  function menu(post) {
    return `<details class="post-menu"><summary aria-label="Opções da publicação: ${escape(post.title)}">•••</summary><div><button type="button" data-report-post="${post.id}" aria-haspopup="dialog">Denunciar publicação</button></div></details>`;
  }
  const date = value => new Date(value).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', dateStyle: 'short', timeStyle: 'short' });
  function render() {
    const state = read();
    const rank = { Alta: 0, 'Média': 1, Baixa: 2 };
    const reports = [...state.reports].sort((a, b) => rank[a.priority] - rank[b.priority] || Date.parse(b.createdAt) - Date.parse(a.createdAt));
    return `<div class="page-heading"><div><h1>Painel administrativo</h1><p>Moderação de conteúdo · Acesso demonstrativo</p></div><span class="tag">Sem permissões administrativas reais</span></div>${window.MakerLinkDashboard.tabs('moderacao')}<section class="onboarding-callout" aria-labelledby="moderation-model-title"><h2 id="moderation-model-title">Moderação híbrida: triagem simulada, decisão humana</h2><p>A triagem automatizada simulada atribui prioridade por uma tabela fixa: Alta para assédio, conteúdo ofensivo ou inadequado; Média para desinformação e outros; Baixa para spam. Não há IA nem análise automática do texto. Essa triagem não decide se houve infração: a decisão final é da pessoa que revisa a denúncia.</p><p>Os casos iniciais são fictícios e não confirmam problemas nas publicações. Qualquer conta autenticada pode experimentar o papel de moderador neste navegador. Advertências são apenas registros locais, sem envio de notificações.</p></section>${state.error ? '<p class="form-error" role="alert">Não foi possível ler os registros locais. Os exemplos abaixo são apenas uma referência; alterações estão bloqueadas para preservar os dados.</p>' : ''}<section aria-labelledby="moderation-list-title"><div class="section-heading"><h2 id="moderation-list-title">Denúncias para revisão</h2></div><div class="moderation-list">${reports.map(report => `<article class="card moderation-report" data-report-id="${report.id}"><h3>${escape(report.post.title)}</h3><p>${escape(report.post.author)} · ${escape(report.post.community)}</p><dl class="moderation-meta"><div><dt>Motivo</dt><dd>${report.reason}</dd></div><div><dt>Data da denúncia</dt><dd>${date(report.createdAt)}</dd></div><div><dt>Prioridade simulada</dt><dd><span class="moderation-priority priority-${report.priority === 'Alta' ? 'high' : report.priority === 'Baixa' ? 'low' : 'medium'}">${report.priority}</span></dd></div><div><dt>Status</dt><dd>${report.status}</dd></div></dl>${report.decision ? `<p class="profile-note">Decisão humana: ${report.decision}</p>` : ''}<button class="button secondary" data-review-report="${report.id}">Visualizar denúncia</button></article>`).join('')}</div></section>`;
  }
  let pendingPost = null;
  let reviewingId = null;
  const authorized = () => {
    const user = window.MakerLinkAuth.user();
    return user && window.MakerLinkAuth.guard('administracao') === 'administracao' ? user : null;
  };
  function error(id, text) { const element = document.getElementById(id); element.textContent = text; element.focus(); }
  function reviewMarkup(report, blocked) {
    return `<h3>${escape(report.post.title)}</h3><p class="profile-note">Autor: ${escape(report.post.author)} · ${escape(report.post.community)}</p><div class="moderation-evidence">${escape(report.post.text)}</div><dl class="moderation-meta"><div><dt>Motivo</dt><dd>${report.reason}</dd></div><div><dt>Data</dt><dd>${date(report.createdAt)}</dd></div><div><dt>Prioridade simulada</dt><dd>${report.priority}</dd></div><div><dt>Status</dt><dd>${report.status}</dd></div></dl><h3>Descrição complementar</h3><p class="moderation-evidence">${escape(report.description || 'Não informada.')}</p>${report.status === 'Resolvida' ? `<p class="moderation-outcome">${report.decision} · Decisão humana registrada por ${escape(report.decidedBy)} em ${date(report.decidedAt)}.${report.decision === 'Advertir usuário' ? ' Advertência simulada, sem notificação ou suspensão.' : ''}</p>` : `<p class="profile-note">Revise o conteúdo e o contexto antes da decisão. Nenhuma ação é escolhida pela triagem.</p><div class="moderation-actions">${report.status === 'Pendente' ? `<button class="button secondary" data-moderation-action="analisar" ${blocked ? 'disabled' : ''}>Iniciar análise</button>` : ''}${decisions.map((decision, index) => `<button class="button ${index === 1 ? 'danger-button' : 'secondary'}" data-moderation-action="${index}" ${blocked ? 'disabled' : ''}>${decision}</button>`).join('')}</div>`}`;
  }
  function click(event, refresh, notify) {
    if (event.target.closest('#cancel-report')) { pendingPost = null; document.querySelector('#report-dialog').close(); return; }
    if (event.target.closest('#close-review-report')) {
      const id = reviewingId;
      reviewingId = null;
      document.querySelector('#review-report-dialog').close();
      if (id && location.hash === '#administracao') document.querySelector(`[data-review-report="${id}"]`)?.focus();
      return;
    }
    const user = authorized();
    if (!user) return;
    const reportButton = event.target.closest('[data-report-post]');
    if (reportButton) {
      const post = window.MakerLinkContent.visible(user).find(item => item.id === reportButton.dataset.reportPost);
      if (!post) return;
      pendingPost = { post, scope: scope(post, user), reporter: user.username };
      const form = document.querySelector('#report-form');
      form.reset();
      document.getElementById('report-error').textContent = '';
      document.getElementById('report-post-title').textContent = `${post.title} — ${post.author}`;
      document.querySelector('#report-dialog').showModal();
    }
    const reviewButton = event.target.closest('[data-review-report]');
    if (reviewButton && location.hash === '#administracao') {
      const state = read();
      const report = state.reports.find(item => item.id === reviewButton.dataset.reviewReport);
      if (!report) return;
      reviewingId = report.id;
      document.querySelector('#review-report-content').innerHTML = reviewMarkup(report, state.error);
      document.getElementById('review-report-error').textContent = '';
      document.querySelector('#review-report-dialog').showModal();
    }
    const action = event.target.closest('[data-moderation-action]');
    if (action && location.hash === '#administracao' && document.querySelector('#review-report-dialog').open) {
      const state = read();
      if (state.error) { error('review-report-error', 'Não foi possível ler os registros. Nenhuma decisão foi salva.'); return; }
      const report = state.reports.find(item => item.id === reviewingId);
      if (!report || report.status === 'Resolvida') return;
      const code = action.dataset.moderationAction;
      if (code !== 'analisar' && !['0', '1', '2'].includes(code)) return;
      if (code === 'analisar') report.status = 'Em análise';
      else { report.status = 'Resolvida'; report.decision = decisions[Number(code)]; report.decidedBy = user.username; report.decidedAt = new Date().toISOString(); }
      try { localStorage.setItem(key, JSON.stringify({ reports: state.reports })); }
      catch { error('review-report-error', 'Não foi possível salvar a decisão. Nenhuma alteração foi confirmada.'); return; }
      document.getElementById('review-report-error').textContent = '';
      document.querySelector('#review-report-content').innerHTML = reviewMarkup(report, false);
      const heading = document.querySelector('#review-report-content h3');
      heading.setAttribute('tabindex', '-1'); heading.focus();
      refresh(false);
      notify(code === 'analisar' ? 'Denúncia em análise humana.' : 'Decisão humana registrada. Denúncia resolvida.');
    }
  }
  function submit(event, notify) {
    if (event.target.id !== 'report-form') return;
    event.preventDefault();
    const user = authorized();
    if (!user || !pendingPost || pendingPost.reporter !== user.username || !document.querySelector('#report-dialog').open) return;
    const reason = document.getElementById('report-reason').value;
    const description = document.getElementById('report-description').value.trim();
    if (!reasons.includes(reason)) { error('report-error', 'Selecione um motivo para a denúncia.'); return; }
    if (description.length > 1000) { error('report-error', 'A descrição complementar deve ter até 1.000 caracteres.'); return; }
    const state = read();
    if (state.error) { error('report-error', 'Não foi possível ler as denúncias locais. Nenhum registro foi substituído.'); return; }
    const now = new Date();
    let id;
    do { id = `report-${now.getTime().toString(36)}-${Math.random().toString(36).slice(2, 10)}`; } while (state.reports.some(report => report.id === id));
    const report = { id, postId: pendingPost.post.id, scope: pendingPost.scope, post: snapshot(pendingPost.post), reporterUsername: user.username, reason, description, priority: priority(reason), createdAt: now.toISOString(), status: 'Pendente', decision: null, decidedBy: null, decidedAt: null };
    try { localStorage.setItem(key, JSON.stringify({ reports: [...state.reports, report] })); }
    catch { error('report-error', 'Não foi possível salvar a denúncia. Sua descrição foi mantida; tente novamente.'); return; }
    pendingPost = null;
    document.querySelector('#report-dialog').close();
    notify('Denúncia enviada. Ela será analisada pela equipe de moderação.');
  }
  document.querySelector('#review-report-dialog').addEventListener('close', () => {
    if (reviewingId && location.hash === '#administracao') document.querySelector(`[data-review-report="${reviewingId}"]`)?.focus();
    reviewingId = null;
  });
  return { read, removed, menu, render, click, submit, priority };
})();
