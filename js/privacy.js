'use strict';
window.MakerLinkPrivacy = (() => {
  const options = { todos: 'Todos', conexoes: 'Somente conexões', eu: 'Somente eu' };
  const key = user => `makerlink.privacy.v1.${encodeURIComponent(user.username || user.id)}`;
  const defaultState = () => ({ visibility: { email: 'eu', interests: 'todos', connections: 'conexoes' }, consents: { personalization: true, promotions: false, analytics: false }, deletionRequestedAt: null });
  function load(user) {
    const defaults = defaultState();
    const fixture = window.MakerLinkData.profilePrivacy[user.id];
    if (fixture && !user.username) return { ...defaults, visibility: { ...fixture } };
    try {
      const raw = localStorage.getItem(key(user));
      if (raw === null) return defaults;
      const saved = JSON.parse(raw);
      if (!saved || typeof saved !== 'object') throw Error('Invalid preferences');
      return {
        visibility: Object.fromEntries(Object.keys(defaults.visibility).map(field => [field, Object.hasOwn(options, saved.visibility?.[field]) ? saved.visibility[field] : 'eu'])),
        consents: Object.fromEntries(Object.keys(defaults.consents).map(field => [field, saved.consents?.[field] === true])),
        deletionRequestedAt: typeof saved.deletionRequestedAt === 'string' && Number.isFinite(Date.parse(saved.deletionRequestedAt)) ? saved.deletionRequestedAt : null
      };
    } catch { return { visibility: { email: 'eu', interests: 'eu', connections: 'eu' }, consents: { personalization: false, promotions: false, analytics: false }, deletionRequestedAt: null }; }
  }
  function canSee(field, profile, viewer) {
    if (profile.isOwn && !profile.preview) return true;
    const visibility = load(profile.isOwn ? viewer : profile).visibility[field];
    return visibility === 'todos' || (visibility === 'conexoes' && !profile.preview && window.MakerLinkProfiles.connections(viewer).includes(profile.id));
  }
  function render(user) {
    const state = load(user);
    const select = (id, label) => `<div class="form-field"><label for="privacy-${id}">${label}</label><select id="privacy-${id}">${Object.entries(options).map(([value, name]) => `<option value="${value}" ${state.visibility[id] === value ? 'selected' : ''}>${name}</option>`).join('')}</select></div>`;
    const consent = (id, label, description) => `<div class="privacy-consent"><label class="check-label"><input type="checkbox" id="consent-${id}" ${state.consents[id] ? 'checked' : ''}>${label}</label><p>${description}</p></div>`;
    return `<div class="page-heading"><div><h1>Configurações</h1><p>Privacidade e controle sobre suas escolhas.</p></div><a class="button secondary" href="#perfil/visao-publica">Ver meu perfil como visitante</a></div><p class="privacy-intro">Controles locais para demonstrar visibilidade e consentimento. Nenhuma comunicação promocional é enviada e nenhuma métrica de uso é coletada. Esta interface acadêmica não representa um serviço de tratamento de dados.</p><form id="privacy-form" novalidate><section class="card profile-section privacy-section" aria-labelledby="privacy-visibility-title"><h2 id="privacy-visibility-title">Visibilidade de dados pessoais</h2><p>Escolha quem pode ver cada informação no perfil. Você sempre pode ver os próprios dados.</p>${select('email', 'E-mail')}${select('interests', 'Interesses e habilidades')}${select('connections', 'Lista de conexões')}<p class="profile-note">A lista de conexões pode ser restrita; o total e o grafo fictício de exemplo permanecem visíveis. A prévia mostra um visitante sem conexão com você.</p></section><section class="card profile-section privacy-section" aria-labelledby="privacy-consent-title"><h2 id="privacy-consent-title">Gerenciamento de consentimento</h2><p>Conceda ou revogue cada preferência de forma independente e salve as alterações.</p>${consent('personalization', 'Personalização de conteúdo', 'Usa interesses e comunidades para ordenar o feed. Ao revogar, o feed passa a ser cronológico. A personalização começa ativa para preservar a demonstração das etapas anteriores.')}${consent('promotions', 'Recebimento de comunicações promocionais', 'Preferência demonstrativa. Não existe envio de mensagens promocionais.')}${consent('analytics', 'Coleta de dados opcionais para análise de uso', 'Preferência demonstrativa. Não há coleta de métricas nem serviços de análise.')}<p id="privacy-error" class="form-error" role="alert" tabindex="-1"></p><button type="submit" class="button primary">Salvar alterações</button></section></form><section class="card profile-section privacy-delete-section" aria-labelledby="privacy-delete-title"><h2 id="privacy-delete-title">Exclusão de conta</h2><p>A exclusão de uma conta envolve seus dados pessoais vinculados. Neste protótipo, você pode registrar uma solicitação simulada: nenhum cadastro, conteúdo ou dado demonstrativo será apagado.</p><p class="privacy-request-status" id="deletion-status" role="status">${state.deletionRequestedAt ? `Solicitação simulada registrada em ${new Date(state.deletionRequestedAt).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' })}. Dados preservados.` : 'Nenhuma solicitação simulada registrada.'}</p><button type="button" class="button danger-button" id="request-delete-account" ${state.deletionRequestedAt ? 'disabled' : ''}>Excluir minha conta</button></section>`;
  }
  function submit(event, notify) {
    if (event.target.id !== 'privacy-form') return;
    event.preventDefault();
    const user = window.MakerLinkAuth.user();
    if (!user || window.MakerLinkAuth.guard('configuracoes') !== 'configuracoes') return;
    const state = load(user);
    const feedback = document.getElementById('privacy-error');
    for (const field of Object.keys(state.visibility)) {
      const value = document.getElementById(`privacy-${field}`).value;
      if (!Object.hasOwn(options, value)) { feedback.textContent = 'Selecione uma opção de visibilidade válida para cada campo.'; feedback.focus(); return; }
      state.visibility[field] = value;
    }
    for (const field of Object.keys(state.consents)) state.consents[field] = document.getElementById(`consent-${field}`).checked;
    try { localStorage.setItem(key(user), JSON.stringify(state)); }
    catch { feedback.textContent = 'Não foi possível salvar suas preferências. Suas escolhas foram mantidas no formulário; tente novamente.'; feedback.focus(); return; }
    feedback.textContent = '';
    notify('Preferências de privacidade salvas. Você pode alterá-las a qualquer momento.');
  }
  let pendingUser = null;
  function click(event, notify) {
    const dialog = document.querySelector('#delete-account-dialog');
    if (event.target.closest('#request-delete-account')) {
      const user = window.MakerLinkAuth.user();
      if (!user || window.MakerLinkAuth.guard('configuracoes') !== 'configuracoes' || load(user).deletionRequestedAt) return;
      pendingUser = user.username;
      document.querySelector('#delete-account-error').textContent = '';
      dialog.showModal();
    }
    if (event.target.closest('#cancel-delete-account')) { pendingUser = null; dialog.close(); }
    if (event.target.closest('#confirm-delete-account')) {
      const user = window.MakerLinkAuth.user();
      if (!dialog.open || !user || pendingUser !== user.username || window.MakerLinkAuth.guard('configuracoes') !== 'configuracoes') return;
      const state = load(user);
      state.deletionRequestedAt = new Date().toISOString();
      try { localStorage.setItem(key(user), JSON.stringify(state)); }
      catch { document.querySelector('#delete-account-error').textContent = 'Não foi possível registrar a solicitação. Nenhum dado foi alterado. Tente novamente.'; return; }
      pendingUser = null;
      dialog.close();
      document.querySelector('#deletion-status').textContent = 'Solicitação de exclusão simulada registrada. Conta, conteúdo e dados demonstrativos preservados.';
      document.querySelector('#request-delete-account').disabled = true;
      document.querySelector('#privacy-delete-title').setAttribute('tabindex', '-1');
      document.querySelector('#privacy-delete-title').focus();
      notify('Solicitação simulada confirmada. Nenhum dado foi excluído.');
    }
  }
  return { load, canSee, render, submit, click };
})();
