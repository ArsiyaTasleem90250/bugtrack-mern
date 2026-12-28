function errorHandler(err, req, res, next) {
  console.error('Backend error:', {
    name: err.name,
    code: err.code,
    message: err.message,
  });

  if (res.headersSent) {
    return next(err);
  }

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      message: 'Invalid JSON request body.',
    });
  }

  if (err.name === 'ValidationError') {
    return res.status(400).json({
      message: 'Validation failed.',
    });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({
      message: 'Invalid value provided.',
    });
  }

  return res.status(500).json({
    message: 'Internal server error.',
  });
}

module.exports = errorHandler;