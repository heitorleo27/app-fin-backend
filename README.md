# App Fin - Backend API

API REST desenvolvida em Node.js + Express para o aplicativo de controle financeiro pessoal "App Fin Mobile".

## Tecnologias

- Runtime: Node.js
- Framework: Express.js
- Banco de Dados: SQLite3 (ou seu banco de dados)
- CORS: Habilitado para integração com frontend mobile
- Body Parser: Para parsing de JSON

## Instalação

bash
# Clone o repositório
git clone https://github.com/seu-usuario/app-fin-backend.git
cd app-fin-backend

# Instale as dependências
npm install

# Configure variáveis de ambiente (opcional)
cp .env.example .env
# Edite o .env conforme necessário

Execução

Desenvolvimento
npm run dev
# Servidor disponível em: http://localhost:3000

Produção

npm start

Categorias

GET    /categorias

Retorna lista de categorias para transações.

Resposta:

[
  {
    "id": 1,
    "nome": "Alimentação"
  },
  {
    "id": 2, 
    "nome": "Transporte"
  }
]

Transações

GET    /transacoes
GET    /transacoes?mes=12&ano=2024
POST   /transacoes
PUT    /transacoes/:id
DELETE /transacoes/:id

GET /transacoes - Lista todas as transações
POST /transacoes - Cria nova transação

{
  "descricao": "Supermercado",
  "valor": 150.50,
  "tipo": "despesa",
  "categoria": "Alimentação",
  "formaPagamento": "cartao",
  "data": "2024-12-10",
  "parcelado": false,
  "totalParcelas": 1,
  "parcelaAtual": 1
}

Resumo Financeiro

GET    /resumo
GET    /resumo?mes=12&ano=2024

Retorna resumo financeiro do mês especificado.

Resposta:

{
  "receitas": 8500.00,
  "despesas": 3067.90,
  "saldo": 5432.10,
  "cartoes": [
    {
      "id": 1,
      "nome": "Nubank",
      "limite": 5000,
      "utilizado": 1200,
      "disponivel": 3800
    }
  ]
}

Estrutura do Banco de Dados
Tabela: transacoes

CREATE TABLE transacoes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  descricao TEXT NOT NULL,
  valor REAL NOT NULL,
  tipo TEXT NOT NULL, -- 'receita' ou 'despesa'
  categoria TEXT NOT NULL,
  formaPagamento TEXT NOT NULL,
  data DATE NOT NULL,
  parcelado BOOLEAN DEFAULT 0,
  totalParcelas INTEGER DEFAULT 1,
  parcelaAtual INTEGER DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

Tabela: categorias

CREATE TABLE categorias (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nome TEXT NOT NULL UNIQUE
);

CORS Configuração
O backend está configurado para aceitar requisições de:

http://localhost:8081 (Expo Dev Server)

http://192.168.1.*:8081 (Dispositivos na rede local)

exp://* (Expo Go app)

Dados de Exemplo
Ao iniciar pela primeira vez, o banco é populado com dados de exemplo:

8 categorias padrão

Transações de exemplo do último mês

Cartões de crédito pré-cadastrados

Troubleshooting
"Cannot GET /"
Verifique se o servidor está rodando (npm run dev)

Acesse http://localhost:3000/categorias para testar

CORS Errors
Certifique-se de que o frontend está usando o IP correto

Verifique as configurações de CORS no arquivo principal

Banco de Dados
O arquivo do banco é criado automaticamente na primeira execução

Dados são mantidos entre reinicializações

Integração com Frontend Mobile
O aplicativo mobile consome esta API através do serviço api.js:

const API_URL = 'http://SEU_IP_AQUI:3000';
// No desenvolvimento: http://localhost:3000
// Na rede: http://192.168.1.7:3000 (seu IP local)

 Testes

 # Teste os endpoints manualmente com curl:
curl http://localhost:3000/categorias
curl http://localhost:3000/transacoes

# Ou com ferramentas como Postman/Insomnia

Licença
Este projeto foi desenvolvido para fins educacionais como parte do curso SENAC.

Autor
Heitor Leonardo - GitHub

Contexto Acadêmico
Backend desenvolvido como parte do Desafio III - Individual, demonstrando:

Criação de API REST com Node.js/Express
Implementação de operações CRUD completas
Configuração de CORS para aplicações mobile
Estruturação de banco de dados relacional
Integração frontend/backend
