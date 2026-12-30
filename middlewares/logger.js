const PROJETO = 'Entrelinhas - Livraria e Papelaria';

module.exports = (req, res, next) => {
  const horario = new Date().toLocaleString('pt-BR');
  console.log(`[${PROJETO}] ${horario} ${req.method} ${req.originalUrl}`);
  next();
};
