const express = require('express');
const router = express.Router();
const webhookController = require('../controllers/webhook.controller');
const { webhookSourceVerification } = require('../middlewares/auth.middleware');

// Rota para receber webhooks de pagamento
// Aplicamos o middleware de verificação de origem para garantir que o webhook é legítimo
router.post('/payment', webhookSourceVerification, webhookController.handlePaymentWebhook);

// Rota para verificar o status do webhook (útil para testes)
router.get('/status', (req, res) => {
  res.json({
    status: 'active',
    message: 'Webhook endpoint está ativo e pronto para receber notificações de pagamento'
  });
});

module.exports = router;