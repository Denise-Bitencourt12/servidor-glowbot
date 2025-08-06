/**
 * Utilitários para mapear diferentes formatos de webhook para o formato interno
 */
const { SUBSCRIPTION_PERIODS } = require('../models/database.models');
const logger = require('./logger');

/**
 * Mapeia o período de assinatura da Kiwify para o formato interno
 * @param {string} kiwifyFrequency - Frequência da Kiwify (annually, monthly, etc)
 * @returns {string} Período no formato interno
 */
function mapKiwifyPeriodToInternal(kiwifyFrequency) {
  const mapping = {
    'annually': SUBSCRIPTION_PERIODS.ANNUALLY,
    'monthly': SUBSCRIPTION_PERIODS.MONTHLY,
    'quarterly': SUBSCRIPTION_PERIODS.QUARTERLY,
    'semiannually': SUBSCRIPTION_PERIODS.SEMIANNUAL
  };
  
  return mapping[kiwifyFrequency?.toLowerCase()] || SUBSCRIPTION_PERIODS.MONTHLY;
}

/**
 * Mapeia o webhook da Kiwify para o formato interno
 * @param {Object} kiwifyWebhook - Webhook da Kiwify
 * @returns {Object} Dados no formato interno
 */
function mapKiwifyWebhook(kiwifyWebhook) {
  try {
    if (!kiwifyWebhook || !kiwifyWebhook.order) {
      throw new Error('Webhook da Kiwify inválido ou sem dados de pedido');
    }
    
    const { order } = kiwifyWebhook;
    
    // Verificar se é um webhook de pagamento aprovado
    if (order.webhook_event_type !== 'order_approved' || order.order_status !== 'paid') {
      logger.info('Webhook ignorado: não é um pagamento aprovado', { 
        event: order.webhook_event_type, 
        status: order.order_status 
      });
      return null;
    }
    
    // Extrair dados do cliente
    const customer = order.Customer || {};
    const product = order.Product || {};
    const subscription = order.Subscription || {};
    const plan = subscription.plan || {};
    
    // Mapear para o formato interno
    return {
      payment_id: order.order_id,
      email: customer.email,
      customer_name: customer.full_name,
      amount: order.Commissions?.charge_amount || 0,
      product_id: product.product_id,
      product_name: product.product_name,
      subscription_period: mapKiwifyPeriodToInternal(plan.frequency),
      payment_method: order.payment_method,
      payment_date: order.approved_date,
      customer_data: {
        name: customer.full_name,
        email: customer.email,
        phone: customer.mobile,
        document: customer.CPF || customer.cnpj
      },
      metadata: {
        order_ref: order.order_ref,
        store_id: order.store_id,
        utm_source: order.TrackingParameters?.utm_source,
        utm_medium: order.TrackingParameters?.utm_medium,
        utm_campaign: order.TrackingParameters?.utm_campaign,
        subscription_info: {
          start_date: subscription.start_date,
          next_payment: subscription.next_payment,
          access_until: subscription.customer_access?.access_until,
          plan_name: plan.name,
          plan_frequency: plan.frequency
        }
      }
    };
  } catch (error) {
    logger.error('Erro ao mapear webhook da Kiwify', { error: error.message });
    throw error;
  }
}

module.exports = {
  mapKiwifyWebhook,
  mapKiwifyPeriodToInternal
};