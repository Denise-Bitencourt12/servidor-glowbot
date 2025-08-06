/**
 * Script para testar o envio de email usando o Resend
 * 
 * Este script envia um email de teste usando o serviço Resend
 * Pode ser executado com: node scripts/test-resend.js
 */

require('dotenv').config();
const { Resend } = require('resend');

// Verificar variáveis de ambiente
if (!process.env.RESEND_API_KEY) {
  console.error('Erro: Variável de ambiente RESEND_API_KEY não configurada');
  process.exit(1);
}

if (!process.env.RESEND_FROM) {
  console.error('Erro: Variável de ambiente RESEND_FROM não configurada');
  process.exit(1);
}

// Inicializar cliente do Resend
const resend = new Resend(process.env.RESEND_API_KEY);

/**
 * Envia um email de teste
 */
async function testResendEmail() {
  try {
    console.log('Enviando email de teste usando Resend...');
    console.log(`Usando remetente: GlowBot <${process.env.RESEND_FROM}>`);
    
    const { data, error } = await resend.emails.send({
      from: `GlowBot <${process.env.RESEND_FROM}>`,
      to: [process.env.RESEND_FROM], // Enviar para o mesmo endereço
      subject: 'Teste de Configuração do Resend',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 5px;">
          <div style="text-align: center; margin-bottom: 20px;">
            <h1 style="color: #4a6ee0;">GlowBot</h1>
          </div>
          
          <div style="margin-bottom: 30px;">
            <h2 style="color: #333;">Teste de Configuração</h2>
            <p style="color: #555; line-height: 1.5;">
              Este é um email de teste para verificar se a configuração do Resend está funcionando corretamente.
            </p>
            <p style="color: #555; line-height: 1.5;">
              Data e hora do teste: ${new Date().toLocaleString('pt-BR')}
            </p>
          </div>
          
          <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e0e0e0;">
            <p style="color: #888; font-size: 12px;">
              &copy; ${new Date().getFullYear()} GlowBot. Todos os direitos reservados.<br>
              Este é um email automático de teste.
            </p>
          </div>
        </div>
      `
    });

    if (error) {
      console.error('Erro ao enviar email:', error);
      process.exit(1);
    }

    console.log('Email enviado com sucesso!');
    console.log('ID do email:', data.id);
  } catch (error) {
    console.error('Erro ao enviar email:', error.message);
    process.exit(1);
  }
}

// Executar o teste
testResendEmail();