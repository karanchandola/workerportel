export function getMongoFriendlyError(error: unknown) {
  const message = error instanceof Error ? error.message : String(error);

  if (
    message.includes("whitelist") ||
    message.includes("ReplicaSetNoPrimary") ||
    message.includes("ERR_SSL_TLSV1_ALERT_INTERNAL_ERROR") ||
    message.includes("Could not connect to any servers")
  ) {
    return "MongoDB Atlas connection failed. Check Network Access (IP allowlist), DB user permissions, and local firewall/proxy TLS interception.";
  }

  return "Database connection failed";
}
