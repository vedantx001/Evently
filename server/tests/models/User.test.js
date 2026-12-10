import { describe, expect, it } from '@jest/globals';
import mongoose from 'mongoose';
import User from '../../models/User.js';

const createValidUserData = () => ({
  name: 'Alice Johnson',
  email: 'alice@example.com',
  password: '$2b$10$hashedPasswordExample1234567890',
  role: 'user',
});

describe('User Model Schema Validation', () => {
  it('validates a user with all required fields and generates an ObjectId', () => {
    const userData = createValidUserData();

    const user = new User(userData);
    const error = user.validateSync();

    expect(error).toBeUndefined();
    expect(user._id).toBeInstanceOf(mongoose.Types.ObjectId);
  });

  it('defaults role to "user" when omitted', () => {
    const userData = createValidUserData();
    delete userData.role;

    const user = new User(userData);
    const error = user.validateSync();

    expect(error).toBeUndefined();
    expect(user.role).toBe('user');
  });

  it('accepts "admin" as a valid role', () => {
    const user = new User({ ...createValidUserData(), role: 'admin' });

    const error = user.validateSync();

    expect(error).toBeUndefined();
    expect(user.role).toBe('admin');
  });

  it('trims whitespace from name', () => {
    const user = new User({ ...createValidUserData(), name: '  Alice Johnson  ' });

    const error = user.validateSync();

    expect(error).toBeUndefined();
    expect(user.name).toBe('Alice Johnson');
  });

  it('trims whitespace and lowercases email', () => {
    const user = new User({
      ...createValidUserData(),
      email: '  Alice.Johnson@Example.COM  ',
    });

    const error = user.validateSync();

    expect(error).toBeUndefined();
    expect(user.email).toBe('alice.johnson@example.com');
  });

  it('fails validation when name is missing', () => {
    const userData = createValidUserData();
    delete userData.name;
    const user = new User(userData);

    const error = user.validateSync();

    expect(error).toBeDefined();
    expect(error.errors.name).toBeDefined();
  });

  it('fails validation when name is empty or whitespace-only', () => {
    const emptyUser = new User({ ...createValidUserData(), name: '' });
    const whitespaceUser = new User({ ...createValidUserData(), name: '   ' });

    const emptyError = emptyUser.validateSync();
    const whitespaceError = whitespaceUser.validateSync();

    expect(emptyError?.errors.name).toBeDefined();
    expect(whitespaceError?.errors.name).toBeDefined();
  });

  it('fails validation when email is missing or empty', () => {
    const missingData = createValidUserData();
    delete missingData.email;
    const missingEmailUser = new User(missingData);
    const emptyEmailUser = new User({ ...createValidUserData(), email: '' });

    const missingError = missingEmailUser.validateSync();
    const emptyError = emptyEmailUser.validateSync();

    expect(missingError?.errors.email).toBeDefined();
    expect(emptyError?.errors.email).toBeDefined();
  });

  it.each([
    'plainaddress',
    'alice@',
    '@example.com',
    'alice@example',
    'alice example@test.com',
  ])('fails validation for invalid email format: %s', (invalidEmail) => {
    const user = new User({ ...createValidUserData(), email: invalidEmail });

    const error = user.validateSync();

    expect(error).toBeDefined();
    expect(error.errors.email).toBeDefined();
  });

  it('fails validation when password is missing or empty', () => {
    const missingData = createValidUserData();
    delete missingData.password;
    const missingPasswordUser = new User(missingData);
    const emptyPasswordUser = new User({ ...createValidUserData(), password: '' });

    const missingError = missingPasswordUser.validateSync();
    const emptyError = emptyPasswordUser.validateSync();

    expect(missingError?.errors.password).toBeDefined();
    expect(emptyError?.errors.password).toBeDefined();
  });

  it('fails validation when role is outside the allowed enum', () => {
    const user = new User({ ...createValidUserData(), role: 'moderator' });

    const error = user.validateSync();

    expect(error).toBeDefined();
    expect(error.errors.role).toBeDefined();
  });

  it('configures createdAt and updatedAt timestamp fields on the schema', () => {
    // Timestamps are populated during save, so schema paths verify configuration without a DB.
    const createdAtPath = User.schema.path('createdAt');
    const updatedAtPath = User.schema.path('updatedAt');

    expect(createdAtPath).toBeDefined();
    expect(updatedAtPath).toBeDefined();
  });
});
