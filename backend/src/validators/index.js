const { ApiError } = require("../utils/http");

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const str = (v) => (typeof v === "string" ? v.trim() : typeof v === "number" ? String(v) : "");

/**
 * Tiny schema validator: rules = { field: { required, min, max, email, label } }.
 * Returns the trimmed values; throws a 400 with per-field errors.
 */
function validate(body = {}, rules) {
  const errors = {};
  const out = {};
  for (const [field, rule] of Object.entries(rules)) {
    const label = rule.label || field;
    const raw = rule.raw ? body[field] ?? "" : str(body[field]);
    const value = typeof raw === "string" ? raw : String(raw ?? "");
    if (!value) {
      if (rule.required) errors[field] = `${label} is required`;
      // Optional text fields can be cleared by sending an empty string.
      const cleared = rule.allowEmpty && typeof body[field] === "string";
      out[field] = rule.required ? value : cleared ? "" : undefined;
      continue;
    }
    if (rule.min && value.length < rule.min) {
      errors[field] = `${label} must be at least ${rule.min} characters`;
    } else if (rule.max && value.length > rule.max) {
      errors[field] = `${label} must be at most ${rule.max} characters`;
    } else if (rule.email && !EMAIL_RE.test(value)) {
      errors[field] = "Enter a valid email address";
    } else if (rule.number) {
      const n = Number(value);
      if (!Number.isFinite(n) || n < 0) errors[field] = `${label} must be a positive number`;
      else out[field] = n;
      continue;
    }
    out[field] = rule.email ? value.toLowerCase() : value;
  }
  if (Object.keys(errors).length) {
    throw new ApiError(400, Object.values(errors)[0], errors);
  }
  return out;
}

const rules = {
  userRegister: {
    fullName: { required: true, min: 2, max: 60, label: "Full name" },
    email: { required: true, email: true, max: 120, label: "Email" },
    password: { required: true, min: 6, max: 128, raw: true, label: "Password" },
  },
  login: {
    email: { required: true, email: true, label: "Email" },
    password: { required: true, raw: true, label: "Password" },
  },
  partnerRegister: {
    name: { required: true, min: 2, max: 80, label: "Business name" },
    contactName: { required: true, min: 2, max: 60, label: "Contact name" },
    phone: { required: true, min: 7, max: 20, label: "Phone" },
    address: { required: true, min: 5, max: 200, label: "Address" },
    email: { required: true, email: true, max: 120, label: "Email" },
    password: { required: true, min: 6, max: 128, raw: true, label: "Password" },
  },
  partnerUpdate: {
    name: { min: 2, max: 80, label: "Business name" },
    contactName: { min: 2, max: 60, label: "Contact name" },
    phone: { min: 7, max: 20, label: "Phone" },
    address: { min: 5, max: 200, label: "Address" },
    bio: { max: 300, label: "Bio", allowEmpty: true },
  },
  foodCreate: {
    name: { required: true, min: 2, max: 80, label: "Name" },
    description: { max: 500, label: "Description", allowEmpty: true },
    price: { number: true, label: "Price" },
    category: { max: 30, label: "Category", allowEmpty: true },
  },
  foodUpdate: {
    name: { min: 2, max: 80, label: "Name" },
    description: { max: 500, label: "Description", allowEmpty: true },
    price: { number: true, label: "Price" },
    category: { max: 30, label: "Category", allowEmpty: true },
  },
  comment: {
    text: { required: true, max: 300, label: "Comment" },
  },
};

module.exports = { validate, rules };
