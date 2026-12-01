# VerificaAI — Guia da chave Groq e auditoria de consumo

**1º de dezembro de 2026 · Etapa local do TCC.** A referência desta etapa é a cópia entregue com a manutenção anterior já aplicada. O pedido estava em `writing-block(1).md`. O relatório anterior foi lido e preservado. Foram registrados hashes SHA-256 antes de editar os fontes. As consultas externas limitaram-se a material público, inclusive a página de entrada da Groq sem autenticação.

## A. Resumo executivo

A opção de obter uma chave antes levava diretamente ao console em inglês. Agora há um guia expansível na própria configuração, com duas capturas do console, orientação de segurança e retorno ao campo real. O atalho para quem já conhece a Groq continua disponível.

O diagnóstico mostrou que idioma, palavras-chave e primeiras consultas já eram produzidos juntos. A comparação de fontes e o dossiê também já ocupavam uma única chamada. Uma economia verificável veio de retirar texto duplicado e espaços introduzidos pelo próprio formatador do pedido final. Na amostra controlada, o pedido final passou de 2.506 para 2.220 unidades UTF-16, preservando os trechos e as referências. Outra alteração impede iniciar o SDK se o cancelamento ocorrer na transição para uma etapa. Os clientes passaram a distinguir chave recusada de limite atingido durante a apuração.

Os 45 testes iniciais passaram. Ao final foram 49 aprovados. Os pacotes descompactados para Chrome e Firefox foram gerados. Os quatro pontos de entrada de teste em navegador esbarraram em restrições do ambiente. Não há medição real de tokens, latência, taxa de acerto de cache ou qualidade factual.

## B. Tutorial Groq

**Onde encontrar.** Abrir a configuração da chave em Pesquisa, Histórico ou Resultado. Na extensão, abrir Chave API. Escolher **Obter chave Groq · passo a passo**. “Ir direto ao painel da Groq” continua independente. O guia usa a abertura nativa de details/summary, mantém a preferência já selecionada e não dispara análise. Após o retorno do console, o botão final fecha o guia e leva o foco à chave ou à opção temporária quando o campo está desabilitado.

**Percurso.** Explicação inicial da chave pessoal e do plano gratuito; acesso ao console em outra aba; entrada ou cadastro; localização de API Keys; criação, nome opcional e cópia; retorno ao formulário; confirmação no modo escolhido. O texto distingue salvar a configuração da extensão, enviar a prévia para análise e confirmar uma chave quando o site já aguarda uma checagem na página de resultado. As dúvidas frequentes cobrem reutilização, perda, remoção, chave inválida e renovação de limite. O histórico tem controles próprios.

**Origem das imagens.** Em 01/12/2026 foi aberta a página pública de chaves. O menu exibia API Keys e a área de acesso oferecia Google, GitHub, SSO ou e-mail. A página oficial também identifica o controle de criação como Create API Key. Foram extraídos dois recortes JPEG da navegação pública, inspecionados visualmente. O destaque de API Keys pertence à interface real. Nenhuma chave, sessão pessoal, conta ou dado de pagamento foi usado. O endereço no campo de entrada é o exemplo da própria página. Nenhuma redação de segredo foi necessária.

| Imagem local | Dimensão e tamanho | Uso |
|---|---|---|
| static/img/groq-entrada.jpg | 377 × 381, 17.559 bytes | Reconhecer as opções de entrada e o botão de e-mail |
| static/img/groq-api-keys.jpg | 350 × 44, 2.343 bytes | Localizar API Keys entre Playground e Dashboard |

**Acessibilidade e limites.** As ações têm nomes em português, os termos em inglês coincidem com a interface externa, e as imagens têm legenda, texto alternativo e largura adaptável. A lista é numerada, as etapas permanecem legíveis sem imagens, o modal admite rolagem vertical e os controles usam foco visível. No popup, abrir o console pode fechar a janela da extensão; a instrução orienta reabri-la. O guia compartilha os mesmos fontes nos dois builds, com imagens locais e sem novos domínios na CSP.

**Capturas pendentes.** O formulário autenticado de criação e a tela de cópia não foram fotografados. A tentativa de capturar o modal local vazio pelo Firefox falhou ao inicializar em modo headless; o navegador integrado bloqueou URLs file. O botão de retorno indica o controle real na própria interface. Para completar as figuras, o proprietário pode fornecer recortes do botão de criação e do campo vazio no VerificaAI. Para ilustrar a cópia, recortar apenas o controle “copiar”, excluindo integralmente a região do segredo. Em `static/script/guia-groq.js`, há pontos comentados nas etapas de criação e de retorno para acrescentar figuras com alt e legenda. Incluir novos arquivos no build da extensão. Não há imagens fictícias ou espaços visíveis reservados.

Referências públicas: [Console](https://console.groq.com/), [API Keys](https://console.groq.com/keys), [Quickstart](https://console.groq.com/docs/quickstart).

## C. Mapeamento do consumo de IA

O site e a extensão chamam a mesma API. Extração de texto do popup, POST de início, stream, RSS, scraping, histórico e tutorial não fazem chamadas próprias à Groq. No servidor, o modelo escolhido acompanha todas as etapas. O padrão é openai/gpt-oss-120b; a outra opção existente é openai/gpt-oss-20b. Cada chamada configura esforço medium, JSON object, máximo de 2.048 tokens de conclusão, 60 segundos e zero retentativas automáticas pelo SDK.

| Etapa em checker.js | Modelo | Chamadas anteriores | Chamadas posteriores | Tokens anteriores | Tokens posteriores | Dependência, tamanho e falha |
|---|---|---:|---:|---|---|---|
| detectarIdiomaEExtrairKeywords | Selecionado | 1 após entrada utilizável | 1; 0 se já cancelada | Não medidos | Não medidos | Notícia → idioma, termos e duas buscas. Exemplo de entrada simulada: 953 caracteres contando sistema e usuário. Falha recuperável usa contagem local de palavras. |
| reformularQueries em coletarArtigos | Selecionado | 0–2 | 0–2; verifica cancelamento | Não medidos | Não medidos | Se houver menos de três artigos, usa notícia, termos e número da tentativa. 660 caracteres por pedido na amostra. Consultas idênticas já consultadas são ignoradas pelo coletor. Falha recuperável deixa a rodada sem novas consultas. |
| verificarNoticia | Selecionado | 0–1 | 0–1; verifica cancelamento | Não medidos | Não medidos | Trechos válidos → análise, comparação, veredito e dossiê em uma resposta. Na amostra, 2.506 → 2.220 caracteres. Truncamento, estrutura inválida e citação incompatível geram erro. |
| Resultado sem evidências ou falha total do RSS | Nenhum na decisão terminal | 0 finais | 0 finais | Sem geração final | Sem geração final | Consulta concluída sem material pode terminar inconclusiva. Falha de todas as consultas permanece erro técnico. |

O total normal pode ir de duas chamadas, com material suficiente na primeira busca, até quatro com as duas reformulações e um dossiê. Uma chave recusada na primeira chamada encerra o fluxo ali. Uma URL que falha antes da extração de termos pode consumir zero chamadas. Nenhum fallback entre modelos foi encontrado. O orçamento mais volumoso tende a estar no pedido final, que inclui a alegação, metadados, URLs e até 1.200 unidades de texto por artigo. As reformulações também reenviam a alegação, o que pesa mais em textos longos. O teto do projeto é de 20 artigos; o RSS e o raspador não usam IA para enriquecer cada artigo.

## D. Alterações técnicas e revisão independente

| ID, arquivos e localização | Problema, decisão e efeito | Verificação e reversão manual |
|---|---|---|
| GUI-01 · templates/index.html, historico.html e resultado.html; extension/popup/index.html; static/script/guia-groq.js; static/style/styleglobal.css | O link sozinho não explicava a configuração. Inclusão de guia nativo, imagens, FAQ, rolagem no modal e retorno de foco. A configuração temporária não muda ao abrir o guia. Nenhuma economia direta; pode evitar confusão entre chave inválida e necessidade de criar outra. Um guia aberto ocupa mais altura e requer rolagem em telas pequenas. | Abrir e fechar com teclado, seguir atalho, voltar à chave nos dois modos. Para desfazer, retirar detalhes, script e CSS do guia e restaurar os rótulos dos links. |
| GUI-02 · static/img/groq-entrada.jpg, static/img/groq-api-keys.jpg e scripts/build-extension.mjs | Fornece referências visuais autênticas e copia os três recursos compartilhados (dois JPEGs e o script) para assets dos dois pacotes. Não requer permissão de host, serviço externo nem imagem de conta. A aparência do console pode mudar. | Conferir os JPEGs e os recursos empacotados. Para desfazer, retirar os dois JPEGs, as figuras e o laço de cópia acrescentado ao build; coordenar com GUI-01. |
| IA-01 · checker.js, verificarNoticia | O aviso sobre instruções em conteúdo externo era idêntico no sistema e no pedido do usuário. Manteve-se o aviso no sistema, as tags, todas as regras de fontes, o esquema, o texto da notícia e os limites. Retiraram-se também os seis espaços de formatação antes de três linhas de cada registro, sem alterar seu texto editorial. Diminui a entrada montada. A equivalência semântica em modelo real ainda requer avaliação. | Comparar mensagens do cenário da seção E e testar trechos adversariais antes de atribuir desempenho ao modelo. Para desfazer, reinserir a interpolação do aviso após a abertura do prompt do usuário e a indentação das linhas Fonte, trecho e URL. |
| IA-02 · checker.js, entrada das três funções que chamam Groq | O sinal já era repassado ao SDK. Agora a função consulta o sinal imediatamente antes de construir o cliente. Impede iniciar uma operação já cancelada entre etapas; a interrupção de operações em curso segue pelo sinal anterior. Não há economia garantida de créditos em solicitações já recebidas pela Groq. | Teste de cancelamento no evento de progresso da etapa 1. Para desfazer, remover apenas as três novas guardas; manter o sinal nas chamadas e a guarda original da verificação. |
| LIM-01 · server.js, catch do stream; static/script/script.js, evento error; extension/shared/client.js, consumo do SSE | Antes o servidor distinguia 401 e 429, mas os clientes descartavam a distinção. Agora recebem códigos opcionais para chave ou limite. Em 429, zero no cabeçalho de requisições diárias permite explicar a cota diária; o prazo só aparece com Retry-After numérico positivo aceito. Fora disso a mensagem permanece genérica. A extensão compõe seu próprio texto para não exibir erros brutos de APIs alternativas. Nenhum reenvio ou mudança no modelo. | Testar os dois cenários de 429 e revisar a chave pelo modal. Para desfazer, retirar os campos opcionais e o tratamento específico nos clientes; manter rate limiting e maxRetries. |
| TEST-01 · tests/unit/guia-groq.test.js, tests/unit/manutencao.test.js, tests/unit/site-manutencao.test.js | Quatro regressões novas para montagem do guia, links, recursos, foco, cancelamento entre etapas e limites com/sem cabeçalho confiável. Mocks não consomem cota. | Executar npm test. Para desfazer, remover somente o novo arquivo e os dois casos acrescentados aos arquivos existentes. |
| DOC-01 · este relatório | Registro separado da etapa anterior, com decisões, fontes, limites e roteiro de comparação. | Conferir seções A–L e inventário. Para desfazer, retirar apenas este relatório. |

## E. Comparativo de eficiência

Ensaio local com código inicial e final, Axios e Groq simulados, alegação “Boletim de teste”, idioma pt, resumo médio, uma matéria “Boletim - Jornal”, URL de fixture e o mesmo trecho “Uma descrição do documento.”. O RSS oferece uma única URL e as reformulações retornam a mesma consulta. A resposta final simulada refuta a data, com grau 15 e citação do artigo. O backend validou e devolveu o mesmo dossiê nos dois casos.

| Indicador dessa verificação | Antes | Depois | Diferença | Tipo de medição |
|---|---:|---:|---:|---|
| Chamadas ao método de completions | 4 | 4 | 0 | Contagem com mock |
| Entrada da chamada final, soma do conteúdo de mensagens | 2.506 | 2.220 | −286 | Comprimento das strings JavaScript, sem envelope HTTP |
| Entrada de todas as chamadas | 4.779 | 4.493 | −286 | Mesma unidade. Termos 953, duas reformulações de 660 cada |
| Artigos, trechos e referências utilizáveis | 1 | 1 | 0 | Comparação da fixture e resposta validada |
| Saída factual simulada | FALSA, grau 15 | FALSA, grau 15 | Dossiê idêntico | Resposta programada |
| Tokens de entrada, saída, total e cache | Indisponíveis | Indisponíveis | Não calculada | Sem requisição real e sem tokenizador do modelo |
| Latência de processamento nas integrações reais | Não medida | Não medida | Não calculada | Tempos do runner não representam uso real |
| 429 com espera válida | Mensagem genérica no cliente | Prazo oferecido pelo provedor | Informação recuperada | Teste Express/SSE em memória |

Os 286 caracteres dizem respeito a um artigo. O trecho editorial preservou seu tamanho integral dentro dos limites preexistentes. O corte de formatação varia com o número de registros. Não se converteu essa medida em percentual de economia financeira, número de tokens ou aumento diário de verificações.

## F. Impacto no plano gratuito

Na tabela pública consultada em 01/12/2026, ambos os modelos GPT-OSS constavam com referências de **30 requisições/minuto, 1.000/dia, 8.000 tokens/minuto e 200.000/dia** no plano gratuito. A conta/organização pode ter condições diferentes e a tabela pode mudar. Os números não foram incorporados ao código. O catálogo informa janela de 131.072 tokens e máximo de conclusão de 65.536 nesses modelos. A janela do modelo, o limite da conta e o teto local por resposta são três coisas diferentes. [Limites](https://console.groq.com/docs/rate-limits) · [Modelos](https://console.groq.com/docs/models).

Nos cabeçalhos x-ratelimit-limit/remaining/reset, o sufixo requests refere-se à janela diária de requisições e tokens à janela por minuto de tokens. Retry-After em uma resposta 429 indica segundos de espera; o serviço pode omiti-lo. O código não deduz a causa apenas do status. O cabeçalho de tokens por minuto não permite inferir o saldo diário de tokens. O limitador do próprio VerificaAI também pode retornar 429 antes do job; a mensagem de cota da Groq é reservada à falha do provedor durante o stream.

Textos longos e várias fontes podem atingir primeiro o orçamento de tokens por minuto. Uma busca com poucos resultados pode gastar mais requisições com reformulações. Sem o histórico de uso da conta e o usage das respostas reais, não é possível estimar quantas checagens extras caberão na cota.

O cache do provedor é automático para 20B e 120B e depende de prefixos idênticos. Um acerto não é garantido; a Groq documenta que os tokens em cache são abatidos dos limites após o processamento. O retorno pode conter usage.prompt_tokens_details.cached_tokens. A API também fornece prompt_tokens, completion_tokens e total_tokens quando disponíveis. Não se introduziu armazenamento próprio de prompts, métrica no GA4 nem painel de saldo. O SDK instalado é groq-sdk 0.9.1; o código JavaScript já encaminhava max_completion_tokens, reasoning_effort e response_format no corpo. Foi conferida a forma dos cabeçalhos em APIError no SDK local; o suporte de ponta a ponta na conta não foi testado. O modo json_object permanece complementado pela validação do dossiê no backend. [Cache](https://console.groq.com/docs/prompt-caching) · [Raciocínio](https://console.groq.com/docs/reasoning) · [Referência da API](https://console.groq.com/docs/api-reference).

## G. Otimizações avaliadas e descartadas

| Alternativa | Economia possível | Motivo da decisão |
|---|---|---|
| Usar sempre 20B nas fases auxiliares ou esforço low | Possível menor custo de processamento ou resposta mais rápida | Os dois modelos admitem esforços low, medium e high. Um modelo menor não garante menos tokens e pode gerar consultas menos representativas. Não havia avaliação real de cobertura multilíngue. |
| Baixar o teto de 2.048 tokens | Reduz o máximo de uma saída, inclusive raciocínio | Um teto alto não equivale a consumo integral. Uma resposta truncada pode perder termos ou partes do dossiê. Preservados esforço e limites. |
| Eliminar reformulações quando a primeira busca é escassa | Até duas chamadas a menos | Isso também pode eliminar a única busca que encontra evidência contraditória. Já existe limite de rodadas e deduplicação exata de consultas. |
| Reordenar regras, exemplos e evidências para favorecer cache | Possível reuso de prefixos mais longos | Sem telemetria real de cache ou comparação da sensibilidade à ordem. Não se alterou a ordem das evidências ou a prioridade das regras metodológicas. |
| Truncar mais, resumir por IA ou descartar matérias por título parecido | Menor volume de contexto; resumo adicionaria uma chamada | Risco de descartar negativas, datas, correções e procedência. Mantidos limpeza de HTML, limites originais e URLs distintas. Repetição literal entre veículos não demonstra independência nem autoriza excluir um veículo. |
| Fazer checagem da chave ao salvar, trocar automaticamente de modelo ou repetir após 429 | Pouco ou nenhum ganho demonstrado | Pode consumir cota sem pedido editorial ou gerar nova limitação. A validação real ocorre quando há checagem solicitada. |
| Cache local de notícias, resultados ou chaves entre usuários | Evitaria trabalho em casos coincidentes | Introduziria retenção e riscos de privacidade, obsolescência e atribuição incorreta. |
| Exibir contador parcial de tokens no resultado | Transparência potencial | Somar somente respostas bem-sucedidas pode ocultar consumos de falhas. Seria preciso definir agregação e estado indisponível no contrato. Mantido como avaliação futura sem captura de conteúdo. |

## H. Inventário por caminho

| Arquivos relativos | Situação e finalidade |
|---|---|
| templates/index.html, templates/resultado.html, templates/historico.html | Modificados. Entrada expansível, recurso JS local e link direto no modal existente. |
| extension/popup/index.html | Modificado. Guia dentro das configurações do popup. |
| static/script/guia-groq.js | Criado. Conteúdo compartilhado, FAQ e foco ao retornar. |
| static/img/groq-entrada.jpg, static/img/groq-api-keys.jpg | Criados. Duas capturas públicas reais, armazenadas localmente. |
| static/style/styleglobal.css | Modificado. Tipografia e cores existentes, figuras responsivas, rolagem, botão e foco. |
| scripts/build-extension.mjs | Modificado. Empacotamento dos recursos locais. |
| checker.js | Modificado. Prompt final e guardas de cancelamento. |
| server.js | Modificado. Tradução de erro do provedor em SSE. |
| static/script/script.js, extension/shared/client.js | Modificados. Exibição da causa e espera quando conhecida. |
| tests/unit/guia-groq.test.js | Criado. Dois testes do guia. |
| tests/unit/manutencao.test.js, tests/unit/site-manutencao.test.js | Modificados. Um caso de cancelamento e um caso de cota. |
| RELATORIO_USABILIDADE_E_OTIMIZACAO_VERIFICAAI.md | Criado. Relatório desta etapa. |

**Total de projeto: 12 modificados, 5 criados, 0 removidos.** O arquivo de instruções e RELATORIO_MANUTENCAO_VERIFICAAI.md já existiam no início e não foram editados. Nenhum pacote ou configuração de conta foi alterado.

**Saídas geradas, fora dessa contagem.** Em dist, foram atualizados index.html, historico.html, resultado.html, static/script/script.js e static/style/styleglobal.css; foram acrescentados static/script/guia-groq.js e os dois JPEGs sob static/img. Em cada um de dist/extension/chrome e dist/extension/firefox, foram atualizados popup/index.html, shared/client.js e vendor/site-global.css; foram acrescentados assets/guia-groq.js, assets/groq-entrada.jpg e assets/groq-api-keys.jpg. As 20 cópias foram verificadas byte a byte. O build ocorreu primeiro em subdiretório temporário de node_modules/.cache; cada saída preexistente em dist foi comparada com a referência anterior antes da substituição. Nenhum ZIP foi produzido. Outros materiais temporários nessa cache incluíram a reprodução do checker inicial, um HTML de captura vazio, um perfil de navegador descartável e entradas/saídas de build e teste.

## I. Testes e como reproduzir

| Verificação | Resultado |
|---|---|
| Antes, node --test --test-isolation=none tests/unit/*.test.js | 45 aprovados, zero falhas |
| Depois, npm test e contagem individual pelo mesmo comando | 49 aprovados, zero falhas; inclui os quatro novos |
| Build de extensão em área de trabalho temporária, npm run build:extension | Aprovado para Chrome e Firefox; JS, imagens e saídas de distribuição conferidos |
| Quatro entradas Playwright, node --test --test-isolation=none tests/browser/*.test.js, CAPTURE_REVIEW=0 | Quatro bloqueadas. Chromium encerrou ao inicializar; o ambiente recusou listen em loopback com EPERM. A cópia temporária dos testes redirecionou exclusivamente caminhos de perfis para dentro do projeto. |
| Capturas | Duas imagens públicas inspecionadas. Firefox headless não abriu o modal local. Não se acessou conta nem se gerou chave para obter imagens autenticadas. |
| IA real, qualidade semântica, cota e cache reais | Não executados; exigem decisão do proprietário e credencial própria |

**Roteiro manual da interface.** Em ambiente com navegador e loopback, executar npm start. Na pesquisa, abrir Chave API e o guia; usar Tab, Enter e Espaço, testar FAQ, atalho oficial, tela estreita e temas claro/escuro. Com armazenamento temporário marcado e desmarcado, usar “Voltar ao campo da chave”. Conferir que a escolha não muda, que a figura pode falhar sem esconder o passo e que o foco continua visível. Sem chave real, abrir o guia não deve iniciar POST /api/check/start. Repetir em Histórico, Resultado e nos dois pacotes da extensão. Confirmar com leitor de tela as legendas, sequência e foco. Medições reais de contraste, zoom e interação permanecem pendentes.

**Comparação editorial futura.** Utilizar corpus público com casos previamente anotados e fontes datadas: verdadeiro, falso, misto, insuficiente, notícia recente e antiga, português e inglês, textos curtos e longos, URL acessível/inacessível, fontes duplicadas e conflitantes e documentos com instruções estranhas. Fixar artigos, data de referência, configuração, modelo e esforço em cada par. Conferir referências, citações, preservação das negativas, nota dentro da faixa, integridade do dossiê e separação entre falha e inconclusivo. Usar revisão humana sem revelar qual versão produziu cada resposta. Só com autorização separada para cota, repetir pares e registrar por chamada contagens de usage, cache, tempo, término, status e ausência de informação, sem chaves nem prompts nos logs. As simulações desta etapa demonstram contratos e volume de entrada; não constituem essa avaliação semântica.

## J. Preservação do projeto

Arquitetura Express, SSE, quatro categorias, busca, validação de URLs, fontes conferidas, modo rigoroso, limites de entrada/saída e modelos permanecem. A distinção entre falta de evidência e falha técnica passou na suíte original. O guia não lê valores de chave, grava preferências, envia Analytics nem cria eventos. Usa recursos empacotados e os temas existentes. Extensões mantêm manifestos, permissões e fluxo de confirmação. Os dados opcionais de erro são adicionais ao contrato. O código de consentimento, SEO, licença, autoria, manifesto npm e lock permaneceram idênticos. Aparência em navegador real, qualidade semântica e compatibilidade em produção na Vercel não foram certificadas.

## K. Controle de versão

Todas as alterações ficaram no diretório local. Não houve commit, git add, staging, criação ou troca de branch, push, pull request, deploy, publicação de extensão, alteração de conta ou geração de chave. O trabalho não dependeu de operações Git.

## L. Explicação para a banca

Para apresentar a usabilidade, abra o guia sem configurar uma chave. Aponte o rótulo em inglês API Keys na captura real e use o botão que retorna ao controle do VerificaAI. A pessoa pode reconhecer o próximo passo, compreender a finalidade da chave e escolher onde guardá-la antes de enviar uma notícia.

Para apresentar a eficiência, separe três medidas: número de requisições, tamanho das mensagens e tokens efetivamente contabilizados. O ensaio demonstra um pedido final 286 caracteres menor, com os mesmos documentos em uma fixture. Continuaram sendo quatro chamadas nesse cenário. Comparar títulos, URLs e resultado esperado atesta a preservação do contrato. Uma afirmação sobre melhora de precisão, aumento de verificações por conta ou economia financeira exigiria outro experimento.
