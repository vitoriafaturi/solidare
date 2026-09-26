# Solidare

Plataforma web que aproxima doadores, voluntarios e instituicoes sociais por meio de campanhas, doacoes registradas com comprovante e oportunidades de voluntariado. O sistema tambem oferece perfis publicos de instituicoes, comunicacao direta e recursos de acompanhamento.

O repositorio contem uma aplicacao funcional em desenvolvimento. O levantamento detalhado de escopo, regras, fluxos, arquitetura e limitacoes esta em [docs/levantamento-funcional-solidare.md](docs/levantamento-funcional-solidare.md). Esse documento tambem serve de base tecnica para a redacao do trabalho academico; nao substitui as normas e o modelo exigidos pela instituicao de ensino.

## Funcionalidades implementadas

- Cadastro e login para doadores e instituicoes, com autenticacao stateless por JWT.
- Consulta publica de campanhas, oportunidades de voluntariado e instituicoes, com filtros e busca.
- Criacao de campanhas por instituicoes, com meta, categoria, prazo opcional, imagem e QR Code Pix.
- Registro de doacao fora da plataforma: o doador paga pelo meio indicado pela instituicao e envia uma imagem do comprovante. A instituicao confirma ou recusa a solicitacao.
- Triagem informativa opcional do comprovante por IA (Gemini), sem substituir a analise humana.
- Atualizacoes e documentos de prestacao de contas associados a campanhas.
- Publicacao de vagas, inscricoes, analise pela instituicao e registro de conclusao do voluntariado.
- Perfil publico de instituicao, galeria, campanhas, vagas e avaliacoes feitas por doadores.
- Conversas entre doadores e instituicoes, com mensagens de texto e imagem.
- Painel da instituicao e area do doador com indicadores, historicos e dados de perfil.
- Edicao de foto, endereco e senha; instituicoes tambem editam descricao, area, data de inicio, colaboradores e fotos complementares.
- Consulta de CEP e verificacao de CNPJ via BrasilAPI durante o cadastro; consulta de CEP tambem esta disponivel no formulario de vagas.

## Limites conhecidos

- A Solidare nao processa pagamentos. QR Code Pix e comprovante apoiam um fluxo externo, e a confirmacao final e manual pela instituicao.
- A frequencia mensal existe no modelo de dados, mas a interface envia frequencia unica e nao implementa cobrancas recorrentes.
- O status de verificacao de instituicao existe no modelo, mas nao ha fluxo administrativo para validar/aprovar ONGs.
- Notificacoes, recuperacao de senha e formulario funcional de contato ainda nao estao implementados.
- O codigo-fonte nao contem testes automatizados dedicados. O schema e atualizado pelo Hibernate (`ddl-auto=update`); nao ha migrations Flyway.
- A rota de consulta de inscricoes por vaga e publica e sua resposta inclui nome, e-mail e celular do voluntario. O historico de doacoes por campanha tambem precisa de revisao de autorizacao e privacidade.

## Tecnologias

### Frontend

- React 18
- Vite
- JavaScript e JSX
- React Router
- Axios
- CSS customizado

### Backend

- Java 17
- Spring Boot 3.3.4
- Spring MVC
- Spring Data JPA
- Spring Security
- JWT com JJWT
- Bean Validation
- Lombok

### Banco de dados

- MySQL 8

### Integracoes

- BrasilAPI para consultas de CEP e CNPJ.
- Gemini opcional para triagem informativa de imagens de comprovantes.
- Pix e realizado fora da plataforma; nao ha gateway de pagamento integrado.

## Estrutura do projeto

```text
solidare/
├── backend/       API REST em Spring Boot
│   └── src/main/
│       ├── java/com/solidare/backend/
│       │   ├── config/       Configuracoes e carga inicial
│       │   ├── controller/   Endpoints HTTP
│       │   ├── dto/          Objetos de entrada e resposta
│       │   ├── model/        Entidades JPA
│       │   ├── repository/   Repositorios
│       │   ├── security/     JWT e autenticacao
│       │   └── service/      Regras de negocio
│       └── resources/        Configuracoes da aplicacao
├── docs/          levantamento funcional e base para trabalho academico
└── frontend/      Interface React/Vite
	└── src/
		├── api/              Clientes da API
		├── components/       Componentes reutilizaveis
		├── context/          Estado de autenticacao
		├── pages/            Telas da aplicacao
		├── styles/           Estilos globais
		└── utils/             Funcoes auxiliares
```

## Requisitos

- Java 17 ou superior
- Maven 3.9 ou superior
- Node.js 18 ou superior
- MySQL 8

## Configuracao do banco

1. Crie um banco MySQL para o ambiente local.
2. Copie `backend/src/main/resources/application-example.properties` para `backend/src/main/resources/application-local.properties`.
3. Preencha a URL, o usuario e a senha do banco.

O arquivo `application-local.properties` nao deve ser versionado. Para habilitar a triagem de comprovantes por IA, configure `GEMINI_API_KEY` no ambiente; sem a chave, o fluxo de doacao segue sem analise automatica. O segredo JWT padrao e apenas para desenvolvimento e deve ser substituido antes de implantacao.

## Executando o backend

Na pasta `backend`, execute:

```bash
mvn spring-boot:run -Dspring-boot.run.profiles=local
```

A API ficara disponivel em `http://localhost:8080`.

Para executar os testes:

```bash
mvn test
```

O comando esta disponivel, mas atualmente nao ha testes automatizados dedicados no repositorio.

## Executando o frontend

Na pasta `frontend`, instale as dependencias e inicie o servidor:

```bash
npm install
npm run dev
```

A interface ficara disponivel em `http://localhost:5173`.

Comandos disponiveis:

```bash
npm run lint
npm run build
npm run preview
```

## Principais rotas da interface

- `/` - pagina inicial
- `/entrar` - cadastro e login
- `/campanhas` - listagem de campanhas
- `/campanhas/:id` - detalhe da campanha
- `/campanhas/nova` - nova campanha para ONG
- `/voluntariado` - listagem de vagas
- `/voluntariado/:id` - detalhe da vaga
- `/voluntariado/nova` - nova vaga para ONG
- `/instituicoes` e `/instituicoes/:id` - diretorio, perfis e avaliacoes
- `/painel` - dashboard da ONG
- `/perfil` - perfil do doador
- `/sobre` e `/contato` - paginas institucionais; contato sem formulario funcional

## Principais endpoints

Todos os endpoints usam o prefixo `/api`.

- `POST /auth/cadastro` e `POST /auth/login`
- `GET /campanhas`, `GET /campanhas/destaques` e `GET /campanhas/{id}`
- `POST /campanhas` para criar uma campanha
- `POST /campanhas/{id}/atualizacoes` para publicar uma atualizacao
- `POST /doacoes` para registrar uma doacao
- `GET /doacoes/minhas` e `GET /doacoes/meu-impacto`
- `GET /vagas` e `GET /vagas/{id}`
- `POST /vagas` para criar uma vaga
- `POST /vagas/{vagaId}/inscricoes` para realizar uma inscricao
- `GET /inscricoes/minhas` e `GET /inscricoes/ong`
- `/instituicoes` e endpoints de avaliacoes
- `GET /conversas` e endpoints de mensagens
- `/usuarios/me` e endpoints de atualizacao de perfil
- `GET /dashboard` e `GET /dashboard/publico`

## Proximas prioridades

Testes automatizados, revisao do controle de acesso e privacidade, validacao de prazo e capacidade das vagas, migrations, verificacao institucional, notificacoes, recuperacao de senha e infraestrutura reproduzivel.

## Licenca

Ainda nao definida.
