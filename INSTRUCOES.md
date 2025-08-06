# Instruções para Configuração e Teste do GlowBot

## Configuração Realizada

O sistema foi configurado com as seguintes credenciais do Resend:

- **API Key**: re_QMSm4Maw_LovroDmQoyracZsYfdEFXgvg
- **Domínio de Envio**: contato@glowlyia.com

Estas configurações foram adicionadas ao arquivo `.env` na raiz do projeto.

## Como Testar o Envio de Email

Para verificar se a configuração do Resend está funcionando corretamente, execute o seguinte comando:

```bash
npm run test-email
```

Este comando enviará um email de teste para o endereço configurado (contato@glowlyia.com) e mostrará o resultado no console.

## Como Iniciar o Servidor

Para iniciar o servidor em modo de desenvolvimento com recarga automática:

```bash
npm run dev
```

Para iniciar o servidor em modo de produção:

```bash
npm start
```

## Como Inicializar o Banco de Dados

Se você ainda não inicializou o banco de dados no Supabase, execute:

```bash
npm run init-db
```

## Testando o Webhook

Para testar o recebimento de webhooks da Kiwify, você pode usar uma ferramenta como o Postman ou o cURL para enviar uma requisição POST para o endpoint:

```
POST http://localhost:3000/api/webhook/payment
```

Com o corpo da requisição contendo o formato do webhook da Kiwify conforme o exemplo fornecido.

## Verificando o Status do Webhook

Para verificar se o endpoint de webhook está ativo:

```
GET http://localhost:3000/api/webhook/status
```

## Fluxo de Processamento

Quando um webhook da Kiwify é recebido:

1. O sistema mapeia os dados do webhook para o formato interno
2. Verifica se o pagamento já foi processado anteriormente
3. Cria ou obtém o usuário no Supabase
   - Se for um novo usuário, gera uma senha aleatória
   - Se o usuário já existir, apenas obtém seus dados
4. Registra o pagamento no Supabase
5. Determina o nível de acesso com base no nome do produto
6. Calcula a data de expiração com base no período de assinatura
7. Concede acesso ao usuário no Supabase
8. Envia email de confirmação com as credenciais (se for um novo usuário) usando o Resend

## Observações Importantes

- O sistema está configurado para usar o Resend como provedor de email principal
- As credenciais de acesso são enviadas apenas para novos usuários
- O sistema gera senhas aleatórias seguras para novos usuários
- As senhas são armazenadas com hash no banco de dados usando bcrypt