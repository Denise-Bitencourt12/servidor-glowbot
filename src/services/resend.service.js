/**
 * Serviço para envio de emails usando a API Resend
 */
const { Resend } = require('resend');
const { formatDate } = require('../utils/helpers');
const logger = require('../utils/logger');

// Verificar se a chave da API Resend está configurada
if (!process.env.RESEND_API_KEY) {
  logger.warn('Variável de ambiente RESEND_API_KEY não configurada. O serviço Resend não estará disponível.');
}

// Inicializar o cliente Resend se a chave estiver disponível
const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

/**
 * Envia email de confirmação de acesso após pagamento usando Resend
 * @param {Object} options - Opções do email
 * @param {string} options.to - Email do destinatário
 * @param {string} options.name - Nome do cliente
 * @param {string} options.accessLevel - Nível de acesso concedido
 * @param {string} options.expiryDate - Data de expiração do acesso
 * @param {string} options.password - Senha de acesso (opcional, apenas para novos usuários)
 * @param {boolean} options.isNewUser - Indica se é um novo usuário
 * @returns {Promise} Promessa com o resultado do envio
 */
async function sendAccessConfirmation(options) {
  if (!resend) {
    throw new Error('Serviço Resend não está configurado. Verifique a variável de ambiente RESEND_API_KEY.');
  }
  
  const { to, name, accessLevel, expiryDate, password, isNewUser } = options;
  
  // Formatar a data de expiração para exibição
  const formattedDate = formatDate(expiryDate);
  
  // Determinar o título do plano baseado no accessLevel
  let planTitle = 'Plano Padrão';
  if (accessLevel === 'premium') {
    planTitle = 'Plano Premium';
  } else if (accessLevel === 'pro') {
    planTitle = 'Plano Profissional';
  } else if (accessLevel === 'lifetime') {
    planTitle = 'Plano Vitalício';
  }

  // Conteúdo específico para novos usuários com credenciais
  let credentialsHtml = '';
  if (isNewUser && password) {
    credentialsHtml = `
      <div style="background-color: #f0f7ff; padding: 15px; border-radius: 5px; margin-bottom: 25px; border: 1px solid #c0d7ff;">
        <h3 style="color: #2a5db0; margin-top: 0;">Suas credenciais de acesso:</h3>
        <ul style="color: #555; line-height: 1.6;">
          <li><strong>Email:</strong> ${to}</li>
          <li><strong>Senha:</strong> ${password}</li>
        </ul>
        <p style="color: #555; margin-top: 10px; font-style: italic;">
          Por favor, altere sua senha após o primeiro login por motivos de segurança.
        </p>
      </div>
    `;
  }

  // Configurar o email
  const emailHtml = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 5px;">
      <div style="text-align: center; margin-bottom: 20px;">
        <h1 style="color: #4a6ee0;">GlowBot</h1>
      </div>
      
      <div style="margin-bottom: 30px;">
        <h2 style="color: #333;">Olá, ${name}!</h2>
        <p style="color: #555; line-height: 1.5;">
          Estamos muito felizes em confirmar que seu pagamento foi processado com sucesso e seu acesso ao GlowBot já está ativo!
        </p>
      </div>
      
      ${credentialsHtml}
      
      <div style="background-color: #f9f9f9; padding: 15px; border-radius: 5px; margin-bottom: 25px;">
        <h3 style="color: #4a6ee0; margin-top: 0;">Detalhes do seu plano:</h3>
        <ul style="color: #555; line-height: 1.6;">
          <li><strong>Plano:</strong> ${planTitle}</li>
          <li><strong>Status:</strong> Ativo</li>
          <li><strong>Válido até:</strong> ${accessLevel === 'lifetime' ? 'Acesso vitalício' : formattedDate}</li>
        </ul>
      </div>
      
      <div style="margin-bottom: 25px;">
        <h3 style="color: #333;">Próximos passos:</h3>
        <ol style="color: #555; line-height: 1.6;">
          <li>Acesse sua conta em <a href="https://glowbot.app" style="color: #4a6ee0; text-decoration: none;">glowbot.app</a></li>
          <li>Faça login com seu email (${to})${isNewUser ? ' e a senha fornecida acima' : ''}</li>
          <li>Comece a usar todos os recursos do seu plano!</li>
        </ol>
      </div>
      
      <div style="margin-bottom: 25px;">
        <h3 style="color: #333;">Precisa de ajuda?</h3>
        <p style="color: #555; line-height: 1.5;">
          Se tiver qualquer dúvida ou precisar de suporte, responda a este email ou entre em contato pelo nosso <a href="https://glowbot.app/suporte" style="color: #4a6ee0; text-decoration: none;">portal de suporte</a>.
        </p>
      </div>
      
      <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e0e0e0;">
        <p style="color: #888; font-size: 12px;">
          &copy; ${new Date().getFullYear()} GlowBot. Todos os direitos reservados.<br>
          Este é um email automático, por favor não responda diretamente.
        </p>
      </div>
    </div>
  `;

  try {
    const { data, error } = await resend.emails.send({
      from: `GlowBot <${process.env.RESEND_FROM}>`,
      to: [to],
      subject: isNewUser ? 'Bem-vindo ao GlowBot - Suas Credenciais de Acesso' : 'Bem-vindo ao GlowBot - Seu Acesso foi Ativado!',
      html: emailHtml
    });

    if (error) {
      logger.error('Erro ao enviar email via Resend', { error, to });
      throw new Error(`Erro ao enviar email: ${error.message}`);
    }

    logger.info('Email enviado com sucesso via Resend', { id: data.id, to });
    return data;
  } catch (error) {
    logger.error('Erro ao enviar email via Resend', { error: error.message, to });
    throw error;
  }
}

module.exports = {
  sendAccessConfirmation,
  isConfigured: !!resend
};