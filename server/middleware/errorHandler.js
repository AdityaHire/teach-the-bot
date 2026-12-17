function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  console.error(err);
  const code = err.status || err.statusCode;
  const status =
    Number.isInteger(code) && code >= 400 && code <= 599 ? code : 500;
  const error =
    status < 500 && typeof err.message === "string"
      ? err.message
      : "Something went wrong";
  res.status(status).json({ error });
}

module.exports = errorHandler;
