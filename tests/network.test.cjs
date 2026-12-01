const assert = require('node:assert/strict');
const { boot } = require('./helpers.cjs');
const app = boot();
app.click('#demo-login');
app.navigate('conexoes');
const network = app.context.window.MakerLinkNetwork;
const data = app.context.window.MakerLinkData;
const model = network.model();
assert.equal(app.context.document.title, 'MakerLink · Conexões');
assert.equal(model.nodes.length, 7);
assert.equal(model.edges.length, 7);
const ids = new Set(model.nodes.map(node => node.id));
assert.equal(ids.size, model.nodes.length);
const edges = new Set();
for (const edge of model.edges) {
  assert(ids.has(edge.source) && ids.has(edge.target));
  assert.notEqual(edge.source, edge.target);
  edges.add([edge.source, edge.target].sort().join(':'));
  assert.equal(edge.betweenAreas, edge.from.cluster !== edge.to.cluster);
}
assert.equal(edges.size, model.edges.length, 'Não há arestas duplicadas');
for (const node of model.nodes) {
  const actual = model.edges.filter(edge => edge.source === node.id || edge.target === node.id).length;
  assert.equal(node.degree, actual, `Grau de ${node.id}`);
  assert(data.profiles.some(profile => profile.id === node.id && profile.communities.includes(node.communityId)));
  assert(data.suggestedCommunities.some(community => community.id === node.communityId));
  assert(data.socialNetwork.clusters.some(cluster => cluster.id === node.cluster));
  assert(node.x > 0 && node.x < 780 && node.y > 0 && node.y < 500);
}
assert.equal(model.nodes.reduce((sum, node) => sum + node.degree, 0), 2 * model.edges.length);
const hub = model.nodes.find(node => node.role === 'hub');
const bridge = model.nodes.find(node => node.role === 'ponte');
const peripheral = model.nodes.find(node => node.role === 'periferico');
assert.equal(hub.id, 'ana-ribeiro');
assert.equal(hub.degree, 4);
assert.equal(hub.degree, Math.max(...model.nodes.map(node => node.degree)));
assert.equal(bridge.id, 'rafael-lima');
assert.equal(bridge.degree, 3);
assert.equal(peripheral.id, 'pedro-martins');
assert.equal(peripheral.degree, 1);
// Verificação da coerência do exemplo de ponte; não há cálculo de centralidade na aplicação.
function reachable(start, omitted) {
  const visited = new Set([start]);
  const queue = [start];
  while (queue.length) {
    const current = queue.shift();
    for (const edge of model.edges) {
      if ([edge.source, edge.target].includes(omitted)) continue;
      const other = edge.source === current ? edge.target : edge.target === current ? edge.source : null;
      if (other && !visited.has(other)) { visited.add(other); queue.push(other); }
    }
  }
  return visited;
}
assert.equal(reachable(hub.id).size, model.nodes.length);
assert(reachable(hub.id).has('lucas-ferreira'));
assert(!reachable(hub.id, bridge.id).has('lucas-ferreira'), 'Rafael conecta o grupo de fabricação ao restante');
const markup = app.element('#main').innerHTML;
assert.equal((markup.match(/data-network-edge=/g) || []).length, model.edges.length);
assert.equal((markup.match(/data-network-node=/g) || []).length, model.nodes.length);
for (const node of model.nodes) {
  assert(markup.includes(`data-network-node="${node.id}" data-degree="${node.degree}"`));
  assert(markup.includes(`href="#perfil/${node.id}"`));
  assert(markup.includes(`href="#comunidades/${node.communityId}"`));
  assert(markup.includes(`data-member-degree="${node.id}">Grau ${node.degree}`));
}
for (const text of ['Hub', 'Ponte (broker)', 'Membro periférico', 'Grau: quantas conexões diretas?', 'Laços fracos', 'recorte', 'sem cálculo de centralidade']) assert(markup.includes(text), text);
assert(markup.includes('tabindex="0" role="region"'));
assert(markup.includes('role="group" aria-labelledby="network-svg-title network-svg-desc"'));
const before = JSON.stringify(network.model());
const storageBefore = JSON.stringify([...app.storage]);
network.render();
assert.equal(JSON.stringify([...app.storage]), storageBefore, 'Renderizar a rede não escreve no armazenamento');
app.storage.set('makerlink.connections.v1.eduardo', JSON.stringify(['mariana-alves']));
assert.equal(JSON.stringify(network.model()), before, 'Conexões locais não alteram o recorte fixo');
app.navigate('perfil/rafael-lima');
assert.match(app.element('#main').innerHTML, /Rafael Lima/);
app.navigate('comunidades/codigo');
assert.match(app.element('#main').innerHTML, /Código compartilhado/);
app.click('#logout');
app.navigate('conexoes');
assert.equal(app.context.location.hash, '#boas-vindas');
console.log('PASS: rede com sete usuários e vínculos, graus exatos, sem duplicatas/autolaços, hub máximo, ponte coerente, periferia, comunidades existentes, SVG/lista acessíveis, navegação, autenticação e independência das conexões locais.');
