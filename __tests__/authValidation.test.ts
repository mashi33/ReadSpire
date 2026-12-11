import { loginSchema, registerSchema } from '../src/features/auth/authValidation';

describe('authValidation', () => {
  it('accepts valid login credentials', () => {
    const result = loginSchema.safeParse({ username: 'emilys', password: 'emilyspass' });
    expect(result.success).toBe(true);
  });

  it('rejects empty login fields', () => {
    const result = loginSchema.safeParse({ username: '', password: '' });
    expect(result.success).toBe(false);
  });

  it('rejects short passwords on register', () => {
    const result = registerSchema.safeParse({
      name: 'Emily',
      email: 'emily@example.com',
      password: '123',
    });
    expect(result.success).toBe(false);
  });

  it('accepts valid registration data', () => {
    const result = registerSchema.safeParse({
      name: 'Emily Johnson',
      email: 'emily@example.com',
      password: 'securepass123',
    });
    expect(result.success).toBe(true);
  });
});
