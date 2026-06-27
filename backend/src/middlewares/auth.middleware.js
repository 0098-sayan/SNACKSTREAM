const foodPartnerModel = require("../models/foodpartner.model");
const userModel = require("../models/user.model");
const jwt = require("jsonwebtoken");

async function authFoodPartnerMiddleware(req, res, next) {
  const token = req.cookies.token;

  if (!token) {
    return res.status(401).json({
      message: "Please login first",
    });
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const foodPartner = await foodPartnerModel.findById(decoded.id);

    req.foodPartner = foodPartner;
    next();
  } catch (error) {
    res.status(401).json({
      message: "Invalid token",
    });
  }
}
async function authUserMiddleware(req, res, next) {
  const token = req.cookies.token;

  if (!token) {
    return res.status(401).json({
      message: "Please login first",
    });
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await userModel.findById(decoded.id);

    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({
      message: "Invalid token",
    });
  }
}

async function authAnyMiddleware(req, res, next) {
  const token = req.cookies.token;
  if (!token) {
    return next();
  }
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Try user first
    const user = await userModel.findById(decoded.id);
    if (user) {
      req.user = user;
      return next();
    }
    
    // Try food partner
    const foodPartner = await foodPartnerModel.findById(decoded.id);
    if (foodPartner) {
      req.foodPartner = foodPartner;
      return next();
    }
    
    // If neither, just continue
    next();
  } catch (error) {
    // Invalid token, just continue
    next();
  }
}

module.exports = { authFoodPartnerMiddleware, authUserMiddleware, authAnyMiddleware };
