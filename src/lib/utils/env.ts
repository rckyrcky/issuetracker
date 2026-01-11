// env
const pgCertificate = Buffer.from(
  process.env.PGCERTIFICATE ?? "",
  "base64"
).toString();

export const EnvObject = {
  appStatus: process.env.APP_STATUS!,
  appUrl: process.env.NEXT_PUBLIC_BASE_URL!,
  secretKey: process.env.JWT_SECRET_KEY!,
  expire: process.env.JWT_ACCESS_TOKEN_EXPIRES_IN!,
  issuer: process.env.JWT_ISSUER!,
  algorithm: process.env.JWT_ALGORITHM!,
  pgCertificate,
};
