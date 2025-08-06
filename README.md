# Backend GlowBot

Backend em Node.js com Express para o GlowBot, com integração de pagamentos via webhook e Supabase para gerenciamento de acessos.

## Estrutura do Projeto

```
backend-glowbot/
├── scripts/
│   └── init-database.js
├── src/
│   ├── config/
│   │   └── supabase.js
│   ├── controllers/
│   │   └── webhook.controller.js
│   ├── middlewares/
│   │   └── auth.middleware.js
│   ├── models/
│   │   └── database.models.js
│   ├── routes/
│   │   ├── index.js
│   │   └── webhook.routes.js
│   ├── services/
│   │   └── email.service.js
│   ├── utils/
│   │   ├── helpers.js
│   │   └── logger.js
│   └── index.js
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Funcionalidades

- Recebimento de webhooks de pagamento (compatível com Kiwify)
- Integração com Supabase para armazenamento de dados
- Criação automática de contas de usuário após pagamento
- Geração e envio de credenciais de acesso por email
- Gerenciamento de acessos baseado em pagamentos
- Suporte a múltiplos provedores de email (SMTP e Resend)

## Pré-requisitos

- Node.js (v14 ou superior)
- NPM ou Yarn
- Conta no Supabase
- Servidor SMTP para envio de emails ou conta no Resend.com

## Instalação

1. Clone o repositório:

```bash
git clone <url-do-repositorio>
cd backend-glowbot
```

2. Instale as dependências:

```bash
npm install
# ou
yarn install
```

3. Configure as variáveis de ambiente:

```bash
cp .env.example .env
# Edite o arquivo .env com suas configurações
```

4. Inicialize o banco de dados no Supabase:

```bash
npm run init-db
# ou
yarn init-db
```

5. Inicie o servidor:

```bash
npm run dev
# ou
yarn dev
```

## Configuração do Supabase

### Tabelas necessárias

1. **payments**
   - payment_id (string, primary key)
   - email (string)
   - amount (float)
   - status (string)
   - payment_date (timestamp)
   - metadata (json)

2. **user_access**
   - id (uuid, primary key)
   - user_email (string)
   - access_level (string)
   - granted_at (timestamp)
   - expires_at (timestamp)
   - is_active (boolean)

3. **users**
   - id (uuid, primary key)
   - email (string, unique)
   - name (string)
   - password (string, hashed)
   - phone (string, optional)
   - document (string, optional)
   - created_at (timestamp)
   - last_login (timestamp)
   - metadata (json)
   - is_active (boolean)

## Endpoints da API

### Webhook de Pagamento

```
POST /api/webhook/payment
```

Compatível com webhooks da Kiwify. O sistema processa o webhook, cria ou atualiza o usuário, registra o pagamento, concede acesso e envia as credenciais por email.

### Status do Webhook

```
GET /api/webhook/status
```

Retorna o status do serviço de webhook para verificação de saúde do sistema.

## Licença

ISC