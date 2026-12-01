'use strict';
window.MakerLinkNetwork = (() => {
  const data = window.MakerLinkData;
  const roles = {
    hub: { name: 'Hub', radius: 32, description: 'Ana reúne quatro conexões diretas, o maior grau deste recorte.' },
    ponte: { name: 'Ponte (broker)', radius: 28, description: 'Rafael liga o grupo de fabricação e DIY às outras áreas, favorecendo a troca entre círculos distintos.' },
    periferico: { name: 'Membro periférico', radius: 19, description: 'Pedro tem uma conexão direta neste recorte. Participar da periferia também permite observar e aprender.' },
    participante: { name: 'Participante', radius: 24, description: 'Demais membros do recorte. Os papéis não são exclusivos: outros membros também podem ter poucas conexões ou atuar como pontes.' }
  };
  const escape = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  function model() {
    const nodes = data.socialNetwork.nodes.map(node => {
      const author = data.posts.find(post => post.authorId === node.id);
      const community = data.suggestedCommunities.find(item => item.id === node.communityId);
      return { ...node, name: author.author, initials: author.initials, community: community.name, degree: 0 };
    });
    const byId = new Map(nodes.map(node => [node.id, node]));
    const edges = data.socialNetwork.edges.map(([source, target]) => {
      const from = byId.get(source);
      const to = byId.get(target);
      from.degree += 1;
      to.degree += 1;
      return { source, target, from, to, betweenAreas: from.cluster !== to.cluster };
    });
    return { nodes, edges };
  }
  function render() {
    const graph = model();
    return `<div class="page-heading"><div><h1>Conexões</h1><p>Pessoas conectadas. Conhecimento em movimento.</p></div><span class="tag">Recorte acadêmico estático</span></div>
      <section class="card network-card" aria-labelledby="network-heading"><div class="section-heading"><h2 id="network-heading">Uma rede, diferentes formas de participar</h2><span>${graph.nodes.length} membros · ${graph.edges.length} vínculos</span></div><p class="network-intro">Cada círculo representa um usuário e cada linha, uma conexão direta entre duas pessoas. Selecione um nome para conhecer seu perfil.</p><p class="network-scroll-hint">Em telas menores, deslize o desenho horizontalmente. Pelo teclado, foque a área e use as setas; os perfis também estão na lista abaixo.</p>
      <div class="network-viewport" tabindex="0" role="region" aria-label="Área rolável do grafo de conexões"><svg class="network-svg" viewBox="0 0 780 500" width="780" height="500" role="group" aria-labelledby="network-svg-title network-svg-desc"><title id="network-svg-title">Rede de conexões entre comunidades MakerLink</title><desc id="network-svg-desc">Sete membros e sete conexões sem direção. Ana Ribeiro é o hub de grau 4, Rafael Lima é a ponte de grau 3 e Pedro Martins é o exemplo periférico de grau 1. As linhas pontilhadas destacam conexões entre áreas. Informações equivalentes estão na lista de membros.</desc>
        <g aria-hidden="true">${data.socialNetwork.clusters.map(cluster => `<rect class="network-cluster" x="${cluster.x}" y="55" width="${cluster.width}" height="420" rx="15"/><text class="network-cluster-label" x="${cluster.x + cluster.width / 2}" y="32">${cluster.name}</text>`).join('')}</g>
        <g aria-hidden="true">${graph.edges.map(edge => `<line class="network-edge${edge.betweenAreas ? ' between-areas' : ''}" data-network-edge="${edge.source}:${edge.target}" x1="${edge.from.x}" y1="${edge.from.y}" x2="${edge.to.x}" y2="${edge.to.y}"/>`).join('')}</g>
        ${graph.nodes.map(node => `<a class="network-node network-role-${node.role}" data-network-node="${node.id}" data-degree="${node.degree}" href="#perfil/${node.id}" aria-label="${escape(node.name)}, ${roles[node.role].name}, grau ${node.degree}, ${escape(node.community)}. Ver perfil."><title>${escape(node.name)} · ${escape(node.community)} · ${roles[node.role].name} · Grau ${node.degree}</title><circle class="network-node-circle" cx="${node.x}" cy="${node.y}" r="${roles[node.role].radius}"/><text class="network-initials" x="${node.x}" y="${node.y + 5}">${node.initials}</text><rect class="network-label-background" x="${node.x - 92}" y="${node.y + roles[node.role].radius + 7}" width="184" height="46" rx="5"/><text class="network-node-name" x="${node.x}" y="${node.y + roles[node.role].radius + 22}">${escape(node.name)}</text><text class="network-node-degree" x="${node.x}" y="${node.y + roles[node.role].radius + 42}">${node.role === 'participante' ? '' : `${node.role === 'ponte' ? 'Ponte' : roles[node.role].name} · `}Grau ${node.degree}</text></a>`).join('')}
      </svg></div><p class="profile-note">Recorte fictício fixo. Os graus contam apenas as linhas deste desenho; os totais ilustrativos dos perfis e suas conexões locais são informações separadas. Conectar ou desfazer uma conexão no perfil não altera este exemplo.</p></section>
      <section class="card profile-section" aria-labelledby="network-legend-title"><h2 id="network-legend-title">Como ler os papéis estruturais</h2><ul class="network-legend">${Object.entries(roles).map(([id, role]) => `<li><span class="network-legend-symbol network-role-${id}" aria-hidden="true"></span><div><strong>${role.name}</strong><p>${role.description}</p></div></li>`).join('')}</ul><p class="profile-note">Cor, tamanho e rótulo distinguem os papéis. As linhas verdes pontilhadas destacam vínculos entre as áreas agrupadas. Os exemplos de papéis foram definidos para o protótipo, sem cálculo de centralidade.</p></section>
      <section class="card profile-section" aria-labelledby="network-degree-title"><h2 id="network-degree-title">Grau: quantas conexões diretas?</h2><p class="network-intro">O grau de um usuário é a quantidade de linhas conectadas ao seu círculo. Ana tem grau 4 porque se conecta a Mariana, Pedro, Rafael e Camila. Uma mesma conexão contribui com uma unidade para o grau de cada uma das duas pessoas.</p><h3 class="network-subheading">Membros e comunidades representadas</h3><p class="profile-note">Cada pessoa tem uma comunidade destacada neste desenho, mas pode participar de outras, como mostra seu perfil. As áreas de fundo agrupam temas próximos.</p><ul class="network-member-list">${graph.nodes.map(node => `<li><div><a class="author-link" href="#perfil/${node.id}">${escape(node.name)}</a><a class="network-community-link" href="#comunidades/${node.communityId}">${escape(node.community)}</a><small>${roles[node.role].name}</small></div><span class="tag" data-member-degree="${node.id}">Grau ${node.degree}</span></li>`).join('')}</ul></section>
      <section class="onboarding-callout" aria-labelledby="network-knowledge-title"><h2 id="network-knowledge-title">Conhecimento que atravessa comunidades</h2><p>As conexões entre círculos diferentes permitem que uma prática de programação chegue à eletrônica ou ajude um projeto de fabricação digital. Rafael exemplifica essa ponte ao conectar Lucas às outras áreas.</p><p>Laços fracos, como contatos ocasionais entre pessoas de círculos distintos, podem trazer ideias e referências novas, ampliando o repertório além do grupo habitual. A posição no desenho não mede a força de um laço. Observar, perguntar e colaborar aos poucos também faz parte dessa circulação de conhecimento.</p></section>`;
  }
  return { model, render };
})();
