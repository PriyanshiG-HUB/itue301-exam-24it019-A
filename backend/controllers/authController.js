import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Customer from "../models/Customer.js";
import { config } from "../config/appConfig.js";

function publicCustomer(customer) {
  return {
    id: customer._id,
    name: customer.name,
    email: customer.email,
    phone: customer.phone,
    role: customer.role
  };
}

export async function register(req, res) {
  const { name, email, password, phone } = req.body || {};
  if (!name?.trim() || !email?.trim() || !password) {
    return res.status(400).json({ success: false, message: "Name, email and password are required" });
  }
  const customer = await Customer.create({
    name,
    email: email.toLowerCase().trim(),
    password: await bcrypt.hash(password, 10),
    phone,
    role: "customer"
  });
  res.status(201).json({ success: true, customer: publicCustomer(customer) });
}

export async function login(req, res) {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ success: false, message: "Email and password are required" });
  }
  const customer = await Customer.findOne({ email: email.toLowerCase().trim() }).select("+password");
  if (!customer || !(await bcrypt.compare(password, customer.password))) {
    return res.status(401).json({ success: false, message: "Invalid email or password" });
  }
  const token = jwt.sign(
    { id: customer._id.toString(), role: customer.role },
    config.jwtSecret,
    { expiresIn: "1h" }
  );
  res.json({ success: true, token, customer: publicCustomer(customer) });
}
