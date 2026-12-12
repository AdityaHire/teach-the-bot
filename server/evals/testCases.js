module.exports = [
  {
    quality: "strong",
    text: "Middleware runs before the route handler and can inspect the request.",
  },
  {
    quality: "strong",
    text: "In Express, middleware receives req, res, and next.",
  },
  {
    quality: "strong",
    text: "Middleware can end the response or call next() to continue.",
  },
  {
    quality: "strong",
    text: "Authentication middleware checks the request before a protected route runs.",
  },
  {
    quality: "weak",
    text: "Middleware is a thing in Express.",
  },
  {
    quality: "weak",
    text: "It does stuff before the route.",
  },
  {
    quality: "weak",
    text: "Middleware gets called.",
  },
  {
    quality: "wrong",
    text: "Middleware is the database layer.",
  },
  {
    quality: "wrong",
    text: "Middleware is the HTML page returned to the user.",
  },
  {
    quality: "wrong",
    text: "Middleware only runs after the route handler sends a response.",
  },
];
