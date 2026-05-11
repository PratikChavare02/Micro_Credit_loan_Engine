const responseWrapper = require('../utils/responseWrapper');

const errorHandler = (err, req, res, next) => {
  console.error(err.stack);
  
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  
  res.status(statusCode).json(
    responseWrapper.error(message, statusCode, process.env.NODE_ENV === 'development' ? err.stack : null)
  );
};

module.exports = errorHandler;
