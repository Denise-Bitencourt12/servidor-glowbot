const supabase = require('../config/supabase');
const emailService = require('../services/email.service');
const resendService = require('../services/resend.service');
const userService = require('../services/user.service');
const { TABLES, ACCESS_LEVELS } = require('../models/database.models');
const { calculateExpiryDate, sanitizeInput } = require('../utils/helpers');
const { mapKiwifyWebhook } = require('../utils/webhook-mappers');
const logger = require('../utils/logger');

/**
 * Controlador para lidar com webhooks de pagamento da Kiwify
 * @param {Object} req - Objeto de requisição Express
 * @param {Object} res - Objeto de resposta Express
 */
async function handlePaymentWebhook(req, res) {
  try {
    // Sanitizar dados de entrada para evitar injeção de código
    const rawData = sanitizeInput(req.body);
    
    // Mapear o webhook da Kiwify para o formato interno
    const paymentData = mapKiwifyWebhook(rawData);
    
    // Se o mapeamento retornar null, significa que não é um webhook de pagamento aprovado
    if (!paymentData) {
      return res.status(200).json({
        status: 'ignored',
        message: 'Webhook ignorado: não é um pagamento aprovado'
      });
    }
    
    // Validar se os dados necessários estão presentes
    if (!paymentData.email || !paymentData.payment_id) {
      return res.status(400).json({
        status: 'error',
        message: 'Dados de pagamento inválidos ou incompletos'
      });
    }

    logger.info('Webhook de pagamento recebido', { 
      paymentId: paymentData.payment_id, 
      email: paymentData.email,
      product: paymentData.product_name
    });

    // Verificar se o pagamento já foi processado anteriormente
    const { data: existingPayment, error: queryError } = await supabase
      .from(TABLES.PAYMENTS)
      .select('*')
      .eq('payment_id', paymentData.payment_id)
      .single();

    if (queryError && queryError.code !== 'PGRST116') {
      logger.error('Erro ao consultar pagamento', { error: queryError, paymentId: paymentData.payment_id });
      return res.status(500).json({
        status: 'error',
        message: 'Erro ao verificar pagamento'
      });
    }

    if (existingPayment) {
      return res.status(200).json({
        status: 'success',
        message: 'Pagamento já foi processado anteriormente'
      });
    }

    // Criar ou obter usuário
    const { user, password, isNew } = await userService.createUser({
      email: paymentData.email,
      name: paymentData.customer_data.name,
      phone: paymentData.customer_data.phone,
      document: paymentData.customer_data.document,
      metadata: {
        utm_source: paymentData.metadata.utm_source,
        utm_medium: paymentData.metadata.utm_medium,
        utm_campaign: paymentData.metadata.utm_campaign,
        product_purchased: paymentData.product_name
      }
    });

    // Registrar o pagamento no Supabase
    const { data: payment, error: insertError } = await supabase
      .from(TABLES.PAYMENTS)
      .insert([
        {
          payment_id: paymentData.payment_id,
          email: paymentData.email,
          amount: paymentData.amount,
          status: 'completed',
          payment_date: new Date(paymentData.payment_date || Date.now()).toISOString(),
          metadata: paymentData.metadata
        }
      ])
      .select()
      .single();

    if (insertError) {
      logger.error('Erro ao registrar pagamento', { error: insertError, paymentId: paymentData.payment_id });
      return res.status(500).json({
        status: 'error',
        message: 'Erro ao registrar pagamento'
      });
    }

    // Determinar o nível de acesso com base no produto
    let accessLevel = ACCESS_LEVELS.DEFAULT;
    if (paymentData.product_name) {
      const productNameLower = paymentData.product_name.toLowerCase();
      if (productNameLower.includes('premium')) {
        accessLevel = ACCESS_LEVELS.PREMIUM;
      } else if (productNameLower.includes('pro')) {
        accessLevel = ACCESS_LEVELS.PRO;
      } else if (productNameLower.includes('vitalício') || productNameLower.includes('lifetime')) {
        accessLevel = ACCESS_LEVELS.LIFETIME;
      }
    }

    // Calcular data de expiração
    const expiryDate = calculateExpiryDate(paymentData.subscription_period || 'monthly');

    // Conceder acesso ao usuário
    const { error: accessError } = await supabase
      .from(TABLES.USER_ACCESS)
      .insert([
        {
          user_email: paymentData.email,
          access_level: accessLevel,
          granted_at: new Date().toISOString(),
          expires_at: expiryDate,
          is_active: true
        }
      ]);

    if (accessError) {
      logger.error('Erro ao conceder acesso', { error: accessError, email: paymentData.email });
      return res.status(500).json({
        status: 'error',
        message: 'Erro ao conceder acesso ao usuário'
      });
    }

    // Preparar dados para o email de confirmação
    const emailData = {
      to: paymentData.email,
      name: paymentData.customer_data.name || 'Cliente',
      accessLevel: accessLevel,
      expiryDate: expiryDate,
      password: isNew ? password : undefined,
      isNewUser: isNew
    };
    
    // Enviar email de confirmação com as informações de acesso
    // Tentar usar o Resend primeiro, se estiver configurado
    try {
      if (resendService.isConfigured) {
        await resendService.sendAccessConfirmation(emailData);
        logger.info('Email enviado via Resend', { email: paymentData.email });
      } else {
        await emailService.sendAccessConfirmation(emailData);
        logger.info('Email enviado via Nodemailer', { email: paymentData.email });
      }
    } catch (error) {
      logger.error('Erro ao enviar email de confirmação', { error: error.message, email: paymentData.email });
      // Não interromper o fluxo se o email falhar
    }
    
    logger.info('Processamento de pagamento concluído com sucesso', { 
      paymentId: paymentData.payment_id, 
      email: paymentData.email,
      isNewUser: isNew
    });

    return res.status(200).json({
      status: 'success',
      message: 'Pagamento processado com sucesso e acesso concedido',
      data: { payment_id: payment.payment_id }
    });

  } catch (error) {
    logger.error('Erro ao processar webhook de pagamento', { error: error.message, stack: error.stack });
    return res.status(500).json({
      status: 'error',
      message: 'Erro interno ao processar pagamento'
    });
  }
}

module.exports = {
  handlePaymentWebhook
};