-- NERI MVP - slices 1 to 3.
-- Subset of the Phase 4 design: only the tables these three slices touch.
-- Money is BIGINT minor units plus a CHAR(3) currency. No floating point.
-- Identifiers are CHAR(26) ULIDs. Timestamps are DATETIME(6) in UTC.
CREATE TABLE app_user (
  id            CHAR(26) PRIMARY KEY,
  firebase_uid  VARCHAR(128) NOT NULL UNIQUE,
  email         VARCHAR(320) NULL,
  phone_hash    CHAR(64) NULL,
  phone_last4   CHAR(4) NULL,
  display_name  VARCHAR(160) NOT NULL,
  status        ENUM('active','suspended','deleted') NOT NULL DEFAULT 'active',
  created_at    DATETIME(6) NOT NULL,
  last_seen_at  DATETIME(6) NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE organisation (
  id          CHAR(26) PRIMARY KEY,
  name        VARCHAR(200) NOT NULL,
  org_type    ENUM('production','agency','distributor') NOT NULL,
  status      ENUM('active','suspended','closed') NOT NULL DEFAULT 'active',
  created_at  DATETIME(6) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE org_member (
  org_id      CHAR(26) NOT NULL,
  user_id     CHAR(26) NOT NULL,
  role        ENUM('owner','admin','member') NOT NULL,
  status      ENUM('invited','active','removed') NOT NULL DEFAULT 'invited',
  invited_by  CHAR(26) NULL,
  joined_at   DATETIME(6) NULL,
  PRIMARY KEY (org_id, user_id),
  KEY k_om_user (user_id, status),
  CONSTRAINT fk_om_org  FOREIGN KEY (org_id)  REFERENCES organisation(id),
  CONSTRAINT fk_om_user FOREIGN KEY (user_id) REFERENCES app_user(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE performer (
  id            CHAR(26) PRIMARY KEY,
  org_id        CHAR(26) NOT NULL,
  display_name  VARCHAR(160) NOT NULL,
  phone_hash    CHAR(64) NULL,
  phone_last4   CHAR(4) NULL,
  role_note     VARCHAR(80) NULL,
  status        ENUM('active','archived') NOT NULL DEFAULT 'active',
  created_at    DATETIME(6) NOT NULL,
  KEY k_perf_org (org_id, display_name),
  CONSTRAINT fk_perf_org FOREIGN KEY (org_id) REFERENCES organisation(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE project (
  id          CHAR(26) PRIMARY KEY,
  org_id      CHAR(26) NOT NULL,
  title       VARCHAR(200) NOT NULL,
  format      ENUM('feature','series','short','other') NOT NULL DEFAULT 'feature',
  start_date  DATE NULL,
  status      ENUM('active','released','archived') NOT NULL DEFAULT 'active',
  created_at  DATETIME(6) NOT NULL,
  KEY k_proj_org (org_id, status, created_at),
  CONSTRAINT fk_proj_org FOREIGN KEY (org_id) REFERENCES organisation(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Cast link. Phase 4 defined performer and project but no join table, and the
-- cast is per film, so this table is the gap filled. Noted in the task file.
CREATE TABLE project_performer (
  project_id    CHAR(26) NOT NULL,
  performer_id  CHAR(26) NOT NULL,
  org_id        CHAR(26) NOT NULL,
  role_name     VARCHAR(120) NULL,
  added_by      CHAR(26) NOT NULL,
  added_at      DATETIME(6) NOT NULL,
  PRIMARY KEY (project_id, performer_id),
  KEY k_pp_perf (performer_id),
  CONSTRAINT fk_pp_proj FOREIGN KEY (project_id)   REFERENCES project(id),
  CONSTRAINT fk_pp_perf FOREIGN KEY (performer_id) REFERENCES performer(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE document (
  id                  CHAR(26) PRIMARY KEY,
  org_id              CHAR(26) NOT NULL,
  project_id          CHAR(26) NULL,
  doc_type            ENUM('contract','licence','mandate','evidence','other') NOT NULL,
  current_version_id  CHAR(26) NULL,
  status              ENUM('uploaded','unreadable','processing','processed','failed') NOT NULL,
  page_count          INT NULL,
  unreadable_reason   VARCHAR(200) NULL,
  created_by          CHAR(26) NOT NULL,
  created_at          DATETIME(6) NOT NULL,
  deleted_at          DATETIME(6) NULL,
  KEY k_doc_org_type (org_id, doc_type, created_at),
  KEY k_doc_project (project_id),
  CONSTRAINT fk_doc_org     FOREIGN KEY (org_id)     REFERENCES organisation(id),
  CONSTRAINT fk_doc_project FOREIGN KEY (project_id) REFERENCES project(id),
  CONSTRAINT fk_doc_creator FOREIGN KEY (created_by) REFERENCES app_user(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE document_version (
  id           CHAR(26) PRIMARY KEY,
  document_id  CHAR(26) NOT NULL,
  version_no   INT NOT NULL,
  storage_key  VARCHAR(300) NOT NULL,
  mime         VARCHAR(120) NOT NULL,
  byte_size    BIGINT NOT NULL,
  sha256       CHAR(64) NOT NULL,
  page_count   INT NULL,
  created_by   CHAR(26) NOT NULL,
  created_at   DATETIME(6) NOT NULL,
  UNIQUE KEY u_dv_doc_ver (document_id, version_no),
  UNIQUE KEY u_dv_doc_sha (document_id, sha256),
  CONSTRAINT fk_dv_doc FOREIGN KEY (document_id) REFERENCES document(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Circular reference handled with an explicit ALTER after both tables exist.
ALTER TABLE document
  ADD CONSTRAINT fk_doc_current_version
  FOREIGN KEY (current_version_id) REFERENCES document_version(id);

CREATE TABLE document_access_log (
  id           BIGINT AUTO_INCREMENT PRIMARY KEY,
  org_id       CHAR(26) NOT NULL,
  document_id  CHAR(26) NOT NULL,
  version_id   CHAR(26) NULL,
  actor_type   ENUM('user','performer','system') NOT NULL,
  actor_id     CHAR(26) NULL,
  action       ENUM('view','download','export','delete','grant') NOT NULL,
  ip_hash      CHAR(64) NULL,
  ua_hash      CHAR(64) NULL,
  created_at   DATETIME(6) NOT NULL,
  KEY k_dal_doc (document_id, created_at),
  KEY k_dal_org (org_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE audit_event (
  id           BIGINT AUTO_INCREMENT PRIMARY KEY,
  org_id       CHAR(26) NULL,
  actor_type   ENUM('user','performer','system') NOT NULL,
  actor_id     CHAR(26) NULL,
  entity_type  VARCHAR(40) NOT NULL,
  entity_id    CHAR(26) NULL,
  action       VARCHAR(60) NOT NULL,
  before_hash  CHAR(64) NULL,
  after_hash   CHAR(64) NULL,
  ip_hash      CHAR(64) NULL,
  created_at   DATETIME(6) NOT NULL,
  KEY k_audit_org (org_id, created_at),
  KEY k_audit_entity (entity_type, entity_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Single-use download tokens. Not in the Phase 4 table list: Phase 4 said a token
-- is single use and expires in 60 seconds, and this table is how single use is
-- guaranteed across process restarts. Only the hash is stored.
CREATE TABLE download_token (
  id           CHAR(26) PRIMARY KEY,
  token_hash   CHAR(64) NOT NULL UNIQUE,
  org_id       CHAR(26) NOT NULL,
  document_id  CHAR(26) NOT NULL,
  version_id   CHAR(26) NOT NULL,
  user_id      CHAR(26) NOT NULL,
  expires_at   DATETIME(6) NOT NULL,
  used_at      DATETIME(6) NULL,
  created_at   DATETIME(6) NOT NULL,
  KEY k_dt_expiry (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
