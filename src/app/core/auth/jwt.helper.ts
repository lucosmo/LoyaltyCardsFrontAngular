export interface JwtUserClaims {
  userId: string | null;
  email: string | null;
  role: string | null;
}

function decodeBase64Url(value: string): string {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized.padEnd(
    normalized.length + ((4 - (normalized.length % 4)) % 4),
    '='
  );

  return atob(padded);
}

export function parseJwtPayload(token: string): Record<string, unknown> | null {
  const parts = token.split('.');

  if (parts.length !== 3) {
    return null;
  }

  try {
    return JSON.parse(decodeBase64Url(parts[1])) as Record<string, unknown>;
  } catch {
    return null;
  }
}

function readStringClaim(
  payload: Record<string, unknown> | null,
  claimNames: string[]
): string | null {
  if (!payload) {
    return null;
  }

  for (const claimName of claimNames) {
    const claimValue = payload[claimName];

    if (typeof claimValue === 'string' && claimValue.length > 0) {
      return claimValue;
    }
  }

  return null;
}

export function getJwtUserClaims(token: string): JwtUserClaims {
  const payload = parseJwtPayload(token);

  return {
    userId: readStringClaim(payload, [
      'nameid',
      'sub',
      'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'
    ]),
    email: readStringClaim(payload, ['email']),
    role: readStringClaim(payload, [
      'role',
      'http://schemas.microsoft.com/ws/2008/06/identity/claims/role'
    ])
  };
}
