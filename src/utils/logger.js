/**
 * Utilitário para gerenciamento de logs da aplicação
 */

/**
 * Níveis de log disponíveis
 */
const LOG_LEVELS = {
  ERROR: 'ERROR',
  WARN: 'WARN',
  INFO: 'INFO',
  DEBUG: 'DEBUG'
};

/**
 * Formata a mensagem de log com timestamp e nível
 * @param {string} level - Nível do log
 * @param {string} message - Mensagem a ser logada
 * @param {Object} data - Dados adicionais para o log
 * @returns {string} Mensagem formatada
 */
function formatLogMessage(level, message, data) {
  const timestamp = new Date().toISOString();
  let formattedMessage = `[${timestamp}] [${level}] ${message}`;
  
  if (data) {
    try {
      const dataString = JSON.stringify(data);
      formattedMessage += `\nData: ${dataString}`;
    } catch (error) {
      formattedMessage += '\nData: [Não foi possível serializar os dados]';
    }
  }
  
  return formattedMessage;
}

/**
 * Registra uma mensagem de log
 * @param {string} level - Nível do log
 * @param {string} message - Mensagem a ser logada
 * @param {Object} data - Dados adicionais para o log
 */
function log(level, message, data) {
  const formattedMessage = formatLogMessage(level, message, data);
  
  // Em produção, poderia enviar para um serviço de log externo
  if (process.env.NODE_ENV === 'production') {
    // Implementar integração com serviço de log externo
    // Ex: LogDNA, Papertrail, CloudWatch, etc.
  }
  
  // Log no console baseado no nível
  switch (level) {
    case LOG_LEVELS.ERROR:
      console.error(formattedMessage);
      break;
    case LOG_LEVELS.WARN:
      console.warn(formattedMessage);
      break;
    case LOG_LEVELS.DEBUG:
      if (process.env.NODE_ENV !== 'production') {
        console.debug(formattedMessage);
      }
      break;
    case LOG_LEVELS.INFO:
    default:
      console.log(formattedMessage);
  }
}

// Funções de conveniência para cada nível de log
const logger = {
  error: (message, data) => log(LOG_LEVELS.ERROR, message, data),
  warn: (message, data) => log(LOG_LEVELS.WARN, message, data),
  info: (message, data) => log(LOG_LEVELS.INFO, message, data),
  debug: (message, data) => log(LOG_LEVELS.DEBUG, message, data),
  log: log
};

module.exports = logger;