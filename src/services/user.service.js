const bcrypt = require('bcrypt');
const crypto = require('crypto');
const supabase = require('../config/supabase');
const { TABLES } = require('../models/database.models');
const logger = require('../utils/logger');

/**
 * Gera uma senha aleatória segura
 * @param {number} length - Comprimento da senha (padrão: 10)
 * @returns {string} Senha gerada
 */
function generateRandomPassword(length = 10) {
  const charset = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
  let password = '';
  
  // Garantir pelo menos um caractere de cada tipo
  password += charset.substring(0, 26).charAt(Math.floor(Math.random() * 26)); // Maiúscula
  password += charset.substring(26, 52).charAt(Math.floor(Math.random() * 26)); // Minúscula
  password += charset.substring(52, 62).charAt(Math.floor(Math.random() * 10)); // Número
  password += charset.substring(62).charAt(Math.floor(Math.random() * (charset.length - 62))); // Especial
  
  // Completar o restante da senha
  for (let i = 4; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * charset.length);
    password += charset[randomIndex];
  }
  
  // Embaralhar a senha
  return password.split('').sort(() => 0.5 - Math.random()).join('');
}

/**
 * Cria um hash da senha
 * @param {string} password - Senha em texto plano
 * @returns {Promise<string>} Hash da senha
 */
async function hashPassword(password) {
  const saltRounds = 10;
  return bcrypt.hash(password, saltRounds);
}

/**
 * Verifica se um usuário já existe no banco de dados
 * @param {string} email - Email do usuário
 * @returns {Promise<boolean>} True se o usuário existe, false caso contrário
 */
async function userExists(email) {
  try {
    const { data, error } = await supabase
      .from(TABLES.USERS)
      .select('id')
      .eq('email', email)
      .single();
    
    if (error && error.code !== 'PGRST116') {
      logger.error('Erro ao verificar existência do usuário', { error, email });
      throw error;
    }
    
    return !!data;
  } catch (error) {
    logger.error('Erro ao verificar existência do usuário', { error: error.message, email });
    throw error;
  }
}

/**
 * Cria um novo usuário no banco de dados
 * @param {Object} userData - Dados do usuário
 * @param {string} userData.email - Email do usuário
 * @param {string} userData.name - Nome do usuário
 * @param {string} userData.phone - Telefone do usuário (opcional)
 * @param {string} userData.document - Documento do usuário (opcional)
 * @param {Object} userData.metadata - Metadados adicionais (opcional)
 * @returns {Promise<Object>} Usuário criado e senha gerada
 */
async function createUser(userData) {
  try {
    // Verificar se o usuário já existe
    const exists = await userExists(userData.email);
    
    if (exists) {
      // Se o usuário já existe, apenas retornar os dados sem a senha
      const { data: existingUser } = await supabase
        .from(TABLES.USERS)
        .select('id, email, name, phone, document, created_at')
        .eq('email', userData.email)
        .single();
      
      return { user: existingUser, isNew: false };
    }
    
    // Gerar senha aleatória
    const plainPassword = generateRandomPassword();
    
    // Hash da senha
    const hashedPassword = await hashPassword(plainPassword);
    
    // Criar usuário
    const { data: newUser, error } = await supabase
      .from(TABLES.USERS)
      .insert([
        {
          email: userData.email,
          name: userData.name,
          password: hashedPassword,
          phone: userData.phone || null,
          document: userData.document || null,
          metadata: userData.metadata || {},
          is_active: true
        }
      ])
      .select('id, email, name, phone, document, created_at')
      .single();
    
    if (error) {
      logger.error('Erro ao criar usuário', { error, email: userData.email });
      throw error;
    }
    
    logger.info('Usuário criado com sucesso', { userId: newUser.id, email: newUser.email });
    
    return { 
      user: newUser, 
      password: plainPassword,
      isNew: true
    };
  } catch (error) {
    logger.error('Erro ao criar usuário', { error: error.message, email: userData.email });
    throw error;
  }
}

module.exports = {
  generateRandomPassword,
  hashPassword,
  userExists,
  createUser
};