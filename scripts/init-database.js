/**
 * Script para inicializar as tabelas no Supabase
 * 
 * Este script cria as tabelas necessárias para o funcionamento do backend
 * Pode ser executado com: node scripts/init-database.js
 */

require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');
const { TABLES } = require('../src/models/database.models');

// Verificar variáveis de ambiente
if (!process.env.SUPABASE_URL || !process.env.SUPABASE_KEY) {
  console.error('Erro: Variáveis de ambiente SUPABASE_URL e SUPABASE_KEY são obrigatórias');
  process.exit(1);
}

// Inicializar cliente do Supabase
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_KEY
);

/**
 * Cria as tabelas necessárias no Supabase
 */
async function initDatabase() {
  try {
    console.log('Iniciando criação das tabelas no Supabase...');

    // Criar tabela de pagamentos
    console.log(`Criando tabela ${TABLES.PAYMENTS}...`);
    const { error: paymentsError } = await supabase.rpc('create_table_if_not_exists', {
      table_name: TABLES.PAYMENTS,
      table_definition: `
        payment_id TEXT PRIMARY KEY,
        email TEXT NOT NULL,
        amount DECIMAL(10,2) NOT NULL,
        status TEXT NOT NULL,
        payment_date TIMESTAMP WITH TIME ZONE NOT NULL,
        metadata JSONB,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      `
    });

    if (paymentsError) {
      throw new Error(`Erro ao criar tabela ${TABLES.PAYMENTS}: ${paymentsError.message}`);
    }

    // Criar tabela de acessos de usuários
    console.log(`Criando tabela ${TABLES.USER_ACCESS}...`);
    const { error: accessError } = await supabase.rpc('create_table_if_not_exists', {
      table_name: TABLES.USER_ACCESS,
      table_definition: `
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_email TEXT NOT NULL,
        access_level TEXT NOT NULL,
        granted_at TIMESTAMP WITH TIME ZONE NOT NULL,
        expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      `
    });

    if (accessError) {
      throw new Error(`Erro ao criar tabela ${TABLES.USER_ACCESS}: ${accessError.message}`);
    }
    
    // Criar tabela de usuários
    console.log(`Criando tabela ${TABLES.USERS}...`);
    const { error: usersError } = await supabase.rpc('create_table_if_not_exists', {
      table_name: TABLES.USERS,
      table_definition: `
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        email TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        password TEXT NOT NULL,
        phone TEXT,
        document TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        last_login TIMESTAMP WITH TIME ZONE,
        metadata JSONB,
        is_active BOOLEAN DEFAULT TRUE
      `
    });

    if (usersError) {
      throw new Error(`Erro ao criar tabela ${TABLES.USERS}: ${usersError.message}`);
    }

    // Criar índices para melhorar performance
    console.log('Criando índices...');
    
    // Índice para email na tabela de pagamentos
    await supabase.rpc('create_index_if_not_exists', {
      index_name: `idx_${TABLES.PAYMENTS}_email`,
      table_name: TABLES.PAYMENTS,
      column_name: 'email'
    });

    // Índice para email na tabela de acessos
    await supabase.rpc('create_index_if_not_exists', {
      index_name: `idx_${TABLES.USER_ACCESS}_user_email`,
      table_name: TABLES.USER_ACCESS,
      column_name: 'user_email'
    });
    
    // Índice para email na tabela de usuários
    await supabase.rpc('create_index_if_not_exists', {
      index_name: `idx_${TABLES.USERS}_email`,
      table_name: TABLES.USERS,
      column_name: 'email'
    });
    
    // Índice para documento na tabela de usuários
    await supabase.rpc('create_index_if_not_exists', {
      index_name: `idx_${TABLES.USERS}_document`,
      table_name: TABLES.USERS,
      column_name: 'document'
    });

    console.log('Inicialização do banco de dados concluída com sucesso!');
  } catch (error) {
    console.error('Erro ao inicializar banco de dados:', error.message);
    process.exit(1);
  }
}

// Executar a inicialização
initDatabase();