import User from "../models/User.js";
import { httpError } from "../utils/httpError.js";
import { generateToken } from "../utils/generateToken.js";

const sendAuth = (res, user, status = 200) => {
  res.status(status).json({
    token: generateToken(user._id),
    user: { id: user._id, name: user.name, email: user.email },
  });
};

export const register = async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password)
    throw httpError(400, "name, email and password are required");

  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists) throw httpError(400, "Email already registered");

  const user = await User.create({ name, email, password });
  sendAuth(res, user, 201);
};

export const login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw httpError(400, "email and password are required");

  const user = await User.findOne({ email: email.toLowerCase() }).select("+password");
  if (!user || !(await user.matchPassword(password)))
    throw httpError(401, "Invalid email or password");

  sendAuth(res, user);
};

export const me = async (req, res) => {
  res.json({ id: req.user._id, name: req.user.name, email: req.user.email });
};