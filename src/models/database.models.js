/**
 * Este arquivo contém as definições dos modelos de dados utilizados no Supabase
 * Serve como documentação e referência para a estrutura do banco de dados
 */

/**
 * Modelo para a tabela de pagamentos
 * @typedef {Object} Payment
 * @property {string} payment_id - ID único do pagamento (geralmente fornecido pelo gateway de pagamento)
 * @property {string} email - Email do cliente que realizou o pagamento
 * @property {number} amount - Valor do pagamento
 * @property {string} status - Status do pagamento (completed, pending, failed, refunded)
 * @property {string} payment_date - Data do pagamento em formato ISO
 * @property {Object} metadata - Dados adicionais do pagamento em formato JSON
 */

/**
 * Modelo para a tabela de acessos de usuários
 * @typedef {Object} UserAccess
 * @property {string} id - ID único do registro de acesso (UUID gerado pelo Supabase)
 * @property {string} user_email - Email do usuário que recebeu o acesso
 * @property {string} access_level - Nível de acesso concedido (default, premium, pro, lifetime)
 * @property {string} granted_at - Data em que o acesso foi concedido em formato ISO
 * @property {string} expires_at - Data de expiração do acesso em formato ISO
 * @property {boolean} is_active - Indica se o acesso está ativo
 */

/**
 * Modelo para a tabela de usuários
 * @typedef {Object} User
 * @property {string} id - ID único do usuário (UUID gerado pelo Supabase)
 * @property {string} email - Email do usuário (único)
 * @property {string} name - Nome completo do usuário
 * @property {string} password - Senha do usuário (hash)
 * @property {string} phone - Número de telefone do usuário
 * @property {string} document - Documento do usuário (CPF/CNPJ)
 * @property {string} created_at - Data de criação do usuário em formato ISO
 * @property {string} last_login - Data do último login em formato ISO
 * @property {Object} metadata - Dados adicionais do usuário em formato JSON
 * @property {boolean} is_active - Indica se o usuário está ativo
 */

// Exportar os nomes das tabelas para uso consistente em toda a aplicação
module.exports = {
  TABLES: {
    PAYMENTS: 'payments',
    USER_ACCESS: 'user_access',
    USERS: 'users'
  },
  ACCESS_LEVELS: {
    DEFAULT: 'default',
    PREMIUM: 'premium',
    PRO: 'pro',
    LIFETIME: 'lifetime'
  },
  SUBSCRIPTION_PERIODS: {
    MONTHLY: 'monthly',
    QUARTERLY: 'quarterly',
    SEMIANNUAL: 'semiannual',
    ANNUALLY: 'annually',
    LIFETIME: 'lifetime'
  }
};