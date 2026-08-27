# Solidare

Plataforma web para conectar doadores, voluntarios e ONGs por meio de campanhas sociais e oportunidades de voluntariado.

O projeto esta em desenvolvimento. A aplicacao ja possui os principais fluxos de navegacao, autenticacao, campanhas, doacoes, voluntariado, perfil, dashboard e conversas, mas ainda precisa de testes, ajustes de infraestrutura e amadurecimento de algumas regras de negocio.

## Estado atual

### Implementado

- Cadastro e login com autenticacao JWT.
- Perfis de usuario comum/doador e ONG.
- Listagem de campanhas, destaques, filtros por categoria e detalhes.
- Criacao de campanhas por usuarios do tipo ONG.
- Publicacao de atualizacoes e documentos de campanhas.
- Registro de doacoes e consulta do historico do doador.
- Indicadores de impacto do doador.
- Listagem e detalhes de vagas de voluntariado.
- Criacao de vagas por ONGs.
- Inscricao em vagas e acompanhamento de status.
- Avaliacao de participacoes em voluntariado.
- Dashboard para ONG.
- Conversas e envio de mensagens.
- Edicao de foto, endereco e senha no perfil.
- Consulta de CNPJ e CEP durante o cadastro.

### Em desenvolvimento ou planejado

- Testes automatizados do backend e frontend.
- Migrations versionadas do banco com Flyway.
- Integracao com um gateway de pagamento para doacoes reais.
- Fluxo de verificacao e aprovacao de ONGs.
- Notificacoes de mensagens, atualizacoes e inscricoes.
- Relatorios de impacto e transparencia financeira.
- Melhorias de acessibilidade, tratamento de erros e estados de carregamento.
- Pipeline de integracao continua e ambiente reproduzivel com Docker.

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

O projeto ainda utiliza a criacao/atualizacao automatica do schema pelo Hibernate em desenvolvimento. O uso de migrations com Flyway esta planejado.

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

O arquivo `application-local.properties` nao deve ser versionado. Ele ja esta previsto no `.gitignore` do backend.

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
- `/painel` - dashboard da ONG
- `/perfil` - perfil do doador
- `/sobre` e `/contato` - paginas institucionais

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
- `GET /conversas` e endpoints de mensagens
- `GET /dashboard` e `GET /dashboard/publico`

## Contribuindo

Antes de abrir uma alteracao:

1. Crie uma branch descrevendo a tarefa.
2. Execute `mvn test` no backend.
3. Execute `npm run lint` e `npm run build` no frontend.
4. Descreva no pull request o que foi alterado e como validar.

Boas primeiras contribuicoes incluem testes para autenticacao e doacoes, melhorias no tratamento de erros da interface, documentacao do ambiente local e implementacao de migrations do banco.

## Licenca

Ainda nao definida.
