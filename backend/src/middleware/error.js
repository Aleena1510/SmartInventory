export const notFound = (req, res) => {
  res.status(404).json({ message: 'Route not found' });
};

export const errorHandler = (err, req, res, _next) => {
  if (err.name === 'MulterError') {
    const msg =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'Image file must be 2 MB or smaller'
        : err.message;
    return res.status(400).json({ message: msg });
  }

  const status =
    err.status ||
    (['ValidationError', 'CastError'].includes(err.name)
      ? 400
      : err.code === 11000
        ? 409
        : 500);

  if (status >= 500) {
    console.error(err);
  }

  let message = err.message || 'Server error';
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'Field';
    message = `${field.charAt(0).toUpperCase() + field.slice(1)} already exists`;
  } else if (status === 500 && process.env.NODE_ENV === 'production') {
    message = 'Server error';
  }

  return res.status(status).json({ message });
};
