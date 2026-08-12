# Solidare

Plataforma que conecta doadores a ONGs verificadas.

## Arquitetura do backend (MVC)

```
backend/src/main/java/com/solidare/backend/
├── model/        # Entidades JPA (Usuario, Campanha, Doacao, VagaVoluntariado, Inscricao, ...)
├── repository/   # Interfaces Spring Data JPA
├── service/      # Regras de negócio
├── controller/   # Controllers REST (camada MVC que recebe requisições e devolve DTOs em JSON)
├── dto/          # Objetos de request/response (records)
├── security/     # JWT, UserDetails, filtro de autenticação
├── config/       # Segurança, CORS e carga inicial de dados (DataSeeder)
└── exception/    # Exceções de negócio e handler global
```

O papel de "View" tradicional do MVC é assumido pelos DTOs/JSON retornados pelos controllers, já que o frontend é uma SPA React separada.

### Pré-requisitos
- JDK 17+
- Maven 3.9+
- MySQL 8+ rodando localmente (ou ajuste `application.properties`)

### Configuração
1. Crie o banco (ou deixe o `createDatabaseIfNotExist=true` da URL cuidar disso):
   ```sql
   CREATE DATABASE solidare;
   ```
2. Ajuste usuário/senha do MySQL em `backend/src/main/resources/application.properties` (`spring.datasource.username` / `spring.datasource.password`), se necessário.
3. Rode a aplicação:
   ```bash
   cd backend
   mvn spring-boot:run
   ```
4. A API sobe em `http://localhost:8080`. Na primeira execução, o `DataSeeder` popula o banco com 3 ONGs, 5 campanhas, 4 vagas de voluntariado e um doador de exemplo (equivalente aos dados do protótipo).

Usuários de teste criados pelo seed (senha `senha1234` para todos):
- `instituto@maosqueajudam.org.br` (ONG)
- `contato@novoamanhecer.org.br` (ONG)
- `contato@semearfuturo.org.br` (ONG)
- `marina@email.com` (Doadora)

### Principais endpoints
- `POST /api/auth/cadastro`, `POST /api/auth/login`
- `GET /api/campanhas`, `GET /api/campanhas/destaques`, `GET /api/campanhas/{id}`, `POST /api/campanhas` (ONG)
- `POST /api/doacoes`, `GET /api/doacoes/minhas`, `GET /api/doacoes/meu-impacto`
- `GET /api/vagas`, `POST /api/vagas/{id}/inscricoes`, `GET /api/inscricoes/minhas`
- `GET /api/dashboard` (KPIs e gráficos do painel da ONG)

## Frontend (React + Vite)

```
frontend/src/
├── api/          # Chamadas HTTP (axios) por domínio
├── context/      # AuthContext (login, cadastro, sessão via JWT)
├── components/   # Header, Footer, CampaignCard, ProtectedRoute, Logo
├── pages/        # Home, Auth, Dashboard, Campaigns, CampaignDetail, Volunteer, Profile
└── styles/       # CSS global com a paleta e componentes visuais do protótipo
```

### Rodando
```bash
cd frontend
npm install
npm run dev
```
Abre em `http://localhost:5173`. As chamadas para `/api/*` são redirecionadas (proxy do Vite) para o backend em `http://localhost:8080`.


## Rodando tudo junto
1. Suba o backend (`mvn spring-boot:run`, porta 8080).
2. Suba o frontend (`npm run dev`, porta 5173).
3. Acesse `http://localhost:5173`.
