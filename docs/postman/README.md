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
| **Segurança** | Rota protegida sem token, com token válido e com token inválido; doação sem login; doador tentando criar campanha | 401, 200, 401, 401 e 422 |
| **Validações** | Doação com valor 0; doação sem comprovante; campanha sem QR Code Pix; campanha com meta 0; imagem em formato inválido | 400 com mensagem explicativa |

Cada requisição também verifica se a resposta veio em menos de 3 segundos.

## Variáveis

| Variável | Uso |
|---|---|
| `baseUrl` | Endereço da API. Padrão: `https://solidare-zmlj.onrender.com/api`. Para testar localmente, troque por `http://localhost:8080/api`. |
| `tokenDoador` | Preenchida automaticamente após o cadastro de teste. |
| `emailTeste`, `cpfTeste` | Gerados automaticamente a cada execução. |

## Observações importantes

- **Cada execução cria uma conta de doador de teste** no banco do ambiente testado. Em produção, remova essas contas depois, se necessário.
- **Não versione Environments exportados** com tokens ou senhas reais.
