const bcrypt = require("bcryptjs");
const userModel = require("../models/user.model");
const foodPartnerModel = require("../models/foodpartner.model");
const { ApiError, asyncHandler } = require("../utils/http");
const { validate, rules } = require("../validators");
const { ROLES, setAuthCookie, clearAuthCookie } = require("../middlewares/auth.middleware");

const SALT_ROUNDS = 10;
const INVALID_CREDENTIALS = "Invalid email or password";

const registerUser = asyncHandler(async (req, res) => {
  const { fullName, email, password } = validate(req.body, rules.userRegister);

  if (await userModel.exists({ email })) {
    throw new ApiError(409, "An account with this email already exists");
  }

  const user = await userModel.create({
    fullName,
    email,
    password: await bcrypt.hash(password, SALT_ROUNDS),
  });

  setAuthCookie(res, user._id, ROLES.USER);
  res.status(201).json({ message: "Account created", type: ROLES.USER, user: user.toPublic() });
});

const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = validate(req.body, rules.login);
  const user = await userModel.findOne({ email }).select("+password");
  if (!user || !user.password || !(await bcrypt.compare(password, user.password))) {
    throw new ApiError(401, INVALID_CREDENTIALS);
  }
  setAuthCookie(res, user._id, ROLES.USER);
  res.status(200).json({ message: "Logged in", type: ROLES.USER, user: user.toPublic() });
});

const registerFoodPartner = asyncHandler(async (req, res) => {
  const data = validate(req.body, rules.partnerRegister);

  if (await foodPartnerModel.exists({ email: data.email })) {
    throw new ApiError(409, "An account with this email already exists");
  }

  const foodPartner = await foodPartnerModel.create({
    ...data,
    password: await bcrypt.hash(data.password, SALT_ROUNDS),
  });

  setAuthCookie(res, foodPartner._id, ROLES.PARTNER);
  const pub = foodPartner.toPublic({ includePrivate: true });
  res.status(201).json({
    message: "Food partner account created",
    type: ROLES.PARTNER,
    foodPartner: pub,
    user: pub,
  });
});

const loginFoodPartner = asyncHandler(async (req, res) => {
  const { email, password } = validate(req.body, rules.login);
  const foodPartner = await foodPartnerModel.findOne({ email }).select("+password");
  if (
    !foodPartner ||
    !foodPartner.password ||
    !(await bcrypt.compare(password, foodPartner.password))
  ) {
    throw new ApiError(401, INVALID_CREDENTIALS);
  }
  setAuthCookie(res, foodPartner._id, ROLES.PARTNER);
  const pub = foodPartner.toPublic({ includePrivate: true });
  res.status(200).json({ message: "Logged in", type: ROLES.PARTNER, foodPartner: pub, user: pub });
});

function logout(req, res) {
  clearAuthCookie(res);
  res.status(200).json({ message: "Logged out" });
}

function getMe(req, res) {
  if (req.user) return res.json({ type: ROLES.USER, user: req.user.toPublic() });
  if (req.foodPartner) {
    return res.json({
      type: ROLES.PARTNER,
      user: req.foodPartner.toPublic({ includePrivate: true }),
    });
  }
  // Guests get a 200 with no user so the client doesn't log an error on every page load.
  res.json({ type: null, user: null });
}

module.exports = {
  registerUser,
  loginUser,
  registerFoodPartner,
  loginFoodPartner,
  logout,
  getMe,
};
