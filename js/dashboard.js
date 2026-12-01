'use strict';
window.MakerLinkDashboard = (() => {
  const data = window.MakerLinkData.dashboard;
  const date = value => new Date(`${value}T12:00:00Z`).toLocaleDateString('pt-BR', { timeZone: 'UTC' });
  function metrics() {
    const minutes = data.firstResponse.totalMinutes / data.firstResponse.answeredQuestions;
    return [
      { id: 'participation', name: 'Participação', icon: 'users', value: `${Math.round(data.users.active30Days / data.users.total * 100)}%`, description: 'Percentual de usuários ativos nos últimos 30 dias da base demonstrativa.', detail: `${data.users.active30Days} de ${data.users.total} usuários fictícios.` },
      { id: 'production', name: 'Produção de conteúdo', icon: 'folder', value: data.publications30Days.toLocaleString('pt-BR'), description: 'Quantidade de publicações realizadas nos últimos 30 dias da base demonstrativa.', detail: 'Inclui projetos, dúvidas técnicas e tutoriais fictícios.' },
      { id: 'response', name: 'Tempo de resposta', icon: 'clock', value: `${Math.floor(minutes / 60)} h ${Math.round(minutes % 60)} min`, description: 'Tempo médio entre publicar uma dúvida técnica e receber sua primeira resposta.', detail: `Amostra fictícia: ${data.firstResponse.answeredQuestions} dúvidas respondidas; média de ${minutes} minutos.` },
      { id: 'retention', name: 'Retenção', icon: 'network', value: `${Math.round(data.retention.returnedAfter30Days / data.retention.total * 100)}%`, description: 'Percentual de usuários da mesma coorte que retornaram à plataforma após 30 dias.', detail: `${data.retention.returnedAfter30Days} de ${data.retention.total} usuários fictícios. Coorte: ${data.retention.cohort}.` }
    ];
  }
  function tabs(active) {
    return `<nav class="admin-tabs" aria-label="Navegação administrativa"><a href="#administracao/dashboard" ${active === 'dashboard' ? 'aria-current="page"' : ''}>Dashboard</a><a href="#administracao" ${active === 'moderacao' ? 'aria-current="page"' : ''}>Denúncias e moderação</a></nav>`;
  }
  function render(icon) {
    const days = data.dailyPublications;
    const maximum = Math.max(5, Math.ceil(Math.max(...days.map(day => day.count)) / 5) * 5);
    return `<div class="page-heading"><div><h1>Dashboard administrativo</h1><p>Indicadores de desempenho e vitalidade da rede.</p></div><a class="button primary" href="#administracao">${icon('shield')} Acessar painel de denúncias</a></div>${tabs('dashboard')}
      <section class="dashboard-context" aria-label="Contexto dos dados demonstrativos"><span class="tag">Dados fictícios · Demonstração acadêmica</span><p>Base fixa de ${date(data.period.start)} a ${date(data.period.end)} — 30 dias. Os números ilustram conceitos e não são calculados a partir das contas, publicações ou consentimentos deste navegador. Não há coleta de métricas.</p></section>
      <section class="dashboard-metrics" aria-label="Quatro indicadores demonstrativos">${metrics().map(metric => `<article class="card dashboard-metric" data-dashboard-metric="${metric.id}" aria-labelledby="metric-${metric.id}"><div class="dashboard-metric-heading"><h2 id="metric-${metric.id}">${metric.name}</h2><span class="community-icon">${icon(metric.icon)}</span></div><p class="dashboard-metric-value">${metric.value}</p><p class="dashboard-metric-description">${metric.description}</p><p class="dashboard-metric-detail">${metric.detail}</p></article>`).join('')}</section>
      <section class="card dashboard-chart-card" aria-labelledby="dashboard-chart-title"><div class="section-heading"><div><h2 id="dashboard-chart-title">Produção de conteúdo em sete dias</h2><p class="profile-note">${date(days[0].date)} a ${date(days[days.length - 1].date)} · Últimos sete dias da base demonstrativa</p></div><span class="tag">Publicações por dia</span></div><figure class="dashboard-chart"><div class="dashboard-chart-plot"><div class="dashboard-chart-axis" aria-hidden="true"><span>${maximum}</span><span>${maximum / 2}</span><span>0</span></div><ol class="dashboard-bars" aria-label="Quantidade fictícia de publicações em cada dia">${days.map(day => `<li data-dashboard-day="${day.date}" data-count="${day.count}"><div class="dashboard-bar-track"><div class="dashboard-bar" style="height:${day.count / maximum * 100}%"><span class="dashboard-bar-value">${day.count}<span class="sr-only"> publicações</span></span></div></div><time datetime="${day.date}">${date(day.date).slice(0, 5)}</time></li>`).join('')}</ol></div><figcaption>Cada barra representa a quantidade fictícia de publicações daquele dia. Eixo vertical: número de publicações; eixo horizontal: data. Os valores estão escritos sobre as barras.</figcaption></figure></section>`;
  }
  return { metrics, tabs, render };
})();
