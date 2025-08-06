require('dotenv').config();
const express = require('express');
const cors = require('cors');
const routes = require('./routes');
const logger = require('./utils/logger');

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(express.json());

// Rotas
app.use('/api', routes);

// Rota de teste para verificar se o servidor está funcionando
app.get('/', (req, res) => {
  res.json({ message: 'Backend GlowBot funcionando!' });
});

// Middleware para logging de requisições
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.originalUrl}`, { 
    ip: req.ip, 
    userAgent: req.get('User-Agent') 
  });
  next();
});

// Tratamento de erros
app.use((err, req, res, next) => {
  logger.error('Erro interno do servidor', { 
    error: err.message, 
    stack: err.stack,
    path: req.originalUrl,
    method: req.method
  });
  
  res.status(500).json({
    status: 'error',
    message: 'Ocorreu um erro interno no servidor',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// Iniciar o servidor
app.listen(PORT, () => {
  logger.info(`Servidor rodando na porta ${PORT}`, { 
    nodeEnv: process.env.NODE_ENV || 'development',
    startTime: new Date().toISOString()
  });
});