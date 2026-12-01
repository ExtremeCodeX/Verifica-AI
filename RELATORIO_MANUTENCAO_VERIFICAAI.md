# VerificaAI — Relatório de manutenção técnica local

## 1. Identificação

**Data:** 30 de novembro de 2026, horário de São Paulo. **Projeto:** VerificaAI, TCC de checagem factual. **Local:** `/home/extremecodex/Projetos/Verifica-ai`. **Objetivo:** corrigir defeitos verificáveis, preservar a aplicação e preparar descoberta em buscadores e medição opcional com consentimento. A autorização abrangeu edição, testes e documentação locais. Configurar contas e publicar dependem do proprietário.

O ambiente disponibilizou Linux, Bash, Node.js 26.13.1, npm 12.2.3 e Chromium. A cópia tinha 65 arquivos de projeto inventariados e nenhum `node_modules`, `dist`, relatório anterior, arquivo de ambiente real, workflow de CI ou `vercel.json` identificado. O Git não reconheceu uma árvore de trabalho. Foram usadas as instruções de projeto entregues na conversa. A cópia recebida foi a referência para comparação.

O site usa Express, JavaScript ES modules, quatro templates HTML e CSS próprios. O motor usa Groq, GPT-OSS 120B e 20B, Google News RSS, rss-parser, Axios e Cheerio. A API usa Helmet, CORS, express-rate-limit, UUID e SSE. A extensão usa WebExtensions, Manifest V3 no Chromium e V2 no Firefox, Readability, worker e armazenamento próprio. O projeto já trazia build estático e configuração legada da Netlify. O endereço oficial foi confirmado em README, código da extensão e configuração local. A disponibilidade pública não foi sondada.

## 2. Resumo executivo

O problema de maior impacto acadêmico estava no último prompt. Um retorno vazio do buscador podia produzir “FALSA” e uma nota baixa. A checagem agora diferencia três situações observáveis: falha em todas as consultas, ausência de material utilizável e análise de trechos disponíveis. Só a terceira pode produzir um veredito conclusivo. O percentual continua sendo uma avaliação do modelo dentro das faixas documentadas.

O backend passou a conferir o destino de cada redirecionamento e a vincular referências do dossiê aos artigos entregues ao modelo. O site passou a mostrar o grau como texto seguro, inclusive ao abrir histórico antigo. Cancelar o stream interrompe operações que ainda estão em andamento. A pesquisa e a página Sobre ganharam metadados, sitemap e indicação da política de privacidade. A medição de visitas está preparada e depende de configuração e de aceite explícito.

Os 18 testes originais de unidade passaram antes da edição. A suíte final passou em 45 casos de unidade e integração local. Os quatro pontos de entrada Playwright encontraram restrições do ambiente antes das asserções funcionais. Não houve teste pago, medição de audiência real, verificação de propriedade de domínio ou publicação.

## 3. Indicadores

| Indicador | Resultado observado |
|---|---|
| Inventário inicial | 65 arquivos com impressão SHA-256. Inclui imagens e licença. A profundidade de leitura variou conforme a função do arquivo. |
| Arquivos de projeto modificados / criados / removidos | 13 / 8 / 0. O relatório está entre os oito novos. Dependências instaladas e cópias geradas estão discriminadas à parte. |
| Achados de produto | 16 grupos: 12 corrigidos e 4 pendentes (P-01 a P-04). Integração opcional, testes e relatório são entregáveis, fora da contagem de defeitos. |
| Gravidade dos 16 grupos | Críticos 0, altos 4, médios 7, baixos 5, informativos 0. Agrupamento por causa e correção. |
| Dependências atualizadas / adicionadas ao manifesto | 0 / 0 |
| Testes novos / testes originais editados | 27 / 0 |
| Suíte em memória, execução final | 45 aprovados, 0 reprovados, 0 ignorados. Os comandos de diagnóstico repetem casos e não são somados ao total. |
| Suíte de navegador | 4 entradas iniciadas, 4 bloqueadas pelo ambiente. Das 32 declarações `test`/`t.test`, 28 subtestes sequer iniciaram. Os 30 cenários funcionais documentados não puderam ser concluídos. |
| Avaliações externas e visuais | Groq real, recebimento de dados no GA4, indexação, comparação visual, Firefox/Edge reais e Core Web Vitals não executados. Quantidade de casos manuais não medida. |

## 4. Inventário completo de alterações

| Arquivo | Tipo | Motivo | Impacto | Registro |
|---|---|---|---|---|
| `checker.js` | Modificado | Ausência de evidência, retorno da IA, custos da coleta e logs | Valida fontes e vereditos, limita trabalho e propaga cancelamento | IA-01, IA-02, EST-01, EST-02, SEG-02 |
| `url-safety.js` | Modificado | Redirecionamentos e endereços especiais | Política de URL aplicada a cada destino e ao socket | SEG-01, EST-01 |
| `server.js` | Modificado | Jobs ativos, chave, cache, sitemap e Analytics | Limites e desligamento por conexão, novas rotas públicas específicas | EST-02, SEO-01, ANA-01 |
| `static/script/script.js` | Modificado | Grau dinâmico, comparação e armazenamento | Texto seguro, fontes por nome exato, mensagens de falha local | SEG-03, IA-02, BUG-01 |
| `static/script/historico.js` | Modificado | Interpolação de dados locais e resultados legados | Cartões com botões por listener e percentual validado | SEG-03, BUG-01 |
| `extension/popup/main.js` | Modificado | URL antiga ou inválida no histórico | Valida a origem novamente antes de criar link no popup | BUG-02 |
| `extension/PRIVACY.md` | Modificado | Caminho divergente do repositório | Corrige o link de suporte | DOC-01 |
| `README.md` | Modificado | Instruções e limites divergentes | Documenta grau, trechos, jobs em execução, logs, privacidade e duas variáveis opcionais; ajusta exemplo de origem e diretório | IA-01, EST-01, EST-02, SEG-02, DOC-01, ANA-01 |
| `templates/index.html` | Modificado | Metadados públicos, verificação futura e preferências | Descrição, canonical, cards, JSON-LD, ponto de inserção da tag, rodapé e JS local | SEO-01, PRI-01 |
| `templates/sobre.html` | Modificado | Metadados públicos e privacidade do site | Canonical, cards, seção pública e controles de privacidade | SEO-01, PRI-01 |
| `templates/historico.html` | Modificado | Área individual e controle permanente | Noindex, política e preferências no rodapé | SEO-01, PRI-01 |
| `templates/resultado.html` | Modificado | Área individual e controle permanente | Noindex, política e preferências no rodapé | SEO-01, PRI-01 |
| `static/style/styleglobal.css` | Modificado | Aparência e foco dos controles novos | Regras isoladas para os links e painel, usando tokens existentes | PRI-01 |
| `templates/robots.txt` | Criado | Orientar rastreamento | Referência absoluta ao sitemap e exclusão de /api/ | SEO-01 |
| `templates/sitemap.xml` | Criado | Enumerar páginas públicas existentes | Apenas / e /sobre, sem datas presumidas | SEO-01 |
| `analytics.js` | Criado | Integração opcional com isolamento da chave Groq | Encaminha evento mínimo ao GA4 pelo servidor | ANA-01 |
| `static/script/consentimento.js` | Criado | Preferência granular, validade e revogação | Controle local de cookie e visita, sem tag de terceiros no documento | PRI-01, ANA-01 |
| `tests/unit/manutencao.test.js` | Criado | Proteger o motor e a fronteira HTTP | 14 testes de apuração, fontes, conectividade simulada e erro | TEST-01 |
| `tests/unit/site-manutencao.test.js` | Criado | Cobrir contratos Express/SSE/GA4 | 8 testes com transporte HTTP em memória | TEST-01 |
| `tests/unit/consentimento.test.js` | Criado | Proteger escolhas e histórico | 5 testes com DOM e armazenamento simulados | TEST-01 |
| `RELATORIO_MANUTENCAO_VERIFICAAI.md` | Criado | Permitir revisão independente e demonstração | Evidências, limites, inventário e manual | DOC-02 |

**Arquivos gerados automaticamente.** A instalação pelo lock criou `node_modules/` (142 pacotes, 3.698 arquivos na contagem local por caminho). Perfis temporários dos testes ficaram sob `node_modules/.cache/verificaai-tmp/`, sem arquivos regulares remanescentes na contagem. Em `dist/` há 89 arquivos de saída: site estático, extensões descompactadas Chrome e Firefox, fontes, imagens, licenças e manifestos gerados. Esses dois diretórios já constavam no .gitignore e estavam ausentes no início. Nenhum ZIP foi gerado. Não houve alteração no manifesto npm, lock, netlify.toml ou manifestos-fonte das extensões.

## 5. Registro técnico por alteração

As localizações abaixo se referem ao arquivo após a manutenção. A referência por função permite encontrar o trecho mesmo depois de outras edições. As orientações para desfazer são manuais e devem ser avaliadas em conjunto quando os registros compartilham funções. A seção 14 contém as impressões dos arquivos originais.

### SEG-01 · Revalidar o destino efetivo da conexão

**Segurança · alta · corrigido.** `url-safety.js`, `ipProibido`, `validarDestino`, `lookupSeguro` e `getUrlSeguro` (aprox. 44–169). Antes, Axios seguia três redirecionamentos automaticamente. O lookup já protegia nomes DNS, mas não repetia a validação completa da URL de cada salto. Endereços literais podem dispensar lookup. A lista IPv6 também deixava faixas especiais sem cobertura.

Agora, o cliente recebe um salto por vez, com `maxRedirects: 0` e proxy desativado. Resolve o próximo Location em relação à URL anterior e valida esquema, credenciais, porta, literal e restrição editorial antes de requisitar. Nomes DNS usam os endereços validados pelo agente na própria conexão. Resolução mista falha. IPv6 exige unicast global dentro da faixa aceita, excluindo blocos especiais, documentação e transição. IPv4 ganhou o bloco de transição 192.88.99.0/24. Há limite de três saltos e prazo compartilhado por cadeia. A validação pública exportada foi preservada.

**Impacto e compatibilidade.** Reutiliza Axios e agentes Node. Origem privada, literal mapeado ou mecanismo de transição pode ser recusado mesmo quando usado intencionalmente. O objetivo do raspador é a web pública. **Verificação:** executar o teste de URLs, do agente e de saltos em `manutencao.test.js`. Os destinos são simulados. **Para desfazer:** repor as listas e a verificação IPv6 originais e a chamada única de Axios com redirecionamento automático. Isso reabriria o problema.

### IA-01 · Distinguir falta de material, busca indisponível e refutação

**IA · alta · corrigido.** `checker.js`, `buscarGoogleNews`, `coletarArtigos`, `resultadoSemEvidencias`, `verificarNoticia` e `executarVerificacao`; `README.md`, “Grau de Veracidade”. O prompt anterior permitia FALSA para uma notícia inédita sem resultados, enquanto a documentação já orientava a interpretação inconclusiva. A busca também devolvia o mesmo array vazio para uma resposta RSS válida e para uma falha.

Agora, se todas as consultas falharem, o fluxo termina em erro técnico. Havendo consulta concluída, mas nenhum trecho utilizável, o código retorna o formato original com NÃO ENCONTRADA NOS SITES, grau nulo e listas vazias. Dispensa a chamada final à Groq. Com material disponível, o prompt exige evidência de refutação para FALSA e orienta o uso da categoria existente em caso de insuficiência. No modo rigoroso, número reduzido de fontes, sozinho, não justifica afirmar confirmação parcial. O README esclarece a natureza do percentual.

**Impacto e compatibilidade.** Reduz o risco de um veredito sem base e preserva os quatro rótulos, modelos e clientes. Mais entradas podem terminar inconclusivas ou em erro de disponibilidade. **Verificação:** executar os casos de RSS vazio, título sem corpo, falha de todas as buscas e SSE completo. **Para desfazer:** repor a decisão e as regras anteriores em `verificarNoticia`, o tratamento de erro do RSS e a passagem original dos artigos, além do parágrafo correspondente no README.

### IA-02 · Validar resposta estruturada e vincular fontes

**IA · alta · corrigido.** `checker.js`, `lerRespostaIA`, `validarResultado`, três prompts e construção do contexto; `static/script/script.js`, `abrirComparacao`. Antes, o backend enviava o objeto JSON final praticamente como recebido. Era possível apresentar metadados e links que nunca entraram no contexto, percentuais fora de faixa e campos inesperados. O comparador do site aceitava correspondência por parte do nome e atribuía neutralidade na falta de comparação.

A leitura verifica tipo, tamanho (64 mil unidades de string), término da geração e JSON, aceitando um bloco Markdown único. O backend verifica textos, listas, subcampos, enumerações, grau e faixa por veredito. Descarta campos fora do contrato. Links apresentados precisam coincidir com as URLs fornecidas ao modelo. Título, idioma e veículo são reconstruídos do material recuperado. Repetições de URL e de nomes na lista de veículos são removidas. Comparações ficam limitadas a veículos conhecidos. Um veredito conclusivo requer citação válida; verdadeiro exige confirmação e falso exige contradição de fonte citada. O modo rigoroso verifica pelo menos três nomes distintos confirmando. O site passou a casar nomes exatos ignorando caixa e informa a falta de comparação. Termos gerados pela IA também entram delimitados no prompt. O contexto identifica trecho de página ou do RSS.

**Impacto e compatibilidade.** Mesmos campos e formatos públicos para respostas válidas. Respostas truncadas, contraditórias no contrato ou sem citação verificável podem levar a erro. Verificar três nomes não demonstra independência editorial. A prosa ainda exige revisão humana. **Verificação:** testes de faixa, campos, metadados, referência ausente, modo rigoroso, JSON truncado e fluxo com dois feeds. **Para desfazer:** repor o parser e retorno original em `verificarNoticia`, remover a normalização associada, repor a interpolação anterior dos termos e o comparador anterior do site.

### EST-01 · Limitar coleta, controlar repetição e distinguir leitura parcial

**Estabilidade · média · corrigido.** `checker.js`, `detectarIdiomaEExtrairKeywords`, `reformularQueries`, `buscarGoogleNews`, `rasparArtigo`, `coletarArtigos` e `enriquecerArtigos`; `url-safety.js`; `README.md`, etapas do pipeline. A busca anterior chamava `parser.parseURL` por uma via própria. O número de artigos valia por consulta, podendo exceder o controle anunciado na interface. Campos gerados para consultas não tinham tipo ou quantidade validados.

O RSS usa o GET limitado e `parseString`. As consultas são listas curtas (até duas por rodada, seis termos), com comprimento limitado, sem consulta idêntica repetida. A extração manual continua disponível e o contador de palavras usa objeto sem protótipo. O coletor usa Map, considera as duas buscas existentes alternando resultados por posição até o limite total, normaliza URL sem fragmento e ignora registros sem título ou link HTTP(S) adequado. A extração aceita HTML/XHTML ou texto simples. Se a página falhar, pode usar descrição útil do RSS; descrição que apenas repete o título não conta como corpo. A mensagem SSE agora indica tentativa de consulta, sem prometer leitura integral. Falha isolada preserva os demais resultados. Credenciais inválidas ou quota rejeitada encerram o trabalho; chamadas Groq têm prazo de 60 s e zero retentativas automáticas pelo SDK. O teto de 2.048 tokens de saída foi preservado.

**Impacto e compatibilidade.** O limite escolhido passa a valer de fato. O subconjunto de artigos e o tempo de espera numa falha temporária podem mudar. Não há novo ranking, provedor ou coleta simultânea. **Verificação:** fluxo das duas buscas com teto três, HTML indisponível, falha de autenticação e retorno vazio. **Para desfazer:** repor a coleta por objeto e por consulta, `parseURL`, tratamento anterior de tipos e de falhas e opções originais do SDK; rever junto a IA-01 para manter a distinção entre falha e resultado vazio.

### EST-02 · Encerrar trabalho ao desconectar o stream

**Estabilidade · média · corrigido.** `server.js`, normalização e rotas de início/stream (aprox. 80–220); `checker.js` e `url-safety.js`, propagação de `signal`; `README.md`, segurança e privacidade. A desconexão antes apenas impedia escrever mais eventos. Consumir o token também liberava uma vaga mesmo que o processamento continuasse ativo.

O contador considera pendentes e ativos no mesmo teto de 150 por instância. O fechamento da resposta aborta o processamento, e o prazo global é de dez minutos. O `finally` libera contador e listener. RSS, raspador e provedor recebem o sinal. A resposta com token e a SSE indicam `no-store`. O limite prévio de 20 mil caracteres permanece. A chave recebida tem limite defensivo de 512 caracteres; máximo de artigos com tipo inesperado usa o padrão. Token UUID de uso único, TTL pendente de dois minutos, verbos, rotas e eventos foram preservados.

**Impacto e compatibilidade.** Evita trabalho posterior à desconexão e limita ocupação local. Uma chamada já recebida pelo provedor pode ter consumido cota; a hospedagem pode encerrar antes. **Verificação:** os testes de Express exercitam início, stream, reuso de token e desconexão durante Groq simulada. **Para desfazer:** retirar contador e sinal encadeado, repor o listener e os cabeçalhos anteriores e retirar apenas os novos limites de entrada. Não alterar os limites e rate limiters originais.

### SEG-02 · Evitar dados de origem e de autenticação nos logs

**Segurança · média · corrigido.** `checker.js`, extração de termos, raspador e início de `executarVerificacao`; `README.md`, postura de privacidade. O raspador incluía URL completa e mensagem externa no aviso. O fallback também registrava texto do erro do provedor. No código local do groq-sdk, `DEBUG=true` ativa saída de cabeçalhos de requisição.

Avisos agora têm texto fixo. A checagem recusa iniciar o SDK nesse modo de depuração. Nenhuma variável real foi alterada. **Efeito:** em ambiente com essa depuração ativa, a checagem falha antes de transmitir credenciais. Logs próprios do host continuam sujeitos ao administrador. **Verificação:** teste isolado de depuração, inspeção de chamadas de log e busca por padrões de credenciais. **Para desfazer:** retirar a guarda no início e repor apenas os avisos anteriores; avaliar previamente o risco de exposição.

### SEG-03 · Renderizar dados de verificação como texto

**Segurança · alta · corrigido.** `static/script/script.js`, `setVerdict`, `formatarGrau`, `urlSegura`; `static/script/historico.js`, cartões e detalhes. A nota retornada pela IA e o grau salvo localmente podiam ser concatenados em HTML. IDs de histórico também eram interpolados em atributos de eventos. Com armazenamento opcional da chave na mesma origem, conteúdo interpretado pelo navegador teria impacto relevante. A avaliação foi por leitura do fluxo de dados; não foi feito ataque.

O resultado escreve o grau com `textContent`. A função de apresentação só produz porcentagem de 0 a 100 ou N/A e reconhece o campo numérico legado. Os IDs ficam nos fechamentos dos listeners dos botões. O índice do histórico não herda protótipo; links aceitam URLs HTTP(S) absolutas sem credenciais. As partes estáticas e as partes já escapadas das telas foram preservadas. **Efeito:** um registro inválido pode perder a nota ou o destino do link. **Verificação:** teste de histórico legado e conteúdo textual. **Para desfazer:** voltar a renderização de nota anterior nas duas telas, os handlers de atributos e o helper de escape antigo. Essa reversão reduziria a proteção do histórico já existente.

### BUG-01 · Recuperar estados locais incompletos

**Bug · médio · corrigido.** `static/script/script.js`, tema, chave, `buscar`, leitura da sessão e histórico; `static/script/historico.js`, detalhes. Falha ao acessar storage podia interromper a inicialização; JSON inválido nas opções interrompia a tela. Histórico com elementos nulos ou lista de artigos inesperada podia impedir a abertura.

Tema usa o valor padrão ou o estado desta página quando necessário; leituras da chave evitam exceção e escrita malsucedida apresenta aviso. A busca valida comprimento e só navega após gravar os dados da aba. Opções ilegíveis usam os padrões, e registros sem estrutura mínima ou referências nulas são ignorados na exibição. **Efeito:** navegar da busca ao resultado requer sessionStorage disponível. A limpeza de armazenamento por terceiros não é recuperável. **Verificação:** testes originais dos modos de chave, teste do histórico e checklist manual com storage bloqueado. **Para desfazer:** repor os acessos originais nas funções apontadas e as duas guardas de estrutura do histórico, mantendo as proteções independentes de SEG-03.

### BUG-02 · Validar origem de registro ao reabrir o popup

**Bug · baixo · corrigido.** `extension/popup/main.js`, `renderJob` (aprox. 53–63). A captura já validava a URL. Na releitura de um registro, o popup atribuía diretamente a URL armazenada e construía um objeto URL sem tratamento. Um registro antigo ou danificado podia interromper a renderização. O popup reutiliza `safeUrl`, mostra host apenas em link válido e remove o link inválido. Não houve nova permissão nem mudança de versão. **Verificação:** teste original do helper, sintaxe e build para os dois manifestos; interação nativa bloqueada. **Para desfazer:** remover o novo uso/importação de `safeUrl` no popup e repor a atribuição anterior em `renderJob`.

### DOC-01 · Corrigir a referência ao repositório de origem

**Documentação · baixa · corrigido.** `README.md`, exemplo de instalação, e `extension/PRIVACY.md`, linha final. Duas referências usavam “VerificaAI” onde o proprietário informou “Verifica-AI”. Alinhados URL e diretório do exemplo ao nome indicado, sem consultar ou alterar o remoto. **Impacto:** a instrução passa a coincidir com a origem declarada. **Verificação:** busca textual nos dois arquivos. **Para desfazer:** repor “VerificaAI” nos dois links e no exemplo de diretório.

### SEO-01 · Identificar páginas públicas e separar áreas individuais

**Documentação/SEO · baixa · corrigido.** Quatro arquivos `templates/*.html`, `templates/robots.txt`, `templates/sitemap.xml` e rotas GET explícitas em `server.js` acima de `app.get('/')`. Já havia idioma, viewport, charset, título, descrições, ícone e conteúdo público em HTML. Faltavam sitemap, robots, canonical e metadados sociais. Histórico e resultado não tinham orientação específica para os buscadores.

A página inicial recebeu descrição revisada, canonical, OG, Twitter Card, imagem de marca existente, JSON-LD WebApplication e comentário no head para a futura tag oficial. Sobre recebeu os metadados públicos próprios. Histórico e resultado receberam noindex. Os novos arquivos de texto/XML estão em templates, de onde o build existente já copia para a raiz estática. As rotas Express enviam somente os dois nomes fixos. **Impacto:** buscadores podem distinguir as páginas úteis após publicação. Não houve criação de ClaimReview, depoimentos ou páginas de resultados públicas. **Verificação:** teste Express de XML, tags e 404 e comparação dos arquivos do build. **Para desfazer:** retirar metadados novos nos quatro heads, repor a descrição anterior da home, retirar os dois arquivos públicos e o par de rotas.

### ANA-01 · Medir somente visualizações autorizadas de duas páginas

**Integração opcional · informativa · implementada e testada com simulação.** `analytics.js`, `server.js`, `static/script/consentimento.js` e tabela de variáveis em `README.md`. Antes não havia integração de tráfego no código do site. A decisão foi usar o Measurement Protocol oficial no servidor, pois uma tag executada na página teria acesso ao documento de checagem. A CSP do navegador permanece restrita à própria origem nas conexões.

A configuração retorna somente um booleano. A rota de envio exige configuração completa, origem com mesmo host, JSON, opção afirmativa, UUID analítico de formato estrito e uma de duas páginas conhecidas. Campos extras são recusados. O servidor monta o corpo novo, usa HTTPS com destino fixo, limite de três segundos e sem seguir redirecionamentos. O segredo nunca é entregue ao frontend. Há controle de taxa geral da API. O backend não retransmite os cabeçalhos do visitante. **Efeitos:** exige segredo do fluxo além do ID; atribuição, sessão, dispositivo e relatórios em tempo real têm limitações. Uma falha no envio fica contida na medição. **Verificação:** testes do corpo enviado, da configuração e do provedor indisponível. **Para desfazer:** remover o registro das duas rotas e o módulo Analytics, a chamada frontend de medição e as entradas correspondentes de configuração e política. Para desativar operacionalmente basta retirar a configuração opcional do ambiente em uso.

### PRI-01 · Informar o tratamento no site e permitir escolha reversível

**Privacidade · baixa · corrigido quanto à transparência técnica.** `templates/sobre.html#privacidade`, rodapés dos quatro templates, `static/script/consentimento.js` e final de `static/style/styleglobal.css`. A política existente era da extensão. O site já usava storage para notícia, chave, tema e histórico; o complemento autorizou medição opcional.

Foi inserida seção própria em Sobre e link permanente de privacidade. O painel aparece para decisão quando a medição está configurada. Preferências já válidas continuam gerenciáveis também se a configuração ficar indisponível. Aceitar e rejeitar usam o mesmo estilo. Personalizar abre uma categoria opcional desmarcada numa primeira visita. Botões nativos, rótulo, foco e aria-expanded apoiam uso por teclado. Registra versão, data e booleano, por 180 dias de validade. A recusa cancela envio ainda pendente no navegador, remove o cookie próprio, sincroniza abas e preserva checagem e histórico. **Efeitos:** a preferência acompanha o perfil do navegador; limpeza dos dados reinicia a escolha. A exclusão não recupera eventos já encaminhados. **Verificação:** testes do consentimento e roteiro manual abaixo; contraste e renderização real carecem de ensaio. **Para desfazer:** retirar JS e regras CSS específicas, controles nos rodapés e seção nova em Sobre; desativar ANA-01 em conjunto para manter a política de consentimento.

### TEST-01 · Regressões reproduzíveis sem serviços reais

**Teste · informativo · concluído.** Novos arquivos `tests/unit/manutencao.test.js`, `tests/unit/site-manutencao.test.js` e `tests/unit/consentimento.test.js`. A suíte anterior cobria extensão e modos de chave. Cada arquivo novo usa node:test com o contrato real do componente e substitui apenas dependências externas, transporte ou DOM conforme a finalidade. Não houve alteração nos testes originais. **Impacto:** testes de contrato executáveis sem sockets, navegador ou créditos. Eles não medem aparência ou factualidade de notícias reais. **Verificação:** `npm test`; para contagem individual neste runtime, `node --test --test-isolation=none tests/unit/*.test.js`. **Para desfazer:** retirar somente os três arquivos novos de teste.

### DOC-02 · Registrar evidências da intervenção

**Documentação · informativa · concluída.** Este arquivo na raiz foi criado porque nenhum relatório anterior ocupava o nome. Contém o estado observado, inventário, ensaios, pendências e configuração futura, sem duplicar credenciais. **Verificação:** confrontar caminhos, hashes e comandos com a cópia recebida. **Para desfazer:** retirar apenas este Markdown da cópia local.

## 6. Segurança e privacidade técnica

| Superfície | Evidência na cópia local | Resultado e limite |
|---|---|---|
| SSRF e scraping | Entrada por URL no checker, lookup do agente, redirecionamentos, tamanho e porta | SEG-01 e EST-01. Não se contactaram IPs internos, serviços de metadados ou sites de terceiros. Redes públicas podem conter recursos restritos por regras próprias de uma implantação. |
| XSS e links | Resultado imediato, histórico, comparador, links de extensão | SEG-03 e BUG-02. O conteúdo de notícia continua escapado ou em textContent nas superfícies revistas. A CSP original permite script inline para handlers existentes. |
| API e abuso | Helmet, CORS opt-in, 1 MB de corpo JSON, 20 mil caracteres de notícia, enumerações, 300 requisições/15 min e 8 inícios/min por IP | Limites mantidos. CORS controla leitura pelo navegador. O host e a topologia de proxy precisam corresponder a TRUST_PROXY. Limites por instância não são globais. Não houve teste de carga. |
| Token e SSE | UUID aleatório, uso único, remoção no consumo e timer de expiração | EST-02. O token é de posse e está na URL do stream. Não compartir links de stream; o provedor de hospedagem pode registrar o caminho. O backend não inclui chave no token ou no dossiê. |
| Extensões | Manifests, código injetado por ação do usuário, origem do remetente no background/offscreen, permissões opcionais, parser SSE incremental limitado | Permissões existentes mantidas. Endpoint escolhido recebe chave apenas após confirmação. Não há Analytics na extensão. Independência do executor e descarte de chave cobertos pelos testes originais. |
| Sistema de arquivos, comandos e objetos | Rotas enviam arquivos fixos, montagens estáticas limitadas a static, build de extensão local, JSON no Express, Map e projeção de campos no checker | Não se identificou execução de shell a partir das entradas HTTP revisadas. O comando zip do build é de empacotamento local, não foi usado. Não há serialização executável de dossiês. |
| Segredos e logs | .gitignore protege env, certificados, chaves, históricos e artefatos de navegador. Inspeção por padrões de chave Groq, GitHub, AWS e chave privada, retornando só nomes de arquivos | Nenhum padrão de credencial real identificado nesta cópia. Há exemplos e fixtures sintéticas. SEG-02 evita saída conhecida de URL e de cabeçalhos. Não se pôde inspecionar histórico Git, contas, segredos de produção ou logs externos. |
| Coleta nova | Configuração com booleano público, segredo no servidor, projeção de campos no MP, CSP do site sem novas origens | ANA-01 e PRI-01. Requisições forjadas de clientes fora de navegadores podem causar ruído na contagem; o evento não serve para fins de segurança, cobrança ou avaliação científica. |

A auditoria usou análise de código, dados de teste, serviços simulados e mensagens HTTP em memória. Não houve exploração de alvos, tentativa de contornar paywall, transmissão de arquivos do projeto para scanners ou verificação dos ambientes de terceiros.

## 7. IA e metodologia acadêmica

Foram revisadas as instruções de extração inicial de idioma/termos, reformulação de buscas e emissão de dossiê. A alegação, os termos e o material jornalístico são tratados como dados delimitados. As mensagens de sistema continuam orientando o modelo a ignorar instruções contidas nesses dados. A validação posterior é importante inclusive quando o modelo desrespeita o prompt.

| Situação | Decisão implementada |
|---|---|
| Todas as buscas falharam | Erro de apuração. Não gravar um veredito como se o tema estivesse ausente das notícias. |
| Busca concluída, sem trecho utilizável | NÃO ENCONTRADA NOS SITES e grau nulo; referência vazia e nenhuma chamada final para julgar a alegação. |
| Trechos neutros, insuficientes ou irrelevantes | O prompt orienta a categoria inconclusiva. A capacidade de reconhecer irrelevância depende do modelo. |
| Evidência que sustenta ou refuta | Graus nas faixas originais; exigência de referência recuperada e posição compatível nas conclusões verdadeira/falsa. Resultados parciais preservam a faixa e categoria existentes. |
| Artigo encontrado e página inacessível | A contagem de encontrados é distinta dos trechos enviados. Um resumo RSS útil pode constituir o material analisado. Não se afirma que a íntegra foi lida. |
| Resposta vazia, truncada, malformada ou sem sustentação no contrato | Fallback limitado na fase de termos; erro técnico na análise final. Referências inventadas não são promovidas a links. |
| Percentuais e independência | Número dentro da faixa documentada ou null. Sem nova fórmula. Verificar nomes distintos não confirma autoria independente, qualidade jornalística ou probabilidade calibrada. |

A verificação de correspondência é estrutural. O texto livre da IA ainda pode fazer uma inferência incorreta ou atribuir uma fala ao veículo errado. O código não realiza auditoria semântica independente de cada frase. Também não foi conduzido novo experimento acadêmico.

## 8. Dependências e cadeia de suprimentos

**Nenhuma dependência alterada ou acrescentada.** O package-lock v3 contém 142 entradas de pacotes além da raiz; os mapas de dependências diretas e de desenvolvimento da raiz coincidem com o manifesto. Os registros de pacotes tinham URL do registro npm em HTTPS e integridade declarada. Não foram identificados registros com hasInstallScript no lock. A instalação usou cache npm, offline e com scripts desativados. `npm ls --all --offline` terminou com sucesso. Não foi feita correção automática do lock.

| Grupo | Versões resolvidas verificadas |
|---|---|
| Servidor e HTTP | Express 4.22.3, Axios 1.20.0, Helmet 8.3.0, cors 2.8.6, express-rate-limit 8.7.1, uuid 14.0.2 |
| Motor editorial | groq-sdk 0.9.1, cheerio 1.2.0, rss-parser 3.13.0 |
| Build e desenvolvimento | @playwright/test 1.64.1, @mozilla/readability 0.6.0, @fontsource/ibm-plex-mono, newsreader e source-serif-pro 5.3.0 |

O comando `npm audit --offline` retornou zero avisos usando as informações disponíveis localmente. A atualidade dessa base não foi estabelecida. Não foi enviada a árvore de dependências para serviços de auditoria. O instalador avisou sobre depreciação de duas dependências transitivas, whatwg-encoding e node-domexception. Esses avisos, isoladamente, não demonstram vulnerabilidade aplicável. Não foi confirmado CVE/GHSA que justificasse troca de versão nesta intervenção. Uma consulta futura a uma base atualizada continua útil.

## 9. Testes e validação

| Teste ou comando | Inicial | Final | Observação |
|---|---|---|---|
| `npm test` | Aprovado | Aprovado | Node 26 resumiu o modo isolado por arquivo, quatro módulos iniciais e sete finais. |
| `node --test --test-isolation=none tests/unit/*.test.js` | 18 aprovados | 45 aprovados | Mesmas asserções originais. Contagem por caso com isolamento desativado apenas no runner. |
| Motor e rede, `tests/unit/manutencao.test.js` | Não existia | 14 aprovados | RSS vazio, falha total, ausência de corpo, quota/autenticação (401 exercitado), sinal abortado, referências, grau, modo rigoroso, buscas, depuração, saída truncada, IPs e redirecionamentos simulados. |
| Express, SSE e GA4, `tests/unit/site-manutencao.test.js` | Não existia | 8 aprovados | GET das páginas/SEO e 404, entradas 400/401/413, token consumido uma vez, sinal de desconexão, Analytics desativado, rejeitado, validado e offline. |
| Preferências/site, `tests/unit/consentimento.test.js` | Não existia | 5 aprovados | Sem ID, rejeição persistente, autorização, página privada, cookie removido, expiração, abas e histórico legado. DOM em memória. |
| `node --test tests/browser/*.test.js` | 4 arquivos bloqueados por dependência, antes da instalação | 4 entradas bloqueadas por limitação do ambiente, após instalação e build | Extração e popup sem Chromium utilizável; fluxos e revisão sem permissão para porta local. Não se atribuiu reprovação funcional ao código. |
| Playwright somente extração, após instalar e antes de editar fonte | Bloqueado pelo ambiente | Mesmo bloqueio na suíte final | Chromium iniciou processo, mas falhou em socket de Crashpad com operação não permitida. |
| `npm run build:extension` | Não executado | Aprovado para Chrome e Firefox | Montagem de pacotes descompactados; sem certificação de loja ou de navegador. |
| Etapas de cópia do build estático em dist inexistente e `cmp` | Não executado | Aprovado | Evitou a etapa destrutiva do script de build; XML e robots idênticos à fonte em templates. |
| Verificação de sintaxe `node --check` | Não contabilizada | Aprovado em 31 arquivos JS/MJS | Fontes, scripts, extensões e testes do projeto. |
| Parser XML da biblioteca padrão Python, JSON-LD e referências internas | Sitemap ausente | Aprovado | XML com namespace oficial; HTMLs com alvos de navegação e recursos existentes, imagens com atributo alt; JSON-LD lido pelo teste do Express. |
| Auditoria e grafo do npm | Lock presente, sem instalação | Executados offline | Resultado limitado ao material local, conforme seção 8. |
| Comparação por imagem, foco com teclado real, fontes renderizadas, contraste e Core Web Vitals | Não executado | Bloqueado pelo ambiente | A análise de marcação e CSS não substitui medição visual ou assistiva. |
| Busca real, Groq, recebimento GA4, Search Console, Vercel | Não executado | Não executado | Nenhuma configuração externa, credencial real ou evento de produção usado. |

As regressões novas passaram em execuções dirigidas e na execução conjunta. Na tentativa auxiliar de chamar o runner de navegador pela API programática, o próprio Node 26 interrompeu o processo com uma asserção interna. A suíte foi repetida pela CLI com arquivos de teste originais, perfis redirecionados ao projeto e capturas desligadas. Resultados negativos da CLI constam acima.

## 10. Preservação

| Elemento | Situação | Evidência ou observação |
|---|---|---|
| Arquitetura | Preservada | Mesmo Express, motor, templates, SSE e extensão. Módulo pequeno de Analytics no servidor. |
| Stack | Preservada | Mesmos manifesto, lock e ferramentas. |
| Identidade visual | Preservada nos fontes existentes, com acréscimos autorizados | Logos, fotos, tipografia, tokens de cor e folhas específicas de cada tela mantiveram seus hashes. CSS global recebeu apenas regras de privacidade. Falta comparação renderizada. |
| Funcionalidades | Preservadas nos contratos exercitados | Busca, opções, quatro vereditos, chave opcional, histórico e extensões continuam presentes. Sem ensaio de produção ou confirmação de todos os fluxos em navegador. |
| Metodologia | Correção pontual documentada | Mesmas etapas, modelos e faixas. Ausência sem evidência de falsidade, fontes verificadas e limite total respeitado. |
| Integração com IA | Preservada | Groq e GPT-OSS 120B/20B, sem modelo novo. Respostas de teste simuladas. |
| Extensões | Correção localizada | Uma guarda de URL no popup e um link na política. Mesmos manifestos, versões, ícones, executor e permissões. |
| Autoria e créditos | Preservados nos arquivos examinados | Equipe e créditos mantidos. Nenhuma alteração no conteúdo acadêmico de autoria. |
| Licença | Preservada | Mesmo SHA-256 de LICENSE. |
| Vercel | Compatibilidade prevista pelo código, não testada na plataforma | Rotas Express e arquivos no build; mesmas dependências. Nenhum deploy e nenhum acesso à configuração real. |
| APIs públicas existentes | Preservadas, com validação mais estrita | POST start, GET stream, UUID e eventos existentes, JSON de erros e resultados. Dois endpoints opcionais adicionais para GA4. |

## 11. Pendências e riscos residuais

| ID · gravidade | Descrição e arquivos | Por que permanece / efeito | Decisão, autorização e impacto |
|---|---|---|---|
| P-01 · média | `server.js`, jobs e limitadores em memória | Instâncias independentes ou reinícios podem perder o token; o stream pode sofrer buffering ou limite de duração. Limitar a memória de uma instância não sincroniza as demais. | O proprietário pode validar a topologia e os tempos do host. Compartilhar estado exige autorização para infraestrutura ou mudança de arquitetura. |
| P-02 · média | `server.js` e templates, CSP com handlers e estilos inline preexistentes | A política limita origens, mas os handlers exigem exceção. Amplia o impacto de uma eventual falha de renderização futura. | Migração global dos handlers e revisão de CSP em etapa própria. Exige autorização para refatoração mais ampla e regressão visual. GA4 não afrouxou a CSP. |
| P-03 · média | `checker.js`, confiabilidade semântica | A IA pode interpretar mal uma fonte, obedecer a instrução em conteúdo externo ou considerar veículos republicadores independentes. RSS pode oferecer apenas descrição curta; disponibilidade e cobertura são variáveis. | Manter leitura humana dos documentos. Qualquer avaliação formal, nova metodologia de independência/relevância ou filtro de fontes requer decisão acadêmica e dados adequados. |
| P-04 · baixa | `templates/sobre.html#privacidade`, política e práticas externas | Faltam confirmação de responsável/canal de direitos, prazos reais da hospedagem e dos operadores e retenção escolhida na propriedade. | Proprietário deve identificar o responsável e canal legítimo, revisar acesso, exclusão e informações de transferências com orientação apropriada. Atualização documental e configuração dependem dessas informações. |

**Verificações externas pendentes, fora da contagem de defeitos:** navegadores reais e tecnologias assistivas, fluidez móvel e comparação visual; operação em serverless; cobertura atual de avisos de segurança; validação na propriedade privada do GA4 e propriedade de URL no Search Console. Nenhum desses itens exigiu substituir framework, modelo, storage, hospedagem ou design. O teste de rate limiting sob carga, a eficácia semântica de prompts em entradas reais e a latência das integrações não foram medidos.

## 12. Comparativo antes e depois

| Aspecto | Antes | Depois | Evidência |
|---|---|---|---|
| Segurança | Primeira URL validada; proxy automático desativado; graus dinâmicos em HTML | Cada salto validado; agente verifica destino; grau renderizado como texto | SEG-01, SEG-03 e testes direcionados |
| Estabilidade | Jobs ativos fora do teto, desconexão sem cancelar provedor | Ocupação combinada, prazo global e abort propagado | EST-02 e integração de desconexão |
| Checagem factual | RSS vazio podia resultar em falsidade | Inconclusivo quando falta material; falha técnica separada | IA-01 e simulação SSE |
| Validação | JSON final e metadados do modelo quase diretos | Campos projetados, faixas, citações e nomes conferidos | IA-02 e testes do motor |
| Dependências | Lock v3 já definido | Versões idênticas, instalação e grafo validados offline | Hashes e npm ls |
| Testes | 18 casos de unidade | 45 casos aprovados em memória; navegador bloqueado | Seção 9 |
| Descoberta e privacidade | Quatro páginas com metadados básicos e política da extensão | Duas páginas no sitemap; informações do site e GA4 opcional com revogação | SEO-01, PRI-01 e ANA-01 |

## 13. Comandos e efeitos

| Comando ou operação local | Finalidade e resultado | Efeito |
|---|---|---|
| `pwd`, `ls`, `rg --files`, `rg -n`, `cat`, `head`, `tail`, `sed` | Localização, inventário, contratos e inspeção dirigida | Leitura |
| `git --no-optional-locks status --short --branch`, `git rev-parse HEAD`, `git --no-optional-locks rev-parse --is-inside-work-tree` | Diagnóstico no início/fim. Git não reconheceu repositório | Leitura; sem índice, branch ou hash disponível |
| Python com pathlib/hashlib/json e leitura de arquivos | Registrar hashes e comparar conteúdo; varredura de segredos sem imprimir valores | Leitura e comparação |
| `node -v`, `npm -v`, `command -v chromium` | Confirmar runtime e binário | Leitura |
| `npm test`, `node --test --test-isolation=none tests/unit/*.test.js` e testes individuais | Baseline, validação por conjunto e suíte final | Sem escrita em fontes |
| `npm ci --offline --ignore-scripts --no-audit --no-fund --logs-max=0` | Instalação reproduzível a partir do cache e do lock | Criou node_modules |
| `npm audit --offline --logs-max=0 --json`, `npm ls --all --offline --logs-max=0` | Auditoria local e consistência do grafo | Sem alteração de dependência |
| `node --test tests/browser/*.test.js` e execução dirigida da extração | Dependência inicialmente ausente; após instalação, restrição do Chromium | Perfis temporários locais na tentativa final |
| Node com `http.createServer().listen(0, '127.0.0.1')` | Diagnóstico de porta efêmera | Bloqueado por EPERM |
| Scripts locais de edição e criação em Python, Bash e Markdown | Implementar os registros da seção 5 | Somente arquivos do inventário |
| `mkdir -p dist`, `cp -r templates/. dist/`, `cp -r static dist/static`, `npm run build:extension`, `cmp` | Verificar build pela parte não destrutiva do script, extensões e cópias de SEO | Criou dist, inexistente no início |
| Node CLI com `--test --test-isolation=none tests/browser/*.test.js`, `CAPTURE_REVIEW=0` | Executar módulos originais após build; redirecionamento apenas do caminho temporário dos perfis para o projeto | Quatro entradas bloqueadas. Tentativa prévia pela API node:test interrompida pelo runtime |
| `node --check`, xml.etree.ElementTree e HTMLParser | Sintaxe, sitemap e resolução local de caminhos dos quatro templates | Apenas leitura |
| Consulta a guias públicos do Google, ANPD e Vercel | Conferir instruções administrativas e de privacidade | Leitura de documentação pública genérica; nenhum arquivo do projeto ou conta enviado |

## 14. Controle de versão e rastreabilidade

A área .git exposta no ambiente não foi reconhecida pelo Git como repositório no início nem na revisão final. Não foi possível comparar a cópia com um commit remoto, atribuir alterações anteriores ou conhecer a staging area do proprietário. Os 65 arquivos originais foram tratados como trabalho preexistente. Houve registro dos hashes e leitura do conteúdo anterior dos arquivos editados. A comparação local identifica os 13 modificados na seção 4 e preservação dos demais 52 por conteúdo.

**Operações da manutenção:** nenhum commit, git add, staging, criação ou troca de branch, tag, merge, reset, restore, rebase, stash, pull, fetch, push, pull request ou deploy. Sem alteração de configuração global, histórico ou remoto, sem publicação de extensão, sem envio das mudanças ao GitHub. Os artefatos permanecem locais. O domínio configurado foi identificado no projeto; nenhuma conta de hospedagem foi consultada.

**Referência da cópia recebida.** Os hashes abaixo permitem distinguir o estado inicial do estado final. Referem-se a arquivos completos; não são hashes Git.

| Caminho modificado | SHA-256 inicial | SHA-256 final |
|---|---|---|
| `README.md` | `511cd6c81e392bcb9ea90d6259568240b0a20a8ee575193ffb0b7d4f2de359a9` | `1a0fd4f5863754e6ac1c889b1341145b3bc33bcf44be4f12a77e2733d4a91000` |
| `checker.js` | `4f1493f9a0ac09a3c69fb94c1d95da656fbd0246d5cd3d24803ee566756af9a3` | `6410715e62f06cfef4de4549f80e2dbfbef83472173fa47a02bbe17542f5c51b` |
| `extension/PRIVACY.md` | `8261d77218256770c461f44743f3b8f697a43c879ee4ac1021de22cfed0ee121` | `30eb64407432cedc5e132d26e54954905420d7c3f65850086b855dc0378d3c88` |
| `extension/popup/main.js` | `1dcec742c12b14829b87e716f99e44e654636e1b4ac9bee89312a36bb59e6185` | `9c621a8de6da4c6ce4c51f4876c5fbb49f5b3eb3519851f1f4387501cb3edc40` |
| `server.js` | `609826a39e32b7cf587b6f3015e85789c681efb48a167f304da9a40c27bb4568` | `a51a2ef55077f3dff002e3694057bc26d6d12d8f1d0d676c68a26d9352e9b3c5` |
| `static/script/historico.js` | `288a68bfdf8e3e5150ecd2c22f024cc9f667723817730358d4cd0f926db2fb52` | `94ec84fc93f6a4cab994c0e95bca6e88a19d7f4192bf94ecf68d009287a37ab1` |
| `static/script/script.js` | `4fcbdf91f074c71fafb45198928e50dd13a5befebb859184b72f4bb2a59dc1c6` | `d7f02b728b2df3cc2feecc05d10efbd6a8d73b00121e837102ecd933fa908b8a` |
| `static/style/styleglobal.css` | `99af96faf21f1ad650777a8fe6f4bdd4775a028f704528eaa54a9e5ad5f1522c` | `e5135252296ce8e2af94555c5ca1d0c17bfdbe4b51571c302d63a579538be3e7` |
| `templates/historico.html` | `ff4a4ef140a5ec7b675840ac9a2b5c80fa8d9335a36696345f5da6f3c025d9ac` | `90b4a1f97d5df8f5d05b310c888aac74beace928d29fd549c4b97733ce41dff8` |
| `templates/index.html` | `9e2bed8877d5e1b7084ebd516b7f534790415267796e1ea80ca84e12a8f8ad77` | `7863490b95dffc088dc813a94c0e8c86bfa300206e590780250e09cc75e262b5` |
| `templates/resultado.html` | `c318ae6a9e040f92343e073f1f0529c2ae82c642af3ecf3732a165966f4ef684` | `81c18fa7cc8c4c1ce70273e5af6b31e8b2cefe36484107e69ad81fc3ce5c66bb` |
| `templates/sobre.html` | `e0ae46b455ea8ff621a0ed398ff84c0e9ccf430da7d460bee0c426982118eb25` | `100933608100831842d88ca06a6185c6c5138b5c47d439d60363b73190f74b42` |
| `url-safety.js` | `ce2da5d4bc2b687d10c0207c4b380d543e784338ca987e5ae2a396724f8f94b2` | `1d7bd9198b1a12f6393f314f49a351fc885c9b9d813b415574fc2e311d162b6b` |

## 15. Explicação para a apresentação acadêmica

Uma demonstração pode começar com duas situações que parecem iguais na tela de um buscador. Na primeira, o buscador responde corretamente e não há texto que sustente um julgamento. Na segunda, o buscador sequer consegue responder. O VerificaAI agora representa a primeira com dados insuficientes e a segunda como erro técnico. O teste “RSS vazio conclui sem nota” mostra por que uma reclassificação como falsa seria inadequada. O teste da indisponibilidade total mostra por que também seria incorreto dizer que uma busca que falhou não encontrou nada.

Para demonstrar a rastreabilidade, examine o caso “somente referências fornecidas”. A resposta simulada traz um título alterado e um link adicional. O dossiê resultante apresenta a URL coletada e o título que veio da coleta. A banca pode conferir a asserção sem uma chave de API. Isso sustenta uma afirmação específica sobre a origem dos links. A interpretação jornalística do trecho continua sendo responsabilidade do modelo e de quem revisa o dossiê.

Para explicar a segurança de rede, acompanhe “cada salto passa pelo validador”. Um redirecionamento é outra decisão sobre qual servidor consultar. O teste usa um cliente simulado e demonstra que a segunda conexão deixa de ser feita quando a política a rejeita. O teste da resolução mista mostra o papel da verificação no momento da conexão.

Para explicar estabilidade, mostre o teste “desconectar o consumidor”. O stream começa uma chamada simulada e o cliente fecha a conexão; o sinal chega ao provedor. Para privacidade, compare o objeto de checagem com o único evento de contagem admitido. O relatório de audiência recebe somente o código da página transformado no endereço público fixo e o identificador analítico efêmero do navegador. A decisão de aceitar é um requisito antes dessa transmissão.

Essas demonstrações mostram comportamentos de software sob condições controladas. Não medem a acurácia do TCC, uso por pessoas reais, ganho de velocidade, eficácia contra toda desinformação ou posição em buscadores.

## 16. Checklist de revisão manual local

- [ ] Na raiz, conferir `node -v`, `npm -v` e executar `npm test`. Para examinar um caso basta passar o caminho do arquivo a `node --test`. O teste em memória funciona sem porta nem credenciais.
- [ ] Em ambiente que permita sockets, executar `npm start` e abrir `http://localhost:3000/`. Conferir navegação, busca, pesquisa avançada, modal de chave e troca de tema com teclado e mouse.
- [ ] Conferir início por texto, número de artigos e idiomas com os fixtures em `manutencao.test.js`. Na interface, só iniciar uma checagem real mediante decisão expressa de usar a própria cota. No modo temporário, informar a chave na página de resultado.
- [ ] Na checagem por URL, revisar com o teste de rede as políticas de HTTP(S), redirecionamento e erro de extração. Num ensaio real autorizado, usar uma matéria pública conhecida; comparar notícia, resumo e referências. Não usar endereços internos.
- [ ] Abrir resultado, comparar fontes e reabrir pelo Histórico. Rever N/A, porcentagem legada, textos, exclusão individual e limpeza. Não usar registros pessoais no ensaio.
- [ ] Enviar campo vazio e texto acima do limite na interface. Reproduzir no teste de API os corpos inválidos e erros esperados. Conferir diferença entre RSS vazio, falha externa e interrupção de stream.
- [ ] Em perfil separado de navegador, testar indisponibilidade de storage, reload da página de resultado, chave temporária e bloqueio de armazenamento. Conferir mensagens sem divulgação da chave.
- [ ] Abrir as quatro páginas em janela estreita e larga, nos temas claro e escuro. Conferir cabeçalho, logo, formulário, rodapé, painel de cookies, foco e navegação por Tab/Enter/Espaço. Verificar rolagem e leitura do último conteúdo acima do rodapé.
- [ ] Executar `npm run build:extension` e `CAPTURE_REVIEW=0 npm run test:browser` em máquina que permita perfis temporários, Chromium e loopback. Conferir captura de trecho e de página, prévia editável, histórico e reabertura do popup. Conferir Firefox e Edge reais separadamente conforme `extension/README.md`.
- [ ] Com a aplicação local ativa, abrir `/robots.txt`, `/sitemap.xml` e uma URL inexistente. Conferir status, tipo de conteúdo e as duas URLs do sitemap. Inspecionar no HTML os atributos noindex de Histórico e Resultado.
- [ ] Revisar as variáveis na seção “Configuração” do README. Confirmar a quantidade de proxies confiáveis na hospedagem antes de configurar TRUST_PROXY e manter a depuração do SDK desligada.
- [ ] Testar todos os estados do consentimento conforme a seção 22 com emissor simulado. Confirmar que a checagem e o histórico continuam disponíveis depois de recusar ou revogar.
- [ ] Se futuramente o proprietário autorizar publicação, validar SSE, tamanho/duração das execuções, perda de token entre instâncias e entrega dos arquivos de SEO na hospedagem. Registrar os resultados reais separadamente.

## 17. Conclusão da manutenção

Foram atingidos os objetivos verificáveis em código e simulação: um retorno vazio deixou de sustentar um veredito falso; links do dossiê dependem do que foi recuperado; URLs, limites e interrupções têm controles testados; os arquivos para descoberta e o consentimento opcional estão disponíveis no projeto. O histórico permanece no navegador. O número dos vereditos, a identidade editorial nos fontes, o provedor e a stack foram preservados.

A validação visual e operacional permanece parcial. A banca e o proprietário podem reproduzir os testes e inspecionar cada mudança; autorizar uma publicação, identificar responsáveis por dados, validar contas externas e julgar a interpretação editorial continuam decisões independentes. Não houve atualização automática de infraestrutura ou alteração de resultados acadêmicos.

## 18. Outros problemas encontrados durante a revisão

| Achado | Gravidade e evidência | Impacto, correção e ensaio |
|---|---|---|
| Modo de depuração do SDK | Média, implementação instalada do logger em groq-sdk | Cabeçalhos poderiam aparecer nos logs se DEBUG fosse habilitado. A execução para antes do SDK; fixture específica. SEG-02. |
| Limite do controle “Número de artigos analisados” aplicado por consulta | Média, laços antes e depois das duas buscas | Trabalho superior ao escolhido pelo usuário. Limite global com participação das duas consultas; caso determinístico com duas listas e teto três. EST-01. |
| Comparação por nome parcial e neutralidade presumida | Alta, no contexto do achado IA-02; texto de fallback do comparador | Posição de um veículo podia ser atribuída a outro ou presumida. Correspondência exata e mensagem de comparação ausente. Testes de atribuição no backend; revisão visual pendente. |
| Registro antigo da extensão com origem inválida | Baixa, chamada direta ao construtor de URL no popup | Reabertura podia falhar mesmo após captura bem-sucedida. Validação reutilizada ao exibir; helper e build verificados. BUG-02. |
| Nome divergente do repositório no suporte/instalação | Baixa, comparação com a origem expressa do proprietário | Links e diretório ajustados. Conferência textual, sem conexão ao GitHub. DOC-01. |

Esses itens estão incluídos nos grupos das seções 3 e 5 e não são contados novamente.

## 19. SEO e indexação

As páginas públicas relevantes são Pesquisa e Sobre. Ambas tinham H1 visível, título, descrição, idioma pt-br, favicon e conteúdo no HTML inicial. O novo canonical usa o domínio oficial indicado, e os cards sociais referenciam a imagem de marca local. A home descreve a checagem com evidências sem prometer duração fixa. O JSON-LD representa a aplicação web educacional, sem avaliações, organização ou premiações presumidas. O resto da interface segue no mesmo HTML e JavaScript.

A política de rastreamento libera o conteúdo público e recursos e indica o sitemap. O sitemap contém somente a raiz e /sobre. O noindex das páginas individuais pode ser lido pelos robôs porque essas páginas não são bloqueadas no robots. Um arquivo robots não controla acesso. O histórico e os resultados continuam locais ao navegador. O GET de uma rota inexistente retornou 404 no teste do Express. Express e build estático servem de base para futura publicação. O painel da Vercel e os redirecionamentos reais não foram inspecionados.

O comentário em `templates/index.html` marca o ponto de inserção da meta tag de propriedade. Não havia código de verificação no snapshot e nenhum foi inventado. Inspeção pública, reprocessamento de sitemap, medição de Core Web Vitals e confirmação de indexação dependem de validação futura. Procedimento de Search Console na seção 22. Referência: [Google Search Central, construção de sitemaps](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap).

## 20. Google Analytics

Não se identificaram no código inicial gtag.js, GTM, analytics da Vercel, Speed Insights ou outro rastreador de tráfego. O CSS já solicitava fontes do Google Fonts; isso é uma conexão externa independente da medição. Não foi inspecionada eventual instrumentação adicionada fora do repositório pelo provedor de hospedagem.

A implementação usa exclusivamente o Measurement Protocol GA4, com controle local equivalente ao bloqueio prévio de coleta. Não há tag de navegador, script remoto, dataLayer, plug-in de Analytics na extensão nem pings de Consent Mode. A escolha pelo envio no servidor evita abrir a CSP ou permitir a uma tag analisar formulários, URLs de links ou storage da página. O mecanismo de Consent Mode para tags não foi instalado.

| Estado | Comportamento |
|---|---|
| Ausência de ID válido ou segredo | Configuração pública responde com ativo falso. Sem primeira solicitação de consentimento, cookie analítico ou envio ao Google. Uma escolha anterior válida pode ser administrada. |
| Antes de escolher ou depois de rejeitar | A página consulta apenas sua configuração local de disponibilidade; não envia page_view. A rejeição é registrada localmente quando possível. |
| Aceite | Na raiz ou em /sobre, o navegador cria ou reutiliza um UUID em cookie de sessão e envia uma visita por carregamento do documento. Apenas a enumeração da página, UUID e booleano de consentimento seguem para o Express. |
| Encaminhamento | O servidor valida a entrada e monta `page_view` com `page_location` fixo e `client_id`. Informa negação de uso e personalização publicitários. Não encaminha IP, user-agent, referer, cookies ou cabeçalhos do navegador. A conexão externa é do servidor. |
| Resultado e histórico | Preferências disponíveis quando apropriado. Nenhum evento de visita ou de checagem é enviado nessas páginas. |
| Revogação, mudança em outra aba ou validade encerrada | Cessa a autorização local, cancela requisição do navegador ainda pendente e expira o cookie próprio. Um pedido já recebido pelo servidor pode concluir. A limpeza local não apaga dados históricos do Google. |
| Falha da medição | Sem retentativa automática ou dependência do fluxo editorial. O frontend não usa a resposta para autorizar ou concluir uma checagem. |

**Eventos e dados excluídos.** Não há captura de cliques, formulários, buscas, rolagem, downloads, engagement, início/fim de checagem, erro descritivo, títulos dinâmicos ou navegação individual de resultados. Não há envio de query string, fragmento, URL de artigo, texto, prompt, resposta, dossiê, histórico, conteúdo de storage, e-mail, chave, User-ID ou endereço de referência. Apenas o identificador analítico opcional de sessão tem finalidade de contagem. O proprietário deve manter Google Signals, integrações publicitárias e medição otimizada desligados na propriedade. As configurações externas ainda não foram verificadas.

O protocolo permite contar eventos, mas uma implementação exclusivamente no servidor fornece relatórios parciais. Não se enviam sessão GA, atribuição de origem, identificação de dispositivo ou tempo de envolvimento. Um HTTP 2xx do coletor não prova que o evento apareceu em relatório. [Documentação do Measurement Protocol](https://developers.google.com/analytics/devguides/collection/protocol/ga4) · [Validação oficial dos eventos](https://developers.google.com/analytics/devguides/collection/protocol/ga4/validating-events).

## 21. Inventário de cookies e armazenamento

Antes da manutenção, não foram identificadas gravações explícitas de cookie, cabeçalho Set-Cookie da aplicação, IndexedDB nem script analítico. A política abaixo descreve o comportamento nos fontes. A coluna de consentimento descreve o controle implementado, sem emitir parecer jurídico.

| Nome | Tecnologia | Finalidade | Duração | Responsável técnico | Categoria | Requer consentimento na aplicação |
|---|---|---|---|---|---|---|
| verificai_theme | localStorage do site | Tema escolhido | Até alteração/limpeza | Site/navegador | Preferência funcional | Ação de escolha de tema; fora da medição |
| groq_key_temporary | localStorage do site | Preferência por chave temporária | Até alteração/limpeza | Site/navegador | Preferência de segurança | Escolha no modal |
| groq_api_key | localStorage do site | Reusar a chave opcional | Até modo temporário ou limpeza | Site/navegador | Credencial funcional | Opção de salvamento no modal |
| verificai_historico | localStorage do site | Dossiês locais e notícia submetida | Até 50 itens, exclusão/limpeza, sem prazo por relógio | Site/navegador | Histórico funcional | Ligado à checagem, não enviado ao GA4 |
| noticiaParaVerificar, opcoesVerificacao | sessionStorage | Passar notícia e opções para a página de resultado | Sessão da aba, substituição ou limpeza | Site/navegador | Funcional | Necessário ao fluxo entre telas |
| Chave temporária | Memória da página/worker | Realizar a solicitação | Até uso, fechamento ou descarte pelo contexto | Site ou extensão | Credencial funcional | Entrada explícita |
| settings | storage.local da extensão | Endpoint, modo, tema e opções | Até alteração ou limpeza do perfil/extensão | Extensão | Preferência funcional | Configuração no popup |
| groq_api_key da extensão | storage.local da extensão | Chave opcional isolada da chave do site | Até remoção, troca de modo ou limpeza | Extensão | Credencial funcional | Opção de salvar |
| jobs | storage.local da extensão | Apurações ativas, histórico e rascunhos | Até 50 concluídos e 10 outros não ativos, além dos ativos; exclusão manual | Extensão | Funcional | Ação de captura e confirmação de envio |
| ui, captureError | storage.local da extensão | Tela selecionada e aviso de captura | ui até alteração; aviso removido ao ler ou limpar | Extensão | Funcional | Sem medição |
| pendingJobs e execução ativa | Memória da instância Express | Ligar POST ao SSE e processar com a chave | Pendente até 2 min ou consumo; ativo até encerramento, limite de 10 min ou limite do host | Servidor do VerificaAI | Funcional | Ação de checagem |
| verificai_consentimento | localStorage do site, novo | Guardar somente versão 1, data e analíticos sim/não | Validade lógica de 180 dias. O registro pode permanecer fisicamente até substituição ou limpeza | Site/navegador | Preferência de privacidade | Guarda a escolha explícita |
| verificai_ga | Cookie próprio de sessão, novo e opcional | Identificador aleatório de medição do navegador | Sem Max-Age na criação; sessão do navegador, sujeito a restauração de sessão, removível por revogação | Site/navegador | Analítico | Sim, antes da criação |

O site mantém separado o histórico da escolha de Analytics. A preferência “não salvar” controla a chave e não desliga o histórico. Há limpeza de registros do site na área Histórico e da extensão no popup. A seção pública explica a remessa à API/Groq, a busca de termos no Google News, o acesso a fontes, Google Fonts, a possibilidade de processamento internacional e o papel do provedor de hospedagem. Não se presume retenção específica desses terceiros. O novo painel não introduz conta, perfil individual de publicidade nem preferência pré-marcada na primeira escolha. A categoria de preferências funcionais existentes continua controlada pelas ações próprias do produto.

Nenhum cookie de terceiro foi criado pela integração implementada, e o navegador não acessa o domínio analítico por meio dela. Qualquer cookie externo, se criado por outra origem ou por configuração fora do projeto, não pode ser removido pelo site. Após mudança relevante de finalidade, incrementar a versão aceita e gravada em `consentimento.js` e atualizar o texto antes de publicar. Para a revisão do responsável: [Guia orientativo da ANPD sobre cookies e proteção de dados pessoais](https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia-orientativo-cookies-e-protecao-de-dados-pessoais.pdf).

## 22. Manual do proprietário

### Configurar GA4 posteriormente

1. Na conta do responsável, abrir [Google Analytics](https://analytics.google.com/). Em Administrador, criar ou selecionar uma conta apropriada e criar uma propriedade GA4 para o projeto. Escolher fuso e moeda aplicáveis. Não usar uma propriedade de terceiros.
2. Em **Fluxos de dados**, adicionar um fluxo **Web** para `https://verifica-ai-five.vercel.app`. Obter o **ID de medição** exibido no fluxo, iniciado por G-. Deixar a medição otimizada desativada. O projeto não requer colar a tag de instalação no HTML.
3. No mesmo fluxo, abrir **Segredos da API do Measurement Protocol**, criar um segredo com nome reconhecível e guardá-lo no gerenciador de segredos do responsável. O valor privado é diferente do ID público. Não o inserir em HTML, no histórico de comandos, em issue ou no repositório. [Procedimento oficial](https://developers.google.com/analytics/devguides/collection/protocol/ga4/sending-events).
4. Antes de qualquer ensaio conectado, revisar **Coleta de dados**, manter Google Signals desativado e evitar vinculações a Google Ads, compartilhamentos opcionais ou recursos de publicidade. Em **Retenção de dados**, escolher o menor período compatível com a finalidade e revisar a opção de renovação a cada atividade. Registrar a decisão real na política. [Configuração de propriedade](https://support.google.com/analytics/answer/9304153?hl=pt-BR) · [Retenção do GA4](https://support.google.com/analytics/answer/7667196?hl=pt-BR).
5. Localmente, sem instrumento externo, basta `npm start` com ambas as variáveis ausentes. Para testar **a lógica** de aceite/envio com emissor simulado, usar `node --test tests/unit/consentimento.test.js tests/unit/site-manutencao.test.js`. Os IDs sintéticos nos testes nunca são aplicados à configuração do site.
6. Para **ensaio manual em navegador sem contaminar a propriedade**, abrir um perfil de teste com a aplicação local iniciada. Usar interceptação local no navegador para substituir **somente** a resposta GET `/api/analytics/config` por JSON `{"ativo":true}`, mantendo o servidor sem as variáveis. Pode-se usar as substituições locais de resposta do painel Network do Chromium. Recarregar a página. O POST permanece na API local desativada e nenhuma mensagem segue ao Google. Remover a substituição e limpar os dados desse perfil depois.
7. Se o proprietário decidir configurar uma propriedade própria de **teste** e autorizar expressamente uma transmissão real futuramente, as duas variáveis lidas por `analytics.js` são `GA4_MEASUREMENT_ID` e `GA4_API_SECRET`. O README confirma que .env não é carregado automaticamente. Em Bash, fornecer os valores interativamente no terminal do processo:

   ```bash
   read -r -p 'ID de medição do fluxo de teste: ' GA4_MEASUREMENT_ID
   read -r -s -p 'Segredo do fluxo de teste: ' GA4_API_SECRET
   echo
   export GA4_MEASUREMENT_ID GA4_API_SECRET
   npm start
   ```

   Ao terminar o ensaio, parar a aplicação e retirar essas variáveis do shell com `unset GA4_MEASUREMENT_ID GA4_API_SECRET`. Configuração com apenas um valor não ativa a medição. A configuração é lida ao inicializar o servidor.
8. Na **Vercel**, futuramente, abrir o projeto correto, **Settings → Environment Variables**, inserir os dois nomes para o ambiente escolhido e tratar o segredo como sensível. Separar teste e produção. Confirmar que o site usa as rotas Express. As variáveis passam a valer numa implantação posterior decidida pelo proprietário. Nada foi configurado nesta manutenção. [Variáveis de ambiente da Vercel](https://vercel.com/docs/environment-variables/managing-environment-variables).
9. Para conferir o formato sem enviar uma visita à produção, usar primeiro os testes de corpo em memória. Para validação externa futura, a documentação oferece um endpoint de validação do Measurement Protocol separado da coleta. Não colocar segredos em captura de tela ou URL de navegador. Na propriedade de teste autorizada, conferir o relatório de eventos depois do processamento. Não usar a mera resposta 204 da API como confirmação de contabilização.

### Exercitar consentimento e conferir os dados

1. Em contexto limpo com a substituição local do passo 6, usar as abas **Network** e **Application/Armazenamento** das ferramentas de desenvolvimento. Na primeira visita, verificar que houve somente consulta à configuração da própria aplicação, que falta o cookie verificai_ga e que não há requisição pageview ou ao domínio Google Analytics.
2. Usar o teclado para escolher **Personalizar preferências**. Conferir que “Analíticos” começa desmarcado. Salvar assim, ou escolher **Rejeitar não essenciais**. Recarregar. A escolha deve persistir, sem envio de visita, mantendo disponíveis pesquisa, tema, Sobre e histórico.
3. Usar o controle permanente no rodapé para **Aceitar todos**. Em Pesquisa ou Sobre, inspecionar o POST local: somente pagina, cliente e consentimento. Conferir código de página fixo, ausência de texto, URL individual, query, fragmento, título, referer, chave e dossiê. O ID de cliente é exclusivamente o identificador de medição daquele cookie. O teste do servidor comprova separadamente quais campos ficam no evento externo.
4. Navegar por Histórico e Resultado no perfil de teste, sem submeter dados reais. Confirmar ausência de medição de visita nessas páginas. Abrir outra aba da mesma origem e revogar a autorização pelo rodapé. Confirmar remoção de verificai_ga e bloqueio de novos envios em ambas; a escolha deve passar a analiticos falso. O histórico funcional não deve ser apagado.
5. Testar recusa e aceite também no tema escuro, em janela estreita, com zoom ampliado e por teclado. Conferir foco ao abrir e ao salvar, leitura do link da política, igualdade dos botões e possibilidade de usar o site sem fazer escolha. Simular indisponibilidade do endpoint no navegador e confirmar que ela não impede o uso do site.

### Configurar Search Console e acompanhar a pesquisa

1. Abrir [Google Search Console](https://search.google.com/search-console/) usando a conta do proprietário. Escolher **Adicionar propriedade → Prefixo do URL** e informar exatamente `https://verifica-ai-five.vercel.app/`. Esse método corresponde ao host específico; não exige administrar o DNS de vercel.app.
2. Em métodos de verificação, escolher **Tag HTML**. Copiar a meta tag fornecida para essa propriedade. Inserir a tag completa no **head de templates/index.html**, onde há o comentário “Search Console: inserir aqui…”. Inspecionar o HTML local. Manter o token real após a verificação.
3. Somente após revisão e decisão do proprietário, publicar a versão preparada. Conferir o HTML entregue na raiz pública, sem login, e clicar em **Verificar** no Search Console. O comentário local não verifica a propriedade por si só. [Verificação oficial de propriedade](https://support.google.com/webmasters/answer/9008080?hl=pt-BR).
4. Abrir **Sitemaps**, enviar `sitemap.xml` da propriedade e conferir status de leitura e URLs descobertas. Antes, conferir em produção retorno 200 de sitemap e robots e se os locais listados correspondem à raiz e a Sobre.
5. Em **Inspeção de URL**, inserir a URL completa da home e, depois, de Sobre. Comparar canonical indicada e a selecionada pelo Google, verificar se o rastreamento é permitido e usar **Testar URL publicada**. Se a página for elegível, usar **Solicitar indexação**. O Google controla o prazo e a seleção. [Google Search Central](https://developers.google.com/search/) · [Solicitar novo rastreamento](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl).
6. Em **Desempenho → Resultados da pesquisa**, observar consultas, cliques, impressões e páginas quando houver dados. Em **Indexação → Páginas**, investigar bloqueio por robots, noindex, duplicidade/canonical, rastreada e não indexada ou erro de servidor. A exclusão de Histórico e Resultado é esperada. Conferir novamente após correções futuras. Nenhuma posição, impressão, visita ou indexação foi observada nesta manutenção.


### Complemento de 1º de dezembro de 2026 — prints originais no guia da Groq

O diálogo do site e das extensões agora mostra quatro capturas reais de 1366 × 742, em ordem, com uma seta por tela. Os arquivos gerados em `static/img/` são `groq-01-entrar.png`, `groq-02-criar-chave.png`, `groq-03-configurar-chave.png` e `groq-04-copiar-chave.png`. A última imagem recebeu duas tarjas opacas gravadas nos pixels, sobre a chave e sobre o trecho visível na listagem de fundo. Os PNGs do guia foram exportados sem os metadados originais. A captura bruta anterior permanece na raiz e contém uma credencial exposta. Recomenda-se revogá-la no console da Groq.

Em `static/script/guia-groq.js`, as quatro fotos substituem as seis etapas anteriores. Em `static/style/styleglobal.css`, o diálogo ampliado mantém a proporção das imagens e posiciona as setas junto aos controles. Em `scripts/build-extension.mjs`, a lista de recursos inclui os quatro PNGs. Em `tests/unit/guia-groq.test.js`, o teste verifica ordem, legendas alternativas, dimensões dos arquivos, navegação e retorno de foco. As cópias locais em `dist/static` e `dist/extension/{chrome,firefox}` receberam os mesmos recursos. As extensões e o site não foram publicados.

Validação local com `node --test --test-isolation=none tests/unit/*.test.js`: 49 testes aprovados antes e 49 após. Uma comparação RGBA com ImageMagick confirmou igualdade de todos os pixels com os originais, exceto nas duas áreas censuradas, verificadas como preto opaco. A suíte usa um diálogo simulado. Não houve validação visual em navegador nesta rodada.

O link direto ao painel recebeu o estilo do botão do guia. O CSS em `static/style/styleglobal.css` reserva espaço para a navegação e dimensiona a captura completa pela largura e altura disponíveis, com setas relativas à imagem. As cópias CSS em dist do site, Chrome e Firefox foram atualizadas. Os 49 testes unitários passaram. A verificação de layout via Playwright foi bloqueada na inicialização do Chromium por restrição do ambiente.

No modal da chave no site, os dois atalhos receberam rótulos curtos e colunas de mesma largura, com empilhamento automático em espaço estreito. Arquivos: static/style/styleglobal.css e templates/{index,historico,resultado}.html, com as cópias locais correspondentes em dist.
Na primeira captura do tutorial, a seta foi ocultada via CSS para dar o mesmo destaque a todos os métodos de login. Ajuste aplicado no site e nas duas extensões locais.
Na tela de apuração, static/script/script.js e sua cópia local em dist agora exibem o cartão com display flex, preservando o alinhamento central da animação e dos indicadores definido em style-resultado.css.
