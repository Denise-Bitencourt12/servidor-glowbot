/**
 * Middleware para autenticação de requisições
 * Verifica se a requisição contém um token de API válido
 */

function apiKeyAuth(req, res, next) {
  // Obter o token da requisição (do header ou query parameter)
  const apiKey = req.headers['x-api-key'] || req.query.api_key;
  
  // Verificar se o token foi fornecido
  if (!apiKey) {
    return res.status(401).json({
      status: 'error',
      message: 'API key não fornecida'
    });
  }
  
  // Verificar se o token é válido (comparando com o token definido no .env)
  if (apiKey !== process.env.API_KEY) {
    return res.status(403).json({
      status: 'error',
      message: 'API key inválida'
    });
  }
  
  // Se o token for válido, continua para o próximo middleware/controlador
  next();
}

/**
 * Middleware para verificar a origem do webhook
 * Útil para validar se o webhook está vindo de uma fonte confiável
 */
function webhookSourceVerification(req, res, next) {
  // Implementação específica para o provedor de pagamento
  // Este é um exemplo genérico que pode ser adaptado para provedores específicos como Stripe, PayPal, etc.
  
  // Exemplo: verificar assinatura do webhook (Stripe)
  // const signature = req.headers['stripe-signature'];
  // if (!signature) {
  //   return res.status(400).json({
  //     status: 'error',
  //     message: 'Assinatura do webhook não fornecida'
  //   });
  // }
  
  // Exemplo: verificar IP de origem (para provedores que publicam seus IPs)
  // const allowedIPs = process.env.WEBHOOK_ALLOWED_IPS.split(',');
  // const clientIP = req.ip || req.connection.remoteAddress;
  // if (!allowedIPs.includes(clientIP)) {
  //   return res.status(403).json({
  //     status: 'error',
  //     message: 'Origem não autorizada'
  //   });
  // }
  
  // Para este exemplo, vamos apenas verificar um token secreto compartilhado
  const webhookSecret = req.headers['x-webhook-secret'];
  if (!webhookSecret || webhookSecret !== process.env.WEBHOOK_SECRET) {
    return res.status(403).json({
      status: 'error',
      message: 'Segredo do webhook inválido'
    });
  }
  
  next();
}

module.exports = {
  apiKeyAuth,
  webhookSourceVerification
};