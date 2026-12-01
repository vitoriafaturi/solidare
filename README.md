<div align="center">

<img src="docs/logo.svg" alt="Solidare" width="540">

**Doações e voluntariado com transparência em todas as etapas**

![Status](https://img.shields.io/badge/Status-Est%C3%A1vel-2ea44f?style=flat&logo=rocket&logoColor=white)
![Versão](https://img.shields.io/badge/Vers%C3%A3o-v1.0.0-5C3821?style=flat)
![Licença](https://img.shields.io/badge/Licen%C3%A7a-n%C3%A3o%20definida-lightgrey?style=flat)

![React](https://img.shields.io/badge/React-18-20232a?style=flat&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=flat&logo=vite&logoColor=white)
![Java](https://img.shields.io/badge/Java-17-ED8B00?style=flat&logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.3-6DB33F?style=flat&logo=springboot&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8-4479A1?style=flat&logo=mysql&logoColor=white)
![Flyway](https://img.shields.io/badge/Flyway-migra%C3%A7%C3%B5es-CC0200?style=flat&logo=flyway&logoColor=white)

</div>

## 📑 Índice

- 📖 [O que é o Solidare?](#o-que-é-o-solidare)
- ✨ [Funcionalidades](#funcionalidades)
  - [Para doadores e voluntários](#para-doadores-e-voluntários)
  - [Para instituições (OSCs)](#para-instituições-oscs)
  - [Segurança](#segurança)
- 🧱 [Tecnologias](#tecnologias)
- 📐 [Diagramas](#diagramas)
- 🗂️ [Estrutura do projeto](#estrutura-do-projeto)
- 🚀 Como rodar o projeto localmente
  - [Requisitos](#requisitos)
  - [Configuração do banco](#configuração-do-banco)
  - [Executando o backend](#executando-o-backend)
  - [Executando o frontend](#executando-o-frontend)
- ⚙️ [Variáveis de ambiente (produção)](#variáveis-de-ambiente-produção)
- 🧭 [Rotas da interface](#principais-rotas-da-interface)
- 🔌 [Endpoints da API](#principais-endpoints)
- 🛣️ [Próximos passos](#próximos-passos)
- 📜 [Licença](#licença)

## O que é o Solidare?

Plataforma web que conecta doadores, voluntários e Organizações da Sociedade Civil (OSCs) por meio de campanhas de doação e oportunidades de voluntariado, com acompanhamento e transparência em todas as etapas.

As instituições publicam campanhas e vagas, analisam doações e inscrições e prestam contas aos doadores. Doadores e voluntários acompanham o impacto do que apoiam e avaliam as instituições.

## Funcionalidades

### Para doadores e voluntários

- Cadastro e login com autenticação JWT e opção "Lembrar de mim" (sessão mantida ao reabrir o navegador).
- Campanhas, vagas e instituições podem ser consultadas sem login; doar, se inscrever e conversar exigem conta.
- Recuperação de senha por pergunta de segurança.
- Listagem de campanhas, destaques e filtros por categoria, com detalhes, atualizações e prestação de contas.
- Doação com envio de comprovante, verificação automática do comprovante por IA (triagem informativa) e acompanhamento do status.
- Listagem e detalhes de vagas de voluntariado, inscrição com horário e acompanhamento do status.
- Avaliação das instituições e das vagas concluídas.
- Conversas com as instituições.
- Notificações sobre doações, inscrições e campanhas.
- Perfil com histórico de doações, participações e impacto.
- Edição de foto, contato (e-mail e celular), endereço (com busca por CEP), senha e pergunta de segurança.

### Para instituições (OSCs)

- Cadastro com validação de CNPJ (dígito verificador e existência na Receita Federal, via BrasilAPI) e do CPF do responsável.
- Criação e gestão de campanhas e de vagas de voluntariado.
- Análise de doações (aprovar ou recusar com justificativa) e de inscrições de voluntários.
- Publicação de atualizações e documentos de prestação de contas.
- Painel analítico com indicadores, gráficos de arrecadação mensal, desempenho das campanhas e situação das doações e inscrições.
- Relatório de desempenho para impressão (PDF) e exportação em CSV.
- Conversas com voluntários inscritos e notificações de eventos e prazos.
- Perfil público da instituição com campanhas, vagas e avaliações.

### Segurança

- Senhas com BCrypt e tokens JWT que deixam de valer quando a senha é trocada.
- Perfis separados: ações restritas a instituições ou a doadores/voluntários retornam 403 para quem não tem permissão.
- Limite de tentativas em login, cadastro, recuperação de senha, doações e mensagens.
- Validação de CPF e CNPJ (dígito verificador) no backend, com unicidade garantida no banco.
- Limite de tamanho das requisições e validação das imagens enviadas.
- Código público nas URLs de campanhas, vagas e instituições, no lugar do ID interno.
- Tratamento de erros sem vazar detalhes internos e CORS restrito às origens configuradas.

## Tecnologias

### Frontend

- React 18, Vite e JavaScript (JSX)
- React Router
- Axios
- CSS customizado

### Backend

- Java 17
- Spring Boot 3.3.4 (MVC, Data JPA, Security, Validation, Mail)
- JWT com JJWT
- Flyway (migrações do banco)
- Lombok

### Testes

- Coleção Postman/Newman em `docs/postman`, com testes funcionais, de segurança e dos requisitos RNF03 (tempo de resposta) e RNF07 (disponibilidade contínua). Veja o [README da coleção](docs/postman/README.md).

### Banco de dados e serviços

- MySQL 8
- Google Gemini (verificação do comprovante de doação)
- BrasilAPI (consulta de CNPJ e CEP)
- SMTP do Gmail (formulário de suporte)

### Hospedagem

- Backend: Render (Docker)
- Banco: Aiven (MySQL)
- Frontend: Vercel

## Diagramas

### Arquitetura

Visão em camadas do sistema: frontend (Vercel), backend (Render) e banco de dados (Aiven), com as integrações externas.

![Diagrama de arquitetura do Solidare](docs/diagrama-arquitetura.png)

### Casos de uso

Funcionalidades disponíveis para cada perfil: visitante, doador/voluntário e instituição.

![Diagrama de casos de uso do Solidare](docs/diagrama-casos-de-uso.png)

## Estrutura do projeto

```text
solidare/
├── docs/          Diagramas, logo e coleção de testes (postman/)
├── backend/       API REST em Spring Boot
│   ├── Dockerfile
│   └── src/main/
│       ├── java/com/solidare/backend/
│       │   ├── config/       Configurações e carga dos dados de domínio
│       │   ├── controller/   Endpoints HTTP
│       │   ├── dto/          Objetos de entrada e resposta
│       │   ├── exception/    Exceções e tratamento global de erros
│       │   ├── model/        Entidades JPA
│       │   ├── repository/   Repositórios
│       │   ├── security/     JWT, filtros e limite de tentativas
│       │   ├── service/      Regras de negócio
│       │   ├── util/         Utilitários (CPF/CNPJ, código público)
│       │   └── validation/   Validadores personalizados
│       └── resources/
│           ├── application*.properties
│           └── db/migration/ Migrações Flyway (V1, V2...)
└── frontend/      Interface React/Vite
    ├── vercel.json            Proxy de /api para o backend
    └── src/
        ├── api/               Clientes da API
        ├── components/        Componentes reutilizáveis
        ├── context/           Estado de autenticação
        ├── pages/             Telas da aplicação
        ├── styles/            Estilos globais
        └── utils/             Funções auxiliares
```

## Requisitos

- Java 17 ou superior
- Maven 3.9 ou superior
- Node.js 18 ou superior
- MySQL 8

## Configuração do banco

1. Crie um banco MySQL para o ambiente local (ex.: `CREATE DATABASE solidare;`).
2. Copie `backend/src/main/resources/application-example.properties` para `backend/src/main/resources/application-local.properties`.
3. Preencha a URL, o usuário e a senha do banco, e uma chave `solidare.jwt.secret` com 32+ caracteres aleatórios.

Os arquivos `application-local.properties` e `application-aiven.properties` contêm credenciais e **não são versionados** (estão no `.gitignore` do backend).

### Migrações (Flyway)

O esquema do banco é versionado em `backend/src/main/resources/db/migration`. Na subida, o Flyway cria ou atualiza as tabelas e o Hibernate apenas valida (`ddl-auto=validate`).

- Alterou uma entidade? Crie um novo arquivo `V<n>__descricao.sql`.
- **Nunca edite uma migração que já rodou em algum banco**, nem comentários (o checksum muda e o backend não sobe).
- Bancos que já existiam entram em baseline na versão 1.

### Dados iniciais

Na subida, a aplicação garante apenas os dados de domínio (estados, tipos de usuário, categorias e status). Nenhum usuário ou dado de exemplo é criado: a primeira conta é feita pelo cadastro.

## Executando o backend

Na pasta `backend`:

```bash
mvn spring-boot:run -Dspring-boot.run.profiles=local
```

A API ficará disponível em `http://localhost:8080`.

## Executando o frontend

Na pasta `frontend`:

```bash
npm install
npm run dev
```

A interface ficará disponível em `http://localhost:5173`. O Vite encaminha `/api` para `http://localhost:8080`.

Outros comandos:

```bash
npm run lint
npm run build
npm run preview
```

## Variáveis de ambiente (produção)

| Variável | Descrição |
|---|---|
| `SPRING_DATASOURCE_URL` | URL JDBC do MySQL (com `sslMode=REQUIRED` no Aiven) |
| `SPRING_DATASOURCE_USERNAME` | Usuário do banco |
| `SPRING_DATASOURCE_PASSWORD` | Senha do banco |
| `JWT_SECRET` | Chave de assinatura dos tokens (32+ caracteres aleatórios) |
| `CORS_ALLOWED_ORIGINS` | Origens do frontend, separadas por vírgula, sem barra no final |
| `GEMINI_API_KEY` | Chave da API do Gemini (opcional; sem ela a verificação do comprovante fica desativada) |
| `GEMINI_MODEL` | Modelo do Gemini usado na verificação (opcional; padrão `gemini-3.6-flash`) |
| `CNPJ_CONSULTA_EXTERNA` | `true` (padrão) consulta a existência do CNPJ na BrasilAPI no cadastro; `false` desativa. Se a BrasilAPI estiver fora do ar, o cadastro segue |
| `MAIL_PASSWORD` | Senha de app do Gmail do suporte |
| `PORT` | Porta HTTP (definida pela hospedagem) |


## Principais rotas da interface

- `/` - página inicial
- `/entrar` - cadastro, login e recuperação de senha
- `/campanhas` - listagem de campanhas
- `/campanhas/:codigo` - detalhe da campanha
- `/campanhas/nova` - nova campanha (instituição)
- `/voluntariado` - listagem de vagas
- `/voluntariado/:codigo` - detalhe da vaga
- `/voluntariado/nova` - nova vaga (instituição)
- `/instituicoes` e `/instituicoes/:codigo` - instituições
- `/painel` - painel da instituição
- `/perfil` - área do doador/voluntário
- `/sobre` - página institucional

## Principais endpoints

Todos os endpoints usam o prefixo `/api`.

**Autenticação**
- `POST /auth/cadastro` e `POST /auth/login`
- `POST /auth/recuperar/pergunta` e `POST /auth/recuperar/redefinir`

**Conta**
- `GET /usuarios/me`
- `PATCH /usuarios/me/foto`, `/contato`, `/endereco`, `/senha`, `/pergunta-seguranca` e `/instituicao`

**Campanhas e doações**
- `GET /campanhas`, `GET /campanhas/destaques` e `GET /campanhas/{codigo}`
- `POST /campanhas`, `POST /campanhas/{id}/atualizacoes` e `POST /campanhas/{id}/documentos`
- `POST /doacoes`, `GET /doacoes/minhas`, `GET /doacoes/campanha/{id}` e `PATCH /doacoes/{id}/analise`

**Voluntariado**
- `GET /vagas`, `GET /vagas/{codigo}` e `POST /vagas`
- `POST /vagas/{id}/inscricoes`, `GET /inscricoes/minhas` e `GET /inscricoes/ong`
- `PATCH /inscricoes/{id}/analise`, `PATCH /inscricoes/{id}/status` e `PUT /inscricoes/{id}/avaliacao`

**Instituições, conversas e notificações**
- `GET /instituicoes`, `GET /instituicoes/{codigo}` e avaliações da instituição
- `GET /conversas` e endpoints de mensagens
- `GET /notificacoes`, `GET /notificacoes/nao-lidas`, `PATCH /notificacoes/lidas` e `DELETE /notificacoes`

**Painel e suporte**
- `GET /dashboard` e `GET /dashboard/publico`
- `POST /suporte`


## Próximos passos

- Testes unitários e de integração do backend e testes do frontend (hoje há a coleção Postman).
- Armazenamento das imagens em um serviço de objetos com CDN, no lugar de base64 no banco.
- Integração com um gateway de pagamento para doações reais.
- Pipeline de integração contínua.
- Melhorias de acessibilidade e estados de carregamento.

## Licença

Ainda não definida.
