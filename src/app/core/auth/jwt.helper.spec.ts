import { getJwtUserClaims, parseJwtPayload } from './jwt.helper';

function createToken(payload: Record<string, unknown>): string {
  const encodedPayload = btoa(JSON.stringify(payload))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');

  return `header.${encodedPayload}.signature`;
}

describe('jwt helper', () => {
  it('parses the payload from a valid token', () => {
    const token = createToken({ sub: '42', email: 'user@example.com' });

    expect(parseJwtPayload(token)).toEqual({
      sub: '42',
      email: 'user@example.com'
    });
  });

  it('returns null for an invalid token', () => {
    expect(parseJwtPayload('invalid-token')).toBeNull();
  });

  it('reads user claims with backend-aligned claim names', () => {
    const token = createToken({
      nameid: '12',
      email: 'admin@example.com',
      role: 'Admin'
    });

    expect(getJwtUserClaims(token)).toEqual({
      userId: '12',
      email: 'admin@example.com',
      role: 'Admin'
    });
  });
});
