const jwt = require("jsonwebtoken");
const env = require("../config/env");
const userModel = require("../models/user.model");
const foodPartnerModel = require("../models/foodpartner.model");

const ROLES = { USER: "user", PARTNER: "foodPartner" };

function signToken(id, role) {
  return jwt.sign({ id: String(id), role }, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN });
}

const cookieOptions = () => ({
  httpOnly: true,
  secure: env.isProd || env.COOKIE_SAMESITE === "none",
  sameSite: env.COOKIE_SAMESITE,
  path: "/",
});

function setAuthCookie(res, id, role) {
  res.cookie("token", signToken(id, role), { ...cookieOptions(), maxAge: env.COOKIE_MAX_AGE_MS });
}

function clearAuthCookie(res) {
  res.clearCookie("token", cookieOptions());
}

/**
 * Resolves the account behind the token. Tokens carry a role; legacy tokens
 * without one fall back to looking the id up in both collections.
 */
async function resolveAccount(token) {
  let decoded;
  try {
    decoded = jwt.verify(token, env.JWT_SECRET);
  } catch {
    return null;
  }
  const { id, role } = decoded;
  if (role !== ROLES.PARTNER) {
    const user = await userModel.findById(id);
    if (user) return { role: ROLES.USER, account: user };
    if (role === ROLES.USER) return null;
  }
  const partner = await foodPartnerModel.findById(id);
  return partner ? { role: ROLES.PARTNER, account: partner } : null;
}

function attach(req, resolved) {
  req.role = resolved.role;
  if (resolved.role === ROLES.USER) req.user = resolved.account;
  else req.foodPartner = resolved.account;
}

/** Populates req.user / req.foodPartner when a valid token is present; never rejects. */
async function authAnyMiddleware(req, res, next) {
  try {
    const token = req.cookies?.token;
    if (token) {
      const resolved = await resolveAccount(token);
      if (resolved) attach(req, resolved);
    }
    next();
  } catch (err) {
    next(err);
  }
}

const requireRole = (role) => async (req, res, next) => {
  try {
    const token = req.cookies?.token;
    if (!token) return res.status(401).json({ message: "Please login first" });
    const resolved = await resolveAccount(token);
    if (!resolved) {
      clearAuthCookie(res);
      return res.status(401).json({ message: "Session expired, please login again" });
    }
    if (resolved.role !== role) {
      const who = role === ROLES.USER ? "user" : "food partner";
      return res.status(403).json({ message: `This action requires a ${who} account` });
    }
    attach(req, resolved);
    next();
  } catch (err) {
    next(err);
  }
};

module.exports = {
  ROLES,
  setAuthCookie,
  clearAuthCookie,
  authAnyMiddleware,
  authUserMiddleware: requireRole(ROLES.USER),
  authFoodPartnerMiddleware: requireRole(ROLES.PARTNER),
};
