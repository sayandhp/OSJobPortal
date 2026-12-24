-- ============================================================================
-- OpenHire — Open Source Job Portal
-- Relational SQL Schema (Reference DDL aligned with Django ORM Migrations)
-- Compatible with PostgreSQL / SQLite3 concepts
-- ============================================================================

CREATE TABLE users (
    id              BIGINT PRIMARY KEY,
    password        VARCHAR(128) NOT NULL,
    last_login      TIMESTAMP NULL,
    is_superuser    BOOLEAN NOT NULL DEFAULT FALSE,
    username        VARCHAR(150) NOT NULL UNIQUE,
    first_name      VARCHAR(150) NOT NULL DEFAULT '',
    last_name       VARCHAR(150) NOT NULL DEFAULT '',
    is_staff        BOOLEAN NOT NULL DEFAULT FALSE,
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    date_joined     TIMESTAMP NOT NULL,
    email           VARCHAR(254) NOT NULL UNIQUE,
    role            VARCHAR(20) NOT NULL DEFAULT 'job_seeker'
                        CHECK (role IN ('job_seeker', 'employer')),
    phone           VARCHAR(30) NOT NULL DEFAULT '',
    location        VARCHAR(120) NOT NULL DEFAULT '',
    created_at      TIMESTAMP NOT NULL,
    updated_at      TIMESTAMP NOT NULL
);

CREATE INDEX idx_users_role ON users (role);

CREATE TABLE seeker_profiles (
    id              BIGINT PRIMARY KEY,
    user_id         BIGINT NOT NULL UNIQUE
                        REFERENCES users(id) ON DELETE CASCADE,
    headline        VARCHAR(160) NOT NULL DEFAULT '',
    bio             TEXT NOT NULL DEFAULT '',
    skills          VARCHAR(500) NOT NULL DEFAULT '',
    education       TEXT NOT NULL DEFAULT '',
    portfolio_url   VARCHAR(200) NOT NULL DEFAULT '',
    linkedin_url    VARCHAR(200) NOT NULL DEFAULT '',
    github_url      VARCHAR(200) NOT NULL DEFAULT '',
    resume          VARCHAR(100) NULL,
    updated_at      TIMESTAMP NOT NULL
);

CREATE TABLE work_experiences (
    id                  BIGINT PRIMARY KEY,
    seeker_profile_id   BIGINT NOT NULL
                            REFERENCES seeker_profiles(id) ON DELETE CASCADE,
    job_title           VARCHAR(120) NOT NULL,
    company             VARCHAR(120) NOT NULL,
    location            VARCHAR(120) NOT NULL DEFAULT '',
    start_date          DATE NOT NULL,
    end_date            DATE NULL,
    is_current          BOOLEAN NOT NULL DEFAULT FALSE,
    description         TEXT NOT NULL DEFAULT ''
);

CREATE TABLE employer_profiles (
    id                  BIGINT PRIMARY KEY,
    user_id             BIGINT NOT NULL UNIQUE
                            REFERENCES users(id) ON DELETE CASCADE,
    company_name        VARCHAR(160) NOT NULL,
    company_website     VARCHAR(200) NOT NULL DEFAULT '',
    company_size        VARCHAR(20) NOT NULL DEFAULT '',
    industry            VARCHAR(120) NOT NULL DEFAULT '',
    company_location    VARCHAR(120) NOT NULL DEFAULT '',
    company_description TEXT NOT NULL DEFAULT '',
    updated_at          TIMESTAMP NOT NULL
);

CREATE TABLE jobs (
    id                      BIGINT PRIMARY KEY,
    employer_id             BIGINT NOT NULL
                                REFERENCES users(id) ON DELETE CASCADE,
    title                   VARCHAR(180) NOT NULL,
    company_name            VARCHAR(160) NOT NULL,
    category                VARCHAR(100) NOT NULL DEFAULT 'Software Engineering',
    description             TEXT NOT NULL,
    requirements            TEXT NOT NULL,
    responsibilities        TEXT NOT NULL DEFAULT '',
    location                VARCHAR(140) NOT NULL,
    job_type                VARCHAR(20) NOT NULL DEFAULT 'full_time'
                                CHECK (job_type IN ('full_time', 'part_time', 'contract', 'internship')),
    work_mode               VARCHAR(20) NOT NULL DEFAULT 'hybrid'
                                CHECK (work_mode IN ('on_site', 'hybrid', 'remote')),
    experience_level        VARCHAR(20) NOT NULL DEFAULT 'mid'
                                CHECK (experience_level IN ('entry', 'mid', 'senior', 'lead')),
    salary_min              INTEGER NULL CHECK (salary_min >= 0),
    salary_max              INTEGER NULL CHECK (salary_max >= 0),
    salary_currency         VARCHAR(10) NOT NULL DEFAULT 'USD',
    skills_required         VARCHAR(500) NOT NULL DEFAULT '',
    application_deadline    DATE NOT NULL,
    status                  VARCHAR(20) NOT NULL DEFAULT 'open'
                                CHECK (status IN ('open', 'filled', 'closed')),
    created_at              TIMESTAMP NOT NULL,
    updated_at              TIMESTAMP NOT NULL
);

CREATE INDEX idx_jobs_status_deadline ON jobs (status, application_deadline);
CREATE INDEX idx_jobs_type_mode ON jobs (job_type, work_mode);
CREATE INDEX idx_jobs_title ON jobs (title);
CREATE INDEX idx_jobs_location ON jobs (location);

CREATE TABLE applications (
    id              BIGINT PRIMARY KEY,
    job_id          BIGINT NOT NULL
                        REFERENCES jobs(id) ON DELETE CASCADE,
    applicant_id    BIGINT NOT NULL
                        REFERENCES users(id) ON DELETE CASCADE,
    cover_letter    TEXT NOT NULL DEFAULT '',
    resume          VARCHAR(100) NULL,
    portfolio_url   VARCHAR(200) NOT NULL DEFAULT '',
    status          VARCHAR(20) NOT NULL DEFAULT 'applied'
                        CHECK (status IN ('applied', 'reviewing', 'shortlisted',
                                          'interview', 'accepted', 'rejected', 'withdrawn')),
    employer_notes  TEXT NOT NULL DEFAULT '',
    applied_at      TIMESTAMP NOT NULL,
    updated_at      TIMESTAMP NOT NULL,
    CONSTRAINT unique_job_applicant UNIQUE (job_id, applicant_id)
);

CREATE INDEX idx_applications_status ON applications (status);

CREATE TABLE saved_jobs (
    id          BIGINT PRIMARY KEY,
    user_id     BIGINT NOT NULL
                    REFERENCES users(id) ON DELETE CASCADE,
    job_id      BIGINT NOT NULL
                    REFERENCES jobs(id) ON DELETE CASCADE,
    saved_at    TIMESTAMP NOT NULL,
    CONSTRAINT unique_user_saved_job UNIQUE (user_id, job_id)
);
