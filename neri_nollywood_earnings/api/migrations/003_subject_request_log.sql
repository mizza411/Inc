-- Subject request log. Records an access, correction, deletion or portability
-- request received from a data subject, so the platform can prove it answered.
-- Written by an operator until the performer portal exists (Phase 7c finding
-- D-10). No raw personal data beyond a reference the operator chooses.
CREATE TABLE subject_request_log (
  id           CHAR(26) PRIMARY KEY,
  org_id       CHAR(26) NULL,
  request_type ENUM('access','correction','deletion','portability') NOT NULL,
  subject_kind ENUM('performer','user','other') NOT NULL DEFAULT 'other',
  subject_ref  VARCHAR(160) NULL,
  requested_by CHAR(26) NULL,
  status       ENUM('received','responded','refused') NOT NULL DEFAULT 'received',
  responded_at DATETIME(6) NULL,
  note         VARCHAR(300) NULL,
  created_at   DATETIME(6) NOT NULL,
  KEY k_srl_org (org_id, created_at),
  KEY k_srl_status (status, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
