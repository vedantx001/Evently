import bcrypt from 'bcrypt';
import User from '../models/User.js';
import { generateToken } from '../utils/generateToken.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SALT_ROUNDS = 10;
const MAX_NAME_LENGTH = 100;
const MAX_EMAIL_LENGTH = 254;
const MIN_PASSWORD_LENGTH = 8;
// Bcrypt silently ignores bytes after byte 72, so we reject longer passwords explicitly.
const MAX_BCRYPT_BYTES = 72;

/**
 * Shapes a User document into a safe response payload without sensitive fields.
 */
const formatSafeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
});

/**
 * Validates and normalizes an email string, returning an error message if invalid.
 */
const validateAndNormalizeEmail = (email) => {
  if (typeof email !== 'string' || !email.trim()) {
    return { error: 'Email is required' };
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (normalizedEmail.length > MAX_EMAIL_LENGTH) {
    return { error: `Email cannot exceed ${MAX_EMAIL_LENGTH} characters` };
  }

  if (!EMAIL_REGEX.test(normalizedEmail)) {
    return { error: 'Please provide a valid email address' };
  }

  return { normalizedEmail };
};

export const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body ?? {};

    if (typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({ message: 'Name is required' });
    }

    const trimmedName = name.trim();
    if (trimmedName.length > MAX_NAME_LENGTH) {
      return res.status(400).json({
        message: `Name cannot exceed ${MAX_NAME_LENGTH} characters`,
      });
    }

    const emailCheck = validateAndNormalizeEmail(email);
    if (emailCheck.error) {
      return res.status(400).json({ message: emailCheck.error });
    }

    if (typeof password !== 'string' || password.length === 0) {
      return res.status(400).json({ message: 'Password is required' });
    }

    if (password.length < MIN_PASSWORD_LENGTH) {
      return res.status(400).json({
        message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters long`,
      });
    }

    if (Buffer.byteLength(password, 'utf8') > MAX_BCRYPT_BYTES) {
      return res.status(400).json({
        message: `Password must not exceed ${MAX_BCRYPT_BYTES} bytes`,
      });
    }

    const { normalizedEmail } = emailCheck;

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({ message: 'Email is already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    // Explicitly pick allowed fields and force role to "user" to prevent privilege escalation.
    const user = await User.create({
      name: trimmedName,
      email: normalizedEmail,
      password: hashedPassword,
      role: 'user',
    });

    return res.status(201).json({
      message: 'User registered successfully',
      user: formatSafeUser(user),
    });
  } catch (error) {
    // Handle race conditions where two concurrent requests pass findOne before hitting the unique index.
    if (error?.code === 11000) {
      return res.status(409).json({ message: 'Email is already registered' });
    }

    if (error?.name === 'ValidationError') {
      return res.status(400).json({ message: 'Invalid user registration data' });
    }

    return res.status(500).json({ message: 'Server error during registration' });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body ?? {};

    const emailCheck = validateAndNormalizeEmail(email);
    if (emailCheck.error) {
      return res.status(400).json({ message: emailCheck.error });
    }

    if (typeof password !== 'string' || password.length === 0) {
      return res.status(400).json({ message: 'Password is required' });
    }

    // Explicitly select password in case the schema excludes it by default.
    const user = await User.findOne({ email: emailCheck.normalizedEmail }).select('+password');
    if (!user) {
      // Use the exact same generic error message as a wrong password to avoid user enumeration.
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = generateToken({
      userId: user._id.toString(),
      role: user.role,
    });

    return res.status(200).json({
      message: 'Login successful',
      token,
      user: formatSafeUser(user),
    });
  } catch {
    return res.status(500).json({ message: 'Server error during login' });
  }
};
