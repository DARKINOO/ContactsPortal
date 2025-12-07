const { error } = require('winston');
const { prisma } = require('../config/database');
const jwt = require("jsonwebtoken");

exports.protect = async (req, res, next) => {
  try {
    let token = null;

    if (req.headers && req.headers.authorization) {
      if (req.headers.authorization.startsWith("Bearer")) {
        token = req.headers.authorization.split(" ")[1];
      }
    }

    if (!token) {
      return res.status(401).json({ message: "Not authorized, no token" });
    }

    
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
        isActive: true,
      },
    });

    if (!user) {
      return res.status(401).json({ message: "User no longer exists" });
    }

    if (!user.isActive) {
      return res.status(401).json({ message: "User account is suspended" });
    }

    req.user = user;
    next();

  } catch (err) {
    console.error(err);
    return res.status(401).json({ message: "Not authorized" });
  }
};

exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res
        .status(403)
        .json({ message: `User role '${req.user.role}' not authorized to access this route`});
    }
    next();
  };
};