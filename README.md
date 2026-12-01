# MakerLink

**Conecte ideias. Construa o futuro.**

Protótipo acadêmico de Redes Sociais e Virtuais — TIC / UFSC. HTML, CSS, JavaScript puro e LocalStorage, sem framework, backend, build ou dependências de execução. Revisão final: etapa 12, em 01/12/2026.

## Execução e credenciais

1. Abra index.html em um navegador moderno. Alternativamente, use Open with Live Server no VS Code.
2. Escolha **Explorar demonstração** para entrar como Eduardo Costa, sem cadastro ou 2FA.
3. Para demonstrar o login: usuário **eduardo** ou **eduardo@example.com**, senha **Maker123!**, código 2FA **123456**.
4. Para novo cadastro, use dados fictícios e a mesma senha acadêmica **Maker123!**. Confirme os termos/política, digite **123456** e conclua o onboarding.

Não utilize dados ou senhas reais. A senha fixa não é armazenada. Node.js é necessário apenas para os testes de desenvolvimento.

O estado pertence ao navegador e à origem utilizada. Mantenha o mesmo endereço durante a demonstração: mudar navegador, protocolo, porta ou arquivo pode separar os dados locais. Para apresentar uma base limpa sem perder registros anteriores, utilize um perfil separado ou uma janela anônima com armazenamento habilitado. Não existe reset automático dos dados da sua conta.

Na base inicial há sete autores, sete publicações, sete comunidades, três denúncias de exemplo e indicadores preenchidos. Uma remoção anterior continua ocultando conteúdo nessa base; os registros originais e as evidências são preservados.

## Matriz final RF01–RF10

Todos os status correspondem ao **escopo acadêmico simulado**, não a um serviço de produção. As interfaces foram cobertas por suítes de comportamento e pelo ensaio integrado no Chrome.

| Requisito | Status | Evidência funcional |
| --- | --- | --- |
| RF01 — Entrada e autenticação | Validado | Boas-vindas, cadastro validado, login, 2FA, sessão e conta demonstrativa; entradas válidas e inválidas exercitadas. |
| RF02 — Onboarding | Validado | Seis etapas, escolhas por usuário, experiência técnica separada de gamificação, retorno e conclusão persistida. |
| RF03 — Feed | Validado | Para você/Mais recentes, justificativas, priorização e cronologia obrigatória quando a personalização é revogada. |
| RF04 — Perfis | Validado | Perfil próprio e sete autores, publicações, comunidades, vínculos reversíveis, níveis e emblemas ilustrativos. |
| RF05 — Conteúdo | Validado | Projeto, dúvida técnica e tutorial; autoria, data/hora, validação e persistência; exibição no feed e perfil. |
| RF06 — Comunidades | Validado | Catálogo e sete páginas com domínio, participantes, prática compartilhada e publicação contextual. |
| RF07 — Rede social | Validado | SVG com sete nós/sete vínculos, graus coerentes, hub, ponte, periferia, legenda e links. |
| RF08 — Privacidade | Validado | Visibilidade, prévia pública, consentimentos independentes, integração ao feed e exclusão simulada. |
| RF09 — Denúncias/moderação | Validado | Menu, modal, motivo, prioridade simulada, estados, decisão humana e ocultação após remoção. |
| RF10 — Dashboard | Validado | Quatro indicadores definidos, dados fictícios, sete barras e acesso integrado à moderação. |

## Fluxos completos efetivamente executados

**Fluxo 01 — passou:** cadastro → 2FA → onboarding → feed → criação de publicação → publicação no feed e no perfil.

O Chrome criou uma conta fictícia, concluiu as seis etapas e publicou conteúdo. Foram conferidos título, autoria, data, gravação e exibição nas duas interfaces. Também foram testados cancelamento e campos obrigatórios. Após recarga real, houve novo login e nova conferência das publicações, sem repetir o onboarding concluído.

**Fluxo 02 — passou:** feed → denunciar → motivo → enviar → painel de moderação → Em análise → decisão → Resolvida.

O Chrome enviou uma denúncia, conferiu a triagem, iniciou a revisão humana e removeu a publicação. Foi verificada sua ausência no feed, comunidade e perfil, mantendo a evidência na moderação e a decisão após recarga. Advertir também foi executado no navegador. Manter e as três decisões foram cobertos pela suíte específica.

## Evidência dos testes

### Efetivamente executados nesta revisão

- **Node.js v24.14.0:** sintaxe de **12 scripts** e **10 suítes**, com **zero falhas**.
- **Chrome/158.0.8127.88, DOM real:** fluxos e regressões aprovados em viewports efetivos de **390×844**, **768×844** e **1440×1400**.
- Em cada resolução, auditoria de **32 rotas** e dos links por hash do conteúdo principal, títulos, atualização de conteúdo, fallback de rota desconhecida e histórico voltar/avançar.
- Ausência de rolagem horizontal do documento nas telas auditadas. O grafo possui sua própria região rolável.
- **Recarga real com location.reload()**, restauração da sessão, novo login e verificação de conteúdo, privacidade, participação e decisões persistidas.
- Captura desde o início do carregamento de erros JavaScript, erros de recursos, console.error e rejeições não tratadas: **nenhum erro capturado nas execuções aprovadas**.
- Validação, cancelamento, foco, isolamento do menu móvel fechado e retorno de foco ao fechar a revisão exercitados por automação.
- Captura desktop final inspecionada visualmente, incluindo cards, barras, navegação e legibilidade dos links/contagens laterais.
- Cenários de armazenamento inválido/bloqueado/cheio testados com **mocks** de LocalStorage. Não foi preenchido o armazenamento real até sua capacidade.
- git diff --check sem erros de whitespace; avisos LF/CRLF decorrem da configuração existente do repositório.

O ensaio abre uma cópia temporária de index.html, com os scripts e estilos reais e o roteiro injetado. Cada execução usa um perfil temporário de Chrome: não altera os dados da demonstração do usuário. HTML e perfil temporários são removidos ao final; capturas solicitadas são preservadas.

### Apenas inspeção ou não executado

A separação de responsabilidades, ausência de frameworks/backend/serviços externos e caminhos de erro foram inspecionados no código. O ensaio final usou arquivos locais; **Live Server não foi executado nesta revisão**.

Não foram testados Firefox, Safari, dispositivos móveis físicos ou leitores de tela. A emulação de viewport não equivale a uso em um aparelho. Foco e eventos de teclado são exercitados por automação, sem certificar navegação assistiva completa ou contraste WCAG.

**Não houve participantes, entrevistas, testes de usabilidade com usuários, pontuação SUS ou comprovação jurídica de conformidade com a LGPD.** Essas avaliações ficam para a etapa com participantes reais.

### Repetir os testes

Dentro desta pasta, com Node.js:

    node tests/run-tests.cjs

O executor retorna código de saída não zero se qualquer verificação falhar. As suítes individuais são auth, onboarding, feed, profiles, content, communities, network, privacy, moderation e dashboard, em tests/&lt;nome&gt;.test.cjs.

Para o ensaio integrado, use Node.js com WebSocket nativo (ambiente executado: Node 24) e Chrome no caminho padrão do Windows:

    node tests/browser-smoke.cjs 390
    node tests/browser-smoke.cjs 768
    node tests/browser-smoke.cjs 1440

Também são aceitas larguras 320 e 1024, **não incluídas** nas resoluções registradas como executadas nesta revisão. Com um caminho adicional, o teste salva uma captura:

    node tests/browser-smoke.cjs 1440 caminho/arquivo.png

A altura é 844 sem captura ou 1400 com captura. O executor define e confere o viewport pelo protocolo local de depuração do Chrome, sem bibliotecas externas ou backend para a aplicação.

## Problemas encontrados e corrigidos

| Problema | Correção e verificação |
| --- | --- |
| O executor antigo rotulava 390 px, mas o Chrome mantinha viewport efetivo de 500 px. | O valor 500 foi reproduzido. O executor agora define e confere 390, 768 e 1440 px reais. As larguras antigas não são usadas como evidência final. |
| Menu móvel fechado com links ainda focáveis fora da tela. | Identificado na inspeção. Aplicado inert ao menu fechado e ao fundo quando aberto, contenção do foco e retorno ao botão. Comportamento testado no Chrome a 390 px. |
| Fechar a revisão depois de atualizar o painel podia perder o foco do botão recriado. | Evento de fechamento restaura o foco no botão atual; fechamento nativo depois de uma decisão exercitado no navegador. |
| Coletor de erros começava após load; recarga era principalmente simulada pela reinicialização dos scripts. | Captura antecipada e inclusão de recarga real, login e conferência de registros nas três resoluções. |
| Textos antigos anunciavam RF já implementados como futuros; auxiliares obsoletos. | Removidos placeholders de rotas prontas, lista duplicada de comunidades, função de autor e escape sem uso. Textos e links laterais atualizados. |
| Na consolidação dos links laterais, nome e contagem ficaram concatenados. | Separados em linhas, preservando ordem e cores; captura desktop e geometria dos rótulos verificadas. |
| Comandos encadeados podiam terminar com código zero apesar de uma suíte falhar. | Criado executor agregado com contabilização de falhas e código de saída correto. Execução final: 12 scripts/10 suítes, zero falhas. |

Não houve redesenho, alteração da paleta, backend ou novas funcionalidades de produto fora do escopo.

## Heurísticas de Nielsen identificadas

As evidências indicam componentes concretos, não resultados de um estudo com participantes.

| Heurística | Evidência na interface |
| --- | --- |
| Visibilidade do estado do sistema | Progresso do onboarding, confirmação ao publicar/salvar, ordenação ativa e denúncias Pendente/Em análise/Resolvida. |
| Controle e liberdade do usuário | Voltar entre etapas sem perder escolhas; Cancelar na publicação/denúncia/exclusão; sair de comunidade e desfazer conexão. |
| Prevenção e recuperação de erros | Obrigatórios, confirmação de senha, validação do 2FA, foco nos erros, texto preservado em falhas e confirmação para exclusão simulada. |
| Consistência e padrões | Variáveis de cor, cartões, botões, tags e avatares reutilizados; navegação administrativa compartilhada com página ativa. |

## Estrutura e rotas

- index.html: estrutura semântica, scripts defer, cabeçalho, barras laterais, diálogos e região de status.
- css/style.css: identidade, componentes e responsividade.
- js/data.js: exemplos de usuários, posts, comunidades, reconhecimento, grafo, denúncias e indicadores.
- js/app.js: SPA por hash, composição, ícones, menu e feedback.
- js/auth.js, onboarding.js, feed.js, profiles.js, content.js, communities.js, network.js, privacy.js, moderation.js e dashboard.js: módulos correspondentes.
- assets/icons/chip.svg: logotipo/favicon local; assets/images permanece reservado.
- tests/*.test.cjs e helpers.cjs: suítes em DOM simulado. run-tests.cjs agrega as verificações; browser-smoke.cjs e chrome-runner.cjs exercitam Chrome real.

Entrada: #boas-vindas, #cadastro, #login, #2fa.

Onboarding: #onboarding retoma o progresso; etapas boas-vindas, interesses, experiencia, comunidades, jornada e conclusao sob #onboarding/&lt;etapa&gt;.

Aplicação: #inicio, #perfil, #perfil/&lt;autor&gt;, #perfil/visao-publica, #publicar, #publicar/&lt;comunidade&gt;, #comunidades, #comunidades/&lt;id&gt;, #conexoes, #configuracoes, #administracao/dashboard e #administracao (denúncias). Exigem sessão e onboarding concluído, exceto o acesso demonstrativo direto.

Explorar/pesquisa e a organização exclusiva de Meus projetos são interfaces auxiliares limitadas: a pesquisa apenas encaminha o termo, e Meus projetos orienta abrir as publicações no perfil. Esses limites estão identificados e não bloqueiam os fluxos RF01–RF10.

## Persistência e regras da simulação

| Chave LocalStorage | Conteúdo |
| --- | --- |
| makerlink.accounts.v1 | Cadastros fictícios sem senhas. |
| makerlink.session.v1 | Usuário e validade: 24 horas, ou 30 dias com Lembrar de mim. |
| makerlink.onboarding.v1.&lt;usuario&gt; | Interesses, experiência, comunidades iniciais, etapa e conclusão. |
| makerlink.posts.v1.&lt;usuario&gt; | Autoria, título, texto, tipo, categoria, tags, data e comunidade opcional. |
| makerlink.connections.v1.&lt;usuario&gt; | Vínculos simulados com autores fictícios. |
| makerlink.communities.v1.&lt;usuario&gt; | Participação atual; sair não altera a escolha histórica do onboarding. |
| makerlink.privacy.v1.&lt;usuario&gt; | Visibilidade, consentimentos e solicitação de exclusão simulada. |
| makerlink.moderation.v1 | Denúncias, evidências, prioridade e decisões; compartilhado pelas contas deste navegador. |

Grafo e dashboard não gravam métricas. Curtidas e modo do feed ficam em memória da aba e reiniciam ao recarregar. A chave de SessionStorage usada para coordenar a recarga do teste não pertence à aplicação.

- **Feed:** um ponto por interesse em comum e um pela comunidade acompanhada, desempate por data. A personalização não oculta temas. Revogação força cronologia; remoção humana oculta em ambos os modos.
- **Conteúdo:** título até 120 caracteres, texto até 5.000 e até cinco tags de 24 caracteres. Publicação genérica retorna ao feed em Mais recentes; contextual retorna à comunidade. Sem upload ou editor avançado.
- **Perfis:** novos usuários começam como Aprendiz, independentemente da experiência técnica. Biografia padrão, habilidades não coletadas identificadas, níveis/emblemas fictícios sem XP automático.
- **Rede:** recorte fixo de sete nós/sete arestas; Ana grau 4, Rafael 3 e Pedro 1. Separado dos totais ilustrativos e das conexões locais.
- **Privacidade:** titular vê seus campos; terceiros seguem Todos/Somente conexões/Somente eu. A prévia simula alguém sem conexão. E-mails de exemplo usam example.com. O total de conexões e o grafo não são a lista restrita do perfil.
- **Consentimentos:** personalização inicialmente ativa para preservar a demonstração, promoções/análise inicialmente desligadas. Nada é coletado/enviado. Exclusão apenas registra solicitação, sem apagar conta ou conteúdo.
- **Moderação:** prioridade por tabela fixa, sem IA. Decisão humana de manter/remover/advertir; remoção preserva evidências. Advertir não notifica, suspende ou bane. Manter outro caso não restaura uma remoção já registrada.
- **Dashboard:** 72% de participação, 186 publicações, média de 72 minutos para primeira resposta e 58% de retenção. Base fixa 02/11–01/12/2026; sete barras de 25/11–01/12 com 5, 8, 6, 9, 7, 4 e 6 publicações. Não são métricas reais do protótipo.

## Limitações e pendências

Não há backend, sincronização, autenticação segura ou permissões administrativas reais. Dados locais podem ser inspecionados/alterados pelo navegador. As contas veem seus conteúdos locais junto aos exemplos; não há distribuição de posts entre contas. A moderação compartilha os registros necessários à revisão neste navegador.

Não há novos comentários, compartilhamento real, mensagens, upload, agendamento, criação de comunidades, suspensão ou recursos contra decisões. Visibilidade e consentimentos são apresentação/simulação, não proteção real ou comprovação de atendimento jurídico à LGPD. Busca avançada e organização exclusiva de projetos ficam fora do escopo validado.

Pendências de avaliação: participantes reais, usabilidade/SUS, leitores de tela, navegação física por teclado/touch e outros navegadores. **Nenhum resultado dessas atividades foi fabricado.**

**Nenhum bloqueio identificado nos dois fluxos obrigatórios nas condições efetivamente testadas.** Novas funcionalidades e avaliações aguardam instruções.
