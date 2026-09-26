    # Levantamento funcional do Solidare

    Este documento registra o comportamento identificado no código-fonte e organiza informações para a elaboração de um trabalho acadêmico. Ele diferencia as capacidades presentes na versão atual das intenções de produto e dos pontos que ainda dependem de implementação ou validação.

    ## 1. Síntese do sistema

    O Solidare é uma aplicação web que propõe aproximar instituições sociais, pessoas doadoras e pessoas interessadas em trabalho voluntário. A plataforma concentra a descoberta de campanhas e oportunidades, o registro de contribuições, a comunicação com as instituições e a publicação de informações de acompanhamento.

    O público principal é composto por dois perfis autenticados: `DOADOR`, que também pode se inscrever como voluntário, e `ONG`, usado por instituições que publicam campanhas e vagas. Visitantes sem conta podem consultar campanhas, vagas e instituições. A proposta de transparência aparece em atualizações e documentos anexados a campanhas, mas o sistema não audita a veracidade dos documentos nem processa pagamentos.

    ## 2. Problema e objetivo do produto

    ### 2.1 Problema que a solução procura atender

    A proposta parte da fragmentação entre instituições que divulgam causas e pessoas que desejam contribuir com dinheiro, tempo ou conhecimento. O sistema busca reunir essas formas de participação em uma interface única e oferecer informações para que o público conheça as instituições, acompanhe campanhas e entre em contato com seus responsáveis.

    Esta formulação descreve a motivação inferida das telas, dos fluxos e dos textos do produto. Não deve ser apresentada como resultado de pesquisa com usuários, pois não há no repositório entrevistas, questionários ou estudo de campo que a comprove.

    ### 2.2 Objetivo geral sugerido para o trabalho

    Descrever e analisar o desenvolvimento de uma plataforma web de apoio a iniciativas sociais, contemplando a divulgação de campanhas e oportunidades de voluntariado, o registro de contribuições e a comunicação entre instituições e participantes.

    ### 2.3 Objetivos específicos sugeridos

    - Identificar os perfis de usuário e suas permissões.
    - Descrever os requisitos funcionais e os fluxos de negócio implementados.
    - Apresentar a arquitetura da aplicação e as tecnologias empregadas.
    - Examinar os mecanismos de autenticação, persistência e integração externa.
    - Identificar limitações funcionais, riscos de privacidade e evoluções necessárias.

    Os objetivos devem ser ajustados ao escopo solicitado pelo curso e pelo orientador.

    ## 3. Perfis e permissões

    ### 3.1 Visitante

    Pode consultar a página inicial, campanhas, vagas e perfis públicos de instituições. Para doar, inscrever-se em vaga, enviar mensagens ou avaliar uma instituição, precisa autenticar-se. Após o cadastro, o usuário é direcionado para a área correspondente ao seu tipo.

    ### 3.2 Doador/voluntário (`DOADOR`)

    Pode registrar doações com comprovante, consultar histórico e indicadores pessoais, candidatar-se a vagas, acompanhar o estado das inscrições, avaliar participações concluídas, conversar com instituições e publicar uma avaliação por instituição. Pode atualizar foto, endereço e senha. O código trata doador e voluntário como o mesmo perfil de usuário.

    ### 3.3 Instituição (`ONG`)

    Pode criar campanhas e vagas, analisar doações e inscrições relacionadas aos seus registros, publicar atualizações e documentos de prestação de contas, marcar participações como concluídas, manter informações institucionais e conversar com doadores. As telas de painel e criação de conteúdo são protegidas para esse perfil.

    Não existe perfil de administrador no produto atual. Embora o modelo de usuário possua informação de verificação, não foi identificado painel, endpoint ou processo para uma equipe revisar documentos e aprovar instituições.

    ## 4. Funcionalidades e regras de negócio

    ### 4.1 Descoberta e navegação pública

    A página inicial apresenta estatísticas públicas, campanhas recentes em destaque, vagas e instituições cadastradas. Listagens de campanhas e vagas permitem busca por título ou nome da instituição, filtro por categoria e paginação executada no frontend. O diretório de instituições permite busca por nome, área de atuação ou cidade.

    As telas de detalhe de campanha e vaga exibem informações da instituição e permitem abrir seu perfil público. O perfil institucional apresenta descrição, responsável, área de atuação, galeria, campanhas, vagas e avaliações.

    ### 4.2 Cadastro, autenticação e perfil

    O cadastro solicita dados pessoais ou institucionais, e-mail, senha e informações de endereço. Para doadores, o CPF é validado localmente pelo algoritmo dos dígitos verificadores quando informado. Para instituições, o CNPJ é consultado na BrasilAPI. O CEP pode preencher logradouro, bairro, cidade e UF por meio da mesma API externa.

    As senhas são codificadas com BCrypt. O backend emite JWT com validade configurada de 24 horas. O frontend persiste o token no `localStorage` e o envia em requisições autenticadas. O usuário pode atualizar foto e endereço; ambos os perfis podem alterar senha; instituições também atualizam descrição, área de atuação, data de início, colaboradores e fotos complementares.

    Na tela de login aparecem controles de “lembrar de mim” e “esqueci minha senha”, mas não existe persistência específica dessa preferência nem fluxo de recuperação de senha implementado. A página de contato também não contém formulário funcional.

    ### 4.3 Campanhas

    Uma instituição autenticada cria campanha informando título, descrição, categoria, meta financeira, prazo opcional, imagem e QR Code Pix. A campanha é criada com estado ativo. Visitantes podem consultar o detalhe, valor arrecadado, meta, progresso, atualizações e documentos cadastrados.

    A instituição proprietária pode publicar atualizações datadas com texto e imagem, além de documentos de prestação de contas com descrição, valor, data e imagem opcional. Esses registros são apresentados publicamente no detalhe. Não há endpoints de edição ou exclusão de campanha, atualização ou documento no fluxo encontrado.

    O encerramento automático ocorre quando o valor acumulado atinge ou supera a meta após uma doação ser aprovada. O prazo informado na campanha é exibido, mas não foi encontrado encerramento automático baseado nessa data.

    ### 4.4 Doações e comprovantes

    O fluxo não movimenta dinheiro dentro da Solidare. A instituição publica um QR Code Pix; a pessoa realiza o pagamento em canal bancário externo e envia uma imagem do comprovante no sistema. O frontend oferece valores sugeridos, permite informar outro valor e exige uma imagem antes do envio. O registro começa como `PENDENTE`.

    A instituição responsável pela campanha pode conferir a imagem e aprovar ou recusar o registro. A recusa exige justificativa. Ao aprovar, o valor é somado ao total da campanha e, quando a meta é atingida, a campanha passa a `ENCERRADA`. O doador consulta o histórico e o painel pessoal; o impacto considera valores de doações confirmadas, campanhas apoiadas e inscrições concluídas.

    Há uma triagem opcional do comprovante por modelo Gemini. Ela só é tentada quando existe `GEMINI_API_KEY` e a imagem está em formato Data URL. Os resultados possíveis são indicativos (`PARECE_VALIDO`, `SUSPEITO` ou `INDISPONIVEL`); a instituição continua responsável pela decisão final. Falhas ou ausência de chave não impedem o registro da doação.

    O modelo contempla frequência única e mensal, mas a tela envia `UNICA` e não existe rotina de recorrência, cobrança automática ou integração com gateway de pagamento. A imagem do comprovante é armazenada no registro como conteúdo/URL, sem serviço especializado de armazenamento de arquivos.

    ### 4.5 Voluntariado

    Instituições publicam vagas com categoria, descrição, requisitos, total de vagas, período, prazo de inscrição, endereço e imagens. O sistema valida que o fim seja posterior ao início e limita a duração informada a sete dias. A interface exige ao menos uma imagem e requisitos; o endereço pode ser preenchido por consulta de CEP.

    Um doador escolhe horário inicial e final dentro do período da vaga, pode adicionar observações e envia uma inscrição. O backend impede inscrição duplicada do mesmo usuário na mesma vaga, valida a ordem dos horários e confere se o horário escolhido está dentro do período cadastrado. A inscrição fica pendente até a instituição aprovar ou recusar; a recusa exige motivo. A instituição pode marcar a participação confirmada como concluída, e o voluntário pode então registrar uma nota.

    Pontos ainda não cobertos pelas regras: a criação valida a data limite em relação ao período, mas a inscrição não impede candidaturas após essa data; o serviço não impede inscrições acima da quantidade de vagas; também não há bloqueio automático de uma vaga passada. A atualização de status pela instituição aceita estados existentes sem restringir todas as transições possíveis.

    ### 4.6 Instituições e avaliações

    O diretório e os detalhes das instituições são públicos. O perfil pode exibir nome, CNPJ, responsável, área, descrição, data de início, colaboradores, fotos, campanhas e vagas. Usuários do tipo doador podem atribuir nota de 1 a 5, comentário e foto. Cada doador possui uma avaliação por instituição; salvar novamente substitui a anterior, e o autor pode excluí-la.

    O backend não verifica se a pessoa avaliadora realizou doação ou voluntariado naquela instituição. Portanto, o texto da interface que convida quem “já ajudou” não representa uma condição obrigatória aplicada pela regra de negócio.

    ### 4.7 Conversas

    Um doador pode iniciar ou reutilizar uma conversa com uma instituição. Participantes podem enviar mensagens de texto, imagem ou ambos. O backend valida que apenas integrantes da conversa leiam ou enviem mensagens. O frontend busca novas mensagens por requisições periódicas a cada quatro segundos; não há WebSocket ou notificação em tempo real.

    ### 4.8 Painéis

    O painel da instituição exibe arrecadação, doadores, campanhas ativas, taxa de conversão calculada, arrecadação mensal, distribuição por categoria e doações recentes. Também disponibiliza abas para campanhas, doações, vagas, inscrições, mensagens e dados institucionais.

    O painel do doador apresenta total doado, campanhas apoiadas, voluntariados concluídos, quantidade de registros de doação, histórico, inscrições, avaliações de participação, mensagens e dados pessoais.

    Os indicadores são calculados pelo código e não passaram por validação funcional documentada. Em particular, a soma exibida como arrecadação da instituição percorre os registros de doação sem filtrar todos os estados, enquanto o valor da campanha só é incrementado na aprovação. A taxa de conversão também é uma fórmula interna e não deve ser descrita como indicador de mercado validado.

    ## 5. Requisitos funcionais identificados

    Os itens a seguir organizam as funcionalidades existentes; não constituem um documento de requisitos aprovado por usuários ou cliente.

    | ID | Requisito funcional identificado |
    | --- | --- |
    | RF01 | Permitir cadastro e autenticação de doadores e instituições. |
    | RF02 | Permitir consulta, busca e filtragem de campanhas, vagas e instituições. |
    | RF03 | Permitir que instituições publiquem campanhas com meta, categoria, prazo e materiais visuais. |
    | RF04 | Permitir o registro de doação associado a campanha e comprovante. |
    | RF05 | Permitir que a instituição responsável aprove ou recuse doações pendentes. |
    | RF06 | Permitir publicação de atualizações e documentos de prestação de contas. |
    | RF07 | Permitir que instituições publiquem oportunidades de voluntariado. |
    | RF08 | Permitir inscrição de doadores/voluntários com escolha de horário. |
    | RF09 | Permitir análise e acompanhamento do estado das inscrições pela instituição. |
    | RF10 | Permitir registrar conclusão e avaliação de uma participação voluntária. |
    | RF11 | Exibir perfis públicos de instituições e permitir avaliações de doadores. |
    | RF12 | Permitir conversas e troca de mensagens de texto e imagem entre participantes. |
    | RF13 | Exibir histórico e indicadores pessoais e institucionais. |
    | RF14 | Permitir atualização de dados de perfil conforme o tipo de usuário. |
    | RF15 | Exibir estatísticas públicas agregadas da plataforma. |

    ## 6. Arquitetura e tecnologias

    ### 6.1 Frontend

    Aplicação de página única desenvolvida com React 18 e Vite. O React Router organiza as rotas, o contexto de autenticação mantém o usuário corrente e clientes Axios centralizam requisições à API. Os arquivos estão organizados em `pages`, `components`, `api`, `context`, `styles` e `utils`.

    ### 6.2 Backend

    API REST desenvolvida em Java 17 com Spring Boot 3.3.4. Controllers recebem requisições HTTP; DTOs definem contratos; services concentram validações e regras; repositories usam Spring Data JPA; entidades JPA representam o domínio. Spring Security aplica autenticação JWT sem sessão, e Bean Validation verifica requisições anotadas.

    ### 6.3 Persistência e domínio

    MySQL armazena usuários, perfis de doador e instituição, campanhas, categorias e estados, doações, vagas, inscrições, conversas, mensagens, avaliações, atualizações e documentos de prestação de contas. O Hibernate cria/atualiza o schema com `ddl-auto=update`. O `DataSeeder` inclui estados brasileiros e valores de domínio; se não houver usuários, inclui dados demonstrativos.

    ### 6.4 Integrações externas

    - BrasilAPI: consulta de CEP e consulta de CNPJ iniciadas no navegador.
    - Gemini: classificação informativa e opcional da imagem do comprovante, acionada pelo backend quando configurada.
    - Pix: o QR Code é exibido para pagamento em aplicativo externo; não há integração transacional com instituição financeira.

    ## 7. Endpoints principais

    Todas as rotas abaixo estão sob `/api`. As rotas públicas e protegidas devem ser confirmadas na configuração de segurança do código, não apenas pela existência de uma tela.

    | Grupo e operações | Finalidade |
    | --- | --- |
    | `POST /auth/cadastro`, `POST /auth/login` | Criar conta e autenticar. |
    | `GET/PATCH /usuarios/me...` | Consultar e atualizar dados autenticados. |
    | `GET /campanhas`, `/destaques`, `/{id}`, `/ong/{ongId}` | Consultar campanhas. |
    | `POST /campanhas`, `POST /{id}/atualizacoes`, `POST /{id}/documentos` | Criar campanha e publicar acompanhamento. |
    | `POST /doacoes`, `GET /minhas`, `GET /meu-impacto`, `GET /campanha/{id}`, `PATCH /{id}/analise` | Registrar, consultar e analisar doações. |
    | `GET /vagas`, `GET /vagas/{id}`, `POST /vagas` | Consultar e publicar vagas. |
    | `POST /vagas/{id}/inscricoes`, `GET /inscricoes/minhas`, `GET /inscricoes/ong`, `PATCH /inscricoes/{id}/...` | Criar e gerir inscrições. |
    | `GET/PUT/DELETE /instituicoes/{id}/avaliacoes...` | Consultar e gerir avaliação do doador. |
    | `GET/POST /conversas...` | Consultar conversas, mensagens e enviar mensagem. |
    | `GET /dashboard`, `GET /dashboard/publico` | Consultar indicadores autenticados ou públicos. |

    ## 8. Requisitos não funcionais e segurança observada

    - A API usa JSON e CORS configurado por origem; o valor local padrão é `http://localhost:5173`.
    - Senhas são armazenadas com BCrypt e tokens JWT têm validade configurável (24 horas no valor padrão).
    - O backend é stateless. O frontend guarda o JWT no `localStorage`; uma aplicação de produção deve avaliar o risco de exposição do token a scripts executados na página.
    - A criação/atualização de schema depende do Hibernate. Não foram encontrados arquivos de migration, configuração Docker, pipeline de integração contínua ou testes automatizados dedicados no código-fonte.
    - Imagens são redimensionadas no navegador e serializadas como Data URL/base64 em requisições JSON, o que aumenta o tamanho dos dados trafegados e armazenados.
    - A chave do Gemini é opcional; quando ativa, a imagem do comprovante é enviada ao serviço externo para classificação. O tratamento de dados pessoais e documentos precisa ser descrito na política de privacidade e avaliado para implantação.

    ### 8.1 Ponto crítico de privacidade a corrigir

    A configuração de segurança libera `GET /api/vagas/**` para visitantes. Dentro desse conjunto, `GET /api/vagas/{vagaId}/inscricoes` retorna DTOs que incluem nome, e-mail e celular de voluntários. A rota deve ser restringida a partes autorizadas e a resposta pública não deve conter dados de contato.

    Também deve ser revisada a autorização de `GET /api/doacoes/campanha/{campanhaId}`: exige autenticação geral, mas o serviço não confirma que o usuário autenticado seja a instituição proprietária ou o doador relacionado antes de retornar histórico com dados do doador e comprovante.

    Esses pontos são observações do código e recomendações de evolução; não foram corrigidos neste levantamento.

    ## 9. Rotas da interface

    | Rota | Funcionalidade |
    | --- | --- |
    | `/` | Página inicial e destaques. |
    | `/entrar` | Cadastro e login. |
    | `/campanhas`, `/campanhas/:id` | Listagem e detalhe de campanha. |
    | `/campanhas/nova` | Criação de campanha, restrita à instituição. |
    | `/voluntariado`, `/voluntariado/:id` | Listagem e detalhe de vaga. |
    | `/voluntariado/nova` | Criação de vaga, restrita à instituição. |
    | `/instituicoes`, `/instituicoes/:id` | Listagem, perfil e avaliações de instituição. |
    | `/painel` | Área da instituição. |
    | `/perfil` | Área do doador. |
    | `/sobre`, `/contato` | Páginas institucionais; a página de contato é apenas informativa. |

    ## 10. Limitações e evoluções possíveis

    ### 10.1 Ausências ou implementação parcial

    - Pagamento dentro da plataforma, confirmação automática via banco e cobrança recorrente.
    - Processo administrativo de verificação de instituições.
    - Notificações funcionais; o sino no cabeçalho apresenta apenas estado vazio.
    - Recuperação de senha e formulário de contato.
    - Restrições completas de prazo e capacidade para inscrições de voluntariado.
    - Testes automatizados de unidade, integração e interface.
    - Migrations de banco, ambiente Docker e pipeline CI.
    - Auditoria de acessibilidade, políticas de privacidade e avaliação de segurança documentadas.

    ### 10.2 Recomendações para evolução

    1. Corrigir as regras de autorização e minimizar dados pessoais retornados em endpoints públicos.
    2. Implementar testes para autenticação, permissão por perfil, doações, inscrições e transições de estado.
    3. Definir com clareza o que constitui arrecadação confirmada e alinhar as fórmulas dos painéis.
    4. Aplicar limites de capacidade, prazo de inscrição e transições válidas aos estados de voluntariado.
    5. Adotar migrations versionadas e separar configurações e segredos por ambiente.
    6. Definir política de retenção para imagens, comprovantes e dados pessoais; avaliar consentimento para serviços externos.
    7. Implementar notificações e recuperação de senha somente após definir os fluxos de identidade e segurança.

    ## 11. Base para redação em formato ABNT

    O texto abaixo é um roteiro de conteúdo, não uma monografia pronta. A instituição de ensino pode exigir capa, folha de rosto, resumo, elementos pré-textuais, numeração, fonte, espaçamento e estrutura diferentes. Antes de formatar, obtenha o manual ou template do curso e os dados de autoria, instituição, disciplina, orientação e cidade.

    ### 11.1 Estrutura sugerida

    1. Introdução: contextualização, problema, justificativa, objetivos e organização do trabalho.
    2. Fundamentação teórica: terceiro setor, mobilização de recursos, voluntariado, transparência e desenvolvimento de sistemas web. Inserir fontes acadêmicas verificáveis; não inventar citações.
    3. Metodologia: caracterizar o trabalho como desenvolvimento/estudo aplicado apenas se isso corresponder à orientação acadêmica; explicar levantamento por inspeção do código e validação realizada. Não alegar entrevistas ou testes com usuários sem evidências.
    4. Levantamento e análise de requisitos: perfis, casos de uso, requisitos funcionais, regras de negócio e requisitos não funcionais.
    5. Arquitetura e implementação: frontend, API, persistência, autenticação, integrações e modelo de dados.
    6. Resultados: demonstrar fluxos implementados e resultados de testes efetivamente executados.
    7. Discussão: comparar objetivos e implementação, expor limitações, privacidade, segurança e trabalhos futuros.
    8. Considerações finais: sintetizar contribuições e responder ao problema de pesquisa sem extrapolar evidências.
    9. Referências: incluir somente obras, documentação oficial e normas realmente consultadas.

    ### 11.2 Texto-base para apresentação do sistema

    O Solidare é uma aplicação web concebida para facilitar a aproximação entre instituições sociais e pessoas interessadas em contribuir com causas coletivas. A solução organiza campanhas de arrecadação e oportunidades de voluntariado em um ambiente no qual visitantes podem consultar iniciativas e instituições, enquanto usuários cadastrados podem registrar doações, realizar inscrições, trocar mensagens e acompanhar informações associadas à sua participação.

    No escopo implementado, as instituições publicam campanhas com metas e QR Codes Pix, analisam manualmente os comprovantes enviados pelos doadores e podem divulgar atualizações e documentos relacionados à aplicação dos recursos. A plataforma também permite cadastrar vagas de voluntariado, analisar inscrições e registrar a conclusão das participações. Perfis públicos e avaliações complementam os mecanismos de consulta e reputação.

    O sistema foi desenvolvido com uma interface em React e uma API REST em Java/Spring Boot, com persistência relacional em MySQL. A autenticação utiliza tokens JWT e as entidades do domínio são persistidas por meio do Spring Data JPA. A integração com a BrasilAPI apoia consultas de endereço e CNPJ; a classificação de comprovantes por Gemini é opcional e não substitui a análise da instituição.

    Essa descrição deve ser acompanhada, no trabalho final, por referências bibliográficas, diagramas elaborados a partir do código, evidências de execução e resultados de testes. Ela não deve afirmar que a plataforma processa pagamentos, verifica oficialmente instituições ou garante transparência financeira, pois tais capacidades não estão implementadas no repositório analisado.

    ## 12. Evidências e limites do levantamento

    O levantamento foi feito pela leitura do README, configurações, controllers, services, entidades/DTOs, rotas e telas do frontend. Não foram localizados arquivos de teste em `backend/src/test` nem testes frontend dedicados. A existência de um endpoint ou componente foi tratada como evidência de implementação apenas quando havia fluxo correspondente no código; textos de interface sobre intenções futuras não foram considerados prova de funcionalidade.
