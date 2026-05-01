const jwt = require("jsonwebtoken");

function authMiddleware(request, response, next) {
  const authHeader = request.headers.authorization;

  if (!authHeader?.startsWith("Bearer ")) {
    return response.status(401).json({ message: "Authentication required." });
  }

  const token = authHeader.split(" ")[1];

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    request.user = payload;
    return next();
  } catch (error) {
    return response.status(401).json({ message: "Invalid or expired token." });
  }
}

module.exports = authMiddleware;

