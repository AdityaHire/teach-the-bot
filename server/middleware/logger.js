function logger(req, res, next) {
  const start = Date.now();
  res.on("finish", () => {
    const ms = Date.now() - start;
    const path = req.originalUrl.split("?")[0];
    console.log(req.method, path, res.statusCode, `${ms}ms`);
  });
  next();
}

module.exports = logger;
