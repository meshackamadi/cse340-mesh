CREATE TABLE IF NOT EXISTS public.app_user (
    user_id SERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(254) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'user'
        CHECK (role IN ('user', 'admin'))
);

INSERT INTO public.app_user (name, email, password_hash, role)
VALUES (
    'Administrator',
    'admin@example.com',
    'scrypt$f0987262aa460a40d1a9fb409c67681b$ee32b601f0a519905421e8f79db34a105348a8c10a763ae88a4e86afa9ce702be3a8ce41a02788eda969b725431c1ffebb9d24ba19359c28af949a9261aae5c7',
    'admin'
)
ON CONFLICT (email) DO UPDATE
SET name = EXCLUDED.name,
    password_hash = EXCLUDED.password_hash,
    role = EXCLUDED.role;
