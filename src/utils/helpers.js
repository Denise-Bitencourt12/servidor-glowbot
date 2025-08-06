/**
 * Arquivo de funções utilitárias para uso em toda a aplicação
 */

/**
 * Formata uma data para exibição no formato brasileiro
 * @param {string|Date} date - Data a ser formatada
 * @returns {string} Data formatada (DD/MM/YYYY)
 */
function formatDate(date) {
  return new Date(date).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
}

/**
 * Calcula a data de expiração com base no período de assinatura
 * @param {string} period - Período da assinatura (monthly, yearly, lifetime)
 * @returns {string} Data de expiração em formato ISO
 */
function calculateExpiryDate(period) {
  const now = new Date();
  
  switch (period.toLowerCase()) {
    case 'monthly':
      now.setMonth(now.getMonth() + 1);
      break;
    case 'yearly':
      now.setFullYear(now.getFullYear() + 1);
      break;
    case 'lifetime':
      // Para acesso vitalício, definimos uma data bem distante no futuro
      now.setFullYear(now.getFullYear() + 100);
      break;
    default:
      // Padrão: 1 mês
      now.setMonth(now.getMonth() + 1);
  }
  
  return now.toISOString();
}

/**
 * Gera um ID único baseado em timestamp e números aleatórios
 * @param {string} prefix - Prefixo opcional para o ID
 * @returns {string} ID único gerado
 */
function generateUniqueId(prefix = '') {
  const timestamp = new Date().getTime();
  const random = Math.floor(Math.random() * 10000);
  return `${prefix}${timestamp}${random}`;
}

/**
 * Sanitiza dados de entrada para evitar injeção de código
 * @param {Object} data - Objeto com dados a serem sanitizados
 * @returns {Object} Objeto com dados sanitizados
 */
function sanitizeInput(data) {
  if (!data) return data;
  
  if (typeof data === 'string') {
    // Sanitizar string
    return data
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;')
      .replace(/\//g, '&#x2F;');
  }
  
  if (typeof data === 'object') {
    // Sanitizar objeto recursivamente
    const sanitized = {};
    for (const key in data) {
      if (Object.prototype.hasOwnProperty.call(data, key)) {
        sanitized[key] = sanitizeInput(data[key]);
      }
    }
    return sanitized;
  }
  
  // Retornar outros tipos de dados sem alteração
  return data;
}

module.exports = {
  formatDate,
  calculateExpiryDate,
  generateUniqueId,
  sanitizeInput
};