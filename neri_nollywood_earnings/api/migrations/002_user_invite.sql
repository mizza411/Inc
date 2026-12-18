-- NERI Phase 7b finding F-07.
-- Invite allowlist for POST /v1/session/bootstrap. A verified identity whose
-- email matches a pending invite may create one active app_user row. A
-- consumed invite stays for audit and cannot be reused.
CREATE TABLE user_invite (
  id           CHAR(26) PRIMARY KEY,
  email        VARCHAR(320) NOT NULL,
  note         VARCHAR(200) NULL,
  created_at   DATETIME(6) NOT NULL,
  consumed_at  DATETIME(6) NULL,
  consumed_by  CHAR(26) NULL,
  KEY k_invite_email (email, consumed_at),
  KEY k_invite_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
