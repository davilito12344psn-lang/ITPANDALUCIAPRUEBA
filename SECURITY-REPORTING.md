# Security reporting policy

## Reporting a vulnerability

Do not publish exploitable vulnerabilities, credentials, personal data, or
customer documents in public issues, discussions, pull requests, or commits.

Use GitHub's private vulnerability reporting for this repository when it is
available. If private reporting is not enabled, contact the repository owner
through a private GitHub channel and include only the minimum information
needed to reproduce the issue.

## Response principles

- Treat exposed credentials as compromised: revoke or rotate them at the
  issuing provider before removing them from source history.
- Never ask users to send passwords, access tokens, private keys, database
  connection strings, or Supabase service-role/secret keys in an issue.
- Preserve relevant audit evidence while avoiding disclosure of message,
  case-file, identity, or tax-document contents.
- Do not test against real customer accounts or data without explicit,
  scoped authorization.
- Security fixes must be reviewed and pass the repository's automated checks
  before deployment.
