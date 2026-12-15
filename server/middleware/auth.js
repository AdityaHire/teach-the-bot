const jwt = require("jsonwebtoken");

function auth(req, res, next) {
  const token = req.cookies?.token;
  if (!token) {
    return res.status(401).json({ error: "not logged in" });
  }

  if (!process.env.JWT_SECRET) {
    const error = new Error("JWT_SECRET is missing");
    error.status = 500;
    return next(error);
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ error: "invalid or expired token" });
  }

  if (
    !payload ||
    typeof payload !== "object" ||
    typeof payload.id !== "string" ||
    !payload.id
  ) {
    return res.status(401).json({ error: "invalid or expired token" });
  }

  req.user = { id: payload.id };
  next();
}

module.exports = auth;
