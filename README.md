# Solidare

O Solidare é uma plataforma digital que conecta pessoas e organizações em torno de campanhas sociais, doações e oportunidades de voluntariado. A proposta do sistema é facilitar a relacionamento entre doadores e ONGs verificadas, tornando o processo de apoio social mais transparente, acessível e impactante.

A plataforma foi pensada para fortalecer a conexão entre quem quer ajudar e quem precisa de apoio, criando uma experiência clara para a divulgação de causas, captação de recursos e mobilização de voluntários.

---

## Visão Geral

O Solidare centraliza a gestão de campanhas solidárias em uma solução moderna, com fluxo de cadastro para ONGs e usuários, painel de campanhas, doações, voluntariado e acompanhamento de impacto.

O projeto combina tecnologia, mobilização social e experiência de usuário para criar um ambiente em que:

- ONGs possam divulgar causas e campanhas;
- doadores encontrem oportunidades de apoio reais e verificadas;
- voluntários participem de ações específicas;
- a organização acompanhe impactos e evolução das campanhas.

---

## Objetivo do Projeto

O principal objetivo do Solidare é transformar a forma como a sociedade apoia iniciativas sociais, tornando o processo mais simples, visível e confiável.

A plataforma busca:

- conectar pessoas a causas relevantes;
- dar visibilidade a ONGs e projetos sociais;
- facilitar a captação de doações e voluntariado;
- aumentar a transparência das campanhas;
- criar um ecossistema de apoio social mais acessível digitalmente.

---

## Como funciona

### 1. Perfis de acesso

#### ONGs
As organizações podem acessar um painel administrativo para:

- criar campanhas de arrecadação;
- cadastrar atualizações e documentos da causa;
- divulgar necessidades específicas;
- acompanhar o progresso e a visibilidade da campanha;
- publicar oportunidades de voluntariado.

#### Doadores e voluntários
Os usuários finais podem:

- explorar campanhas ativas;
- visualizar causas por categoria;
- realizar doações;
- se candidatar a vagas de voluntariado;
- acompanhar o impacto das iniciativas apoiadas.

---

### 2. Fluxo de campanhas

A experiência principal do projeto gira em torno de campanhas sociais. Cada campanha pode representar uma necessidade específica, como:

- alimentação;
- educação;
- saúde;
- infraestrutura;
- apoio a animais;
- ações comunitárias.

A partir da campanha, o usuário consegue entender:

- a causa;
- a ONG responsável;
- o objetivo financeiro ou de apoio;
- a evolução da campanha;
- as atualizações realizadas pela organização.

---

### 3. Doações

O sistema permite registrar apoio financeiro em campanhas específicas. Esse fluxo é essencial para que a estrutura do projeto represente um mecanismo real de captação de recursos e engajamento social.

As doações podem ser vistas como parte da jornada do doador, que passa a acompanhar a campanha e compreender o impacto que seu apoio gerou.

---

### 4. Voluntariado

Além das doações, o Solidare também oferece espaço para a mobilização de voluntários. As ONGs podem publicar vagas com descrição da ação, público-alvo e requisitos.

Isso amplia o alcance da plataforma, permitindo que a ajuda aconteça não só por meio financeiro, mas também por meio de tempo, conhecimento e presença.

---

### 5. Transparência e impacto

Uma das características mais importantes da plataforma é a transparência. A campanha pode apresentar:

- descrição clara da necessidade;
- metas e objetivos;
- atualizações periódicas;
- documentos e evidências da execução;
- histórico de ações e progresso.

Essa abordagem fortalece a confiança entre doadores e instituições parceiras.

---

## Funcionalidades principais

- cadastro e autenticação de usuários;
- cadastro de ONGs e perfis institucionais;
- criação de campanhas sociais;
- listagem de campanhas por categoria e destaque;
- página detalhada de campanha;
- histórico de atualizações da campanha;
- anexos e documentos complementares;
- fluxo de doação;
- gestão de vagas de voluntariado;
- painel de dashboard para ONGs;
- autenticação segura com JWT;
- arquitetura orientada a APIs para integração com frontend moderno.

---

## Arquitetura e stack tecnológica

O projeto foi desenvolvido com uma arquitetura moderna e modular, separando frontend, backend e banco de dados.

### Front-end
- React
- Vite
- JavaScript / JSX
- React Router
- CSS customizado

### Back-end
- Java 21
- Spring Boot 4
- Spring Data JPA
- Spring Security
- JWT
- Flyway

### Banco de dados
- MySQL 8

### Estrutura geral
- Frontend responsável pela interface do usuário;
- Backend responsável pela regra de negócio e APIs;
- Banco de dados para persistência de campanhas, usuários, doações e vagas.

---

## Regras de negócio principais

1. O sistema distingue usuários comuns, ONGs e perfis administrativos.
2. As campanhas são vinculadas a uma ONG responsável.
3. Apenas ONGs podem criar e gerenciar campanhas e vagas de voluntariado.
4. Usuários públicos podem explorar campanhas e apoiar causas de forma acessível.
5. O impacto da campanha pode ser acompanhado por atualizações e documentos.
6. A plataforma prioriza confiança, clareza e relacionamento real entre causa e comunidade.

---

## Benefícios esperados

- maior visibilidade para ONGs e projetos sociais;
- aproximação entre doadores e causas relevantes;
- aumento da mobilização de voluntariado;
- maior organização e transparência de campanhas;
- facilidade de gestão de iniciativas sociais em um único ambiente;
- experiência digital amigável para apoiar ações sociais.

---

## Filosofia do produto

O Solidare foi pensado para reduzir as barreiras entre intenção e ação social. A ideia não é apenas receber doações, mas conectar pessoas a causas com propósito, estimular a ação e dar visibilidade ao trabalho realizado por instituições que fazem diferença na comunidade.

A plataforma reforça a importância de uma doação consciente, de uma colaboração ativa e de uma comunicação transparente entre as partes envolvidas.

---

## Status do projeto

Em desenvolvimento.

---

## Conclusão

O Solidare é uma solução para fortalecer o ecossistema de impacto social por meio da tecnologia. Ao conectar doadores, ONGs e voluntários em uma plataforma organizada e transparente, o projeto promove uma experiência mais eficiente, humana e engajadora para quem deseja transformar intenção em ação.
