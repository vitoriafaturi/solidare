# Testes de API com Postman

Collection com testes automatizados de **segurança** e **validação de dados** da API do Solidare.

Arquivo: [`Solidare.postman_collection.json`](Solidare.postman_collection.json)

## Como usar

1. No Postman, clique em **Import** e selecione o arquivo da collection.
2. Clique com o botão direito na collection e escolha **Run collection**.
3. Execute tudo de uma vez. Os resultados aparecem na tela do Collection Runner.

Não é preciso configurar token nem Environment: a collection já traz a variável `baseUrl` e guarda o token sozinha.

## O que é testado

| Pasta | Casos | Esperado |
|---|---|---|
| **0. Preparação** | Cadastro de um doador de teste (e-mail e CPF gerados na hora) | 201 e token |
| **Segurança** | Rota protegida sem token, com token válido e com token inválido; doação sem login; doador tentando criar campanha | 401, 200, 401, 401 e 403 |
| **Validações** | Doação com valor 0; doação sem comprovante; campanha sem QR Code Pix; campanha com meta 0; imagem em formato inválido | 400 com mensagem explicativa |

| **Desempenho - RNF03** | Tempo de resposta de 5 rotas públicas por iteração (campanhas, vagas, instituições, dashboard e destaques de campanhas), com um aquecimento no início de cada iteração (não medido) e resumo com média, p95 e maior tempo | 200 e média, p95 e maior tempo abaixo de 3 s |
| **Disponibilidade - RNF07** | 6 requisições por iteração: 4 rotas públicas (dashboard, campanhas, vagas, instituições), 1 rota protegida sem token (401) e uma nova consulta ao dashboard no resumo; calcula a taxa de requisições atendidas | disponibilidade ≥ 99% e nenhuma resposta 5xx |

Cada requisição também verifica se a resposta veio em menos de 3 segundos.

### Como rodar os testes de RNF03 e RNF07

Esses dois testes são estatísticos e dependem de várias repetições:

1. No Collection Runner, marque **somente** as pastas *Desempenho - RNF03* e *Disponibilidade - RNF07* (não é preciso rodar o cadastro).
2. **RNF03:** 10 iterações, sem delay. A primeira requisição é um aquecimento, pois o Render gratuito hiberna.
3. **RNF07:** 20 iterações com 1000 ms de delay (o delay do Postman é entre requisições, o que dá cerca de 3 minutos de monitoramento).
4. Os números (média, p95, maior tempo, disponibilidade) aparecem no nome dos testes de resumo e no **Console** do Postman.

Por rodar em intervalo curto, o RNF07 mede a disponibilidade durante a execução, não a disponibilidade mensal do serviço.

## Variáveis

| Variável | Uso |
|---|---|
| `baseUrl` | Endereço da API. Padrão: `https://solidare-zmlj.onrender.com/api`. Para testar localmente, troque por `http://localhost:8080/api`. |
| `tokenDoador` | Preenchida automaticamente após o cadastro de teste. |
| `emailTeste`, `cpfTeste` | Gerados automaticamente a cada execução. |
| `rnf03_tempos`, `rnf07_total`, `rnf07_ok` | Acumuladores dos testes de RNF03 e RNF07, zerados na 1ª iteração. |

## Observações importantes

- **Cada execução cria uma conta de doador de teste** no banco do ambiente testado. Em produção, remova essas contas depois, se necessário.
- **Não versione Environments exportados** com tokens ou senhas reais.
