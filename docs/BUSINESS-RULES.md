# Regras de Negócio

Este documento descreve as regras de negócio do projeto de mobilidade.

## Visão Geral

Esta seção fornece uma visão geral de alto nível das regras de negócio da aplicação.

<!--  TODO: adicionar conteúdo conforme o projeto -->

## Regras de Autenticação e Autorização

- **Verificação de Sessão por Captcha:** O acesso às funcionalidades que consomem dados da API/banco de dados exige sessão verificada via hCaptcha (`CaptchaProvider` + `RequireCaptcha`).
- **Rotas de Acesso Livre (`OpenForAll`):** As rotas declaradas em `src/resources/open-routes.jsx` (como `/development`, `/manifest`, `/news/:id?`, `/terms-of-service`, `/404` e `*`) podem ser acessadas e navegadas livremente sem verificação prévia de captcha. A tela `CaptchaVerifier` lista automaticamente essas rotas navegáveis (excluindo `*`, `/404` e rotas com parâmetros obrigatórios, e normalizando parâmetros opcionais como `/news/:id?` para `/news`).
- **Comportamento Seguro de Componentes Dependentes da API sem Captcha:** Quando o usuário navega em uma rota aberta sem sessão verificada (`!isVerified`), o hook `useLines` e o analytics global (`useGlobalAnalytics`) não disparam requisições protegidas para a API (evitando erros `401` e eventos desnecessários de expiração de sessão). Os componentes que exibem linhas (`GetAndListLines` e `LineLinks` no rodapé) apresentam um aviso informativo com atalho para a verificação de acesso em `/lines`.

## Regras de Validação de Dados

- Descreva as regras de validação para as entradas do usuário.
- Descreva os formatos de dados esperados.

## Regras de Lógica de Negócio

- Descreva os principais processos de negócio que a aplicação suporta.
- Descreva os fluxos de trabalho e as transições de estado.
- **Recomendação de Linhas Similares:** O algoritmo que sugere linhas similares utiliza um sistema de pontuação avançado que emprega pesos dinâmicos de frequência (TF-IDF adaptado). Pontos de partida/destino mais raros (bairros locais) possuem um peso muito maior do que localidades muito comuns (como "Belo Horizonte" ou Terminais). A pontuação é complementada caso pertençam à mesma concessionária e pela proximidade numérica das linhas.
- **Repositório de Veículos:** Veículos devem possuir registros claros de suas datas de entrada e saída na operação (status ativo e histórico). As datas de início e término (`operationStartDate`, `operationEndDate`) devem basear os relatórios e a cronologia do histórico de cada frota.
- **Mapeamento de Termos de Busca (Tipos de Linha):** O tipo de linha obtido dos dados brutos é normalizado para termos específicos para otimizar as buscas no sistema. Regra de conversão (insensível a maiúsculas/minúsculas): tipos contendo "executivo" são buscados como "Executivo"; "seletivo" como "Bandeirante"; e "coletivo" como "Coletivo". Se não corresponder a esses, o tipo original é mantido.
- **Exibição de Previsões (Rastreador em Tempo Real):** No modo de acompanhamento ao vivo, a interface deve reagir a atualizações de previsões vindas passivamente do servidor via WebSocket. Sempre que um novo ponto é selecionado, o cliente **deve cancelar a inscrição** (`unsubscribe-predictions`) do ponto anterior e **inscrever-se** (`subscribe-predictions`) na nova "sala" do ponto pelo Socket, sem gerar polling ou overhead de requisições manuais ao servidor. A exibição de próximos horários (informações adicionais) varia conforme o estado do veículo. Se o horário corrente for de **Partida/Saída** (indicado por `order_departure_point == 1`), a interface exibe *apenas* as próximas previsões de partida. Se for de **Aproximação** (demais pontos da rota), a interface exibe *apenas* as próximas previsões de aproximação.
- **Sugestão de Horários (Bus Times Display):** Para garantir uma transição visual mais suave na interface, o componente de exibição de horários deve apresentar um atraso artificial de 3 segundos no estado de carregamento inicial (exibindo placeholders responsivos independentemente da latência da API). As sugestões de horários são limitadas às 3 próximas viagens, exibindo "agora" para diferenças de tempo iguais ou menores que zero, e diferenciando a ação de partida ("sai") para pontos iniciais e de aproximação ("aprox.") para os demais pontos da rota.
- **Recarregamento de Componentes Assíncronos (Mapas/Iframes):** Sempre que houver ação explícita de recarregamento de iframes (como o mapa estático em `RenderLineMap` via `AsyncIframe`/`IframeContent`), o componente deve forçar sua remontagem (`refreshKey`) e reativar imediatamente o estado de carregamento no componente pai (`onReload`). Isso garante que o placeholder (skeleton) seja exibido novamente até que o novo conteúdo conclua o carregamento, além de disponibilizar controle de tela cheia com Wake Lock e relógio sobreposto sem obstruir os controles nativos do mapa.
- **Mapas na Página da Linha (`RenderLineMap`):** A seção `#mapa` exibe de forma independente o bloco **"Linha ao vivo"** (quando a linha possui URL válida em `src/resources/live-map.js` e opera no dia atual segundo `Utils.getBestMatchDayIndex`) e o bloco **"Mapa estático"** (sempre que `lines.static_map` estiver preenchido, renderizado via `AsyncIframe` com parâmetros de embed do uMap e botão externo). Caso nenhum dos dois blocos esteja disponível, a seção não é renderizada.
- **Manipulação de Datas e Fuso Horário Local:** Diversos recursos da aplicação retornam datas do backend marcadas como UTC (terminadas em `Z`), mas que semanticamente pertencem ao fuso horário local (`-03:00`). O processamento dessas datas não deve realizar modificação direta do identificador `Z` nas strings (como um simples `replace`), pois isso resulta em cálculos de fuso inconsistentes no navegador, podendo alterar o dia da ocorrência do evento. O parse de datas deve utilizar obrigatoriamente a função utilitária global `Util.safeParseDate`, que fixa nativamente o offset (timezone) com auxílio do `moment.parseZone()`.
- **Exceções de Operação (Dias Atípicos):** A aplicação suporta a definição de exceções operacionais em dias específicos do ano (por exemplo, primeiro e segundo turnos de eleições gerais, ou dias de ponte entre feriados classificados como "dia útil atípico"). Essas exceções são processadas com **prioridade máxima** sobre o cálculo matemático de dias da semana e sobre feriados convencionais.
- **Abrangência Territorial de Feriados:** A classificação de feriados é desacoplada do campo regulatório `scope` da tabela `lines`. Os eventos do calendário possuem abrangência territorial própria (`national`, `state`, `metropolitan`, `municipal` ou listas explícitas de linhas `lineIds`). Linhas de transporte são afetadas quando pertencem ao estado do feriado, passam pelo município onde o feriado ocorre (avaliando `departure_location` e `destination_location`), ou atendem a conurbação metropolitana, adotando o quadro de horários alvo configurado para aquele feriado (ex: domingo ou sábado para linhas metropolitanas em feriados da capital).
- **Quadro de Horários por Sentido:** Em linhas com operação assimétrica entre sentidos (ex: atendimento aos fins de semana em apenas um dos sentidos), a avaliação do itinerário do dia (`[HOJE]`), expansão automática do acordeão, indicador de próximo horário (`Prox.`), contagem total de viagens e alerta de ausência de horários para o dia corrente são calculados de forma independente para cada sentido (`direction`).
- **Deduplicação de Horários de Partida:** Antes da exibição na interface (tanto nos horários atuais quanto no histórico), os horários retornados pela API são deduplicados pela combinação `(direction, day, departure_time)` normalizada para `HH:mm`. Caso existam registros duplicados com `schedule_id` distintos, suas observações únicas são mescladas no horário consolidado antes da aplicação das observações noturnas (`NOT`), garantindo integridade na tabela, na contagem total de partidas e no cálculo de intervalos.
- **Geração de PDFs de Linhas no Back-end:** A geração de PDFs de horários de partida (`departure-times`) e pontos de parada (`departure-points`) é centralizada no back-end (`POST /api/render-pdf`, protegida por verificação de captcha). O front-end envia apenas `line_id` e `variant` via `apiClient` (`withCredentials: true`, `responseType: "blob"`) e realiza o download direto do binário `application/pdf` retornado pelo servidor, sem montar HTML/CSS a partir do DOM no cliente.
- **Status das Linhas (`lines.active`):**
  - `0` (**Inativo**): linha desativada por tempo indeterminado; não é listada nas consultas e retorna aviso de linha não encontrada ao acessar sua URL.
  - `1` (**Ativo**): linha em operação normal com horários de partida e/ou pontos de parada atribuídos.
  - `2` (**Suspenso**): linha sem horários de partida, oculta dos resultados de pesquisa (`Search` e resolução por número em `useLineData`) e de todas as demais listagens públicas (`useLines`, `GetAndListLines`, `ListLines`/`useLineFilters`, rodapé `LineLinks`, módulo Ao Vivo e Guia) por meio de `excludeSuspendedLines` em `src/lib/line-status-utils.js`. Essas linhas permanecem acessíveis exclusivamente a partir da página da companhia (`/company/:id` -> `/lines/:line_id`), onde são listadas com destaque de suspensão em `CompanyLinesSection`. Ao acessar a página de detalhes da linha suspensa, a interface continua exibindo o badge "Suspensa" no cabeçalho, o alerta informativo de suspensão na página da linha e na seção de horários, e mantém ocultos o aviso de operação em feriados (`ShowHolidayInfo`) e o botão de PDF de horários.
- **Exibição Dinâmica de Companhias (`FeaturedCompanies`, `/company` e `/company/:id`):**
  - Os dados das companhias são obtidos dinamicamente do banco de dados via API (`GET /api/companies` e `GET /api/companies/:id`), sem listas estáticas hardcoded no front-end.
  - Em `FeaturedCompanies` (`src/components/form-search/featured-companies.jsx`), são exibidas **apenas** companhias que possuem linhas visíveis vinculadas (`count_lines_actives > 0`, consultadas via `GET /api/companies?onlyWithLines=true`).
  - Em `/company` (`src/pages/company/company-list.jsx`), todas as companhias cadastradas são listadas com sua descrição, resumo de linhas/veículos (ou status "Sem linhas ativas") e link para detalhes.
  - Em `/company/:id` (`src/pages/company/company-detail.jsx`), todas as informações reunidas da companhia (descrição, contato, canal de reclamações validado com segurança, resumo operacional, linhas vinculadas com indicação de suspensão e veículos) são obtidas em uma única requisição `GET /api/companies/:id`.
- **Histórico de Pontos de Parada (`/history/departure-points/:id` e `/history/departure-points/:id/:date`):**
  - A listagem de datas em `/history/departure-points/:id` consome `GET /api/history/departure-points/:id` (baseado em `departure_points.datetime_modify` convertido para `-03:00`), exibindo a data real de atualização dos pontos e as contagens de pontos atualizados (com detalhamento de ativos/inativos quando aplicável), sem reutilizar a data de modificação dos horários de partida (`departure_times`).
  - Cada item da lista navega para a tela de snapshot `/history/departure-points/:id/:date` (`YYYYXMMXDD`), que consulta `POST /api/history/departure-points/` e exibe os pontos registrados naquela data agrupados por sentido, sinalizando pontos inativos (`active = 0`) com badge "Inativo" e mantendo link para os pontos atuais em `/lines/:id#paradas`.
- **Histórico de Tarifas (`/history/fares/:id`):**
  - A tela `/history/fares/:id` consome `GET /api/history/fares/:id` (baseado em `fare_history` vinculado a `lines.line_id` e `fares.fare_id`), exibindo valores formatados em moeda brasileira (`R$`), badge "Atual" na tarifa vigente, badge "Gratuita" quando o valor for `0,00`, variação percentual em relação à tarifa anterior e período real de vigência (`init_valid_fare` e `end_valid_fare`).
- **Categorias de Avisos na Barra Superior (`BarInfo`):**
  - Os avisos configurados em `src/resources/infos.jsx` são exibidos acima da barra de navegação apenas enquanto a data/hora atual estiver entre `init` e `finish`.
  - Cada aviso suporta a propriedade opcional `variant` mapeada em `src/resources/bar-info-variants.js`: `danger` (padrão/fallback para alertas críticos), `warning` (atenção/alterações temporárias), `info` (comunicados informativos), `primary` (destaques/campanhas), `success` (novidades positivas/retornos) e `secondary` (avisos neutros), além de `icon` opcional para sobrescrever o ícone Bootstrap Icons padrão da categoria.
- **Descrição da Linha na Seção "Sobre esta linha" (`AboutSection`):**
  - A seção "Sobre esta linha" (`src/components/line/about-section.jsx`) utiliza `formatLineAboutDescription` (`src/lib/string-utils.js`) para exibir o conteúdo da coluna `description` do registro da linha na tabela `lines`.
  - Para linhas metropolitanas (`company_id === 4`), o prefixo `RIT X.` (calculado a partir do primeiro caractere de `line_number`) é mantido antes do texto, evitando duplicação caso `description` já inicie com o mesmo prefixo.
  - Quando `description` estiver ausente, nula, vazia (incluindo apenas espaços) ou igual a `"-"`, mantém-se o texto genérico padrão gerado por `resumeInfoLine({})`.


## Regras de Armazenamento Local e Cache

- **Isolamento de Dados do Aplicativo:** Para garantir que os dados armazenados (como histórico de pesquisas, configurações do usuário e preferências de interface) não entrem em conflito com outras instâncias ou projetos rodando no mesmo ambiente, todas as chaves de `localStorage` e `sessionStorage` devem ter o prefixo `mobilidade-app-` seguido do nome descritivo (em `kebab-case`).
- O gerenciamento destes dados armazenados pelos usuários deve ser possibilitado de forma transparente e em lote através da interface da aplicação.

## Regras de Relatórios e Análises

- Descreva os relatórios e análises que a aplicação gera.
- Descreva as métricas e os KPIs que são rastreados.
