-- Supabase / PostgreSQL Migration Script

-- Clients Table
CREATE TABLE IF NOT EXISTS clients (
    id SERIAL PRIMARY KEY,
    client_number TEXT UNIQUE,
    email TEXT UNIQUE,
    password TEXT,
    name TEXT,
    phone TEXT,
    address TEXT,
    tax_id TEXT,
    client_type TEXT DEFAULT 'private', -- 'private' or 'company'
    status TEXT DEFAULT 'active',
    reset_token TEXT,
    reset_token_expiry TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Admins Table
CREATE TABLE IF NOT EXISTS admins (
    id SERIAL PRIMARY KEY,
    email TEXT UNIQUE,
    password TEXT,
    reset_token TEXT,
    reset_token_expiry TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Suppliers Table
CREATE TABLE IF NOT EXISTS suppliers (
    id SERIAL PRIMARY KEY,
    name TEXT,
    email TEXT UNIQUE,
    phone TEXT,
    address TEXT,
    category TEXT,
    tax_id TEXT,
    status TEXT DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Appointments Table
CREATE TABLE IF NOT EXISTS appointments (
    id SERIAL PRIMARY KEY,
    client_id INTEGER REFERENCES clients(id),
    client_name TEXT,
    client_email TEXT,
    client_phone TEXT,
    date TEXT,
    time TEXT,
    package_id TEXT,
    status TEXT DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Invoices Table
CREATE TABLE IF NOT EXISTS invoices (
    id SERIAL PRIMARY KEY,
    invoice_number TEXT UNIQUE,
    client_id INTEGER REFERENCES clients(id),
    subtotal DECIMAL(10,2),
    vat_total DECIMAL(10,2),
    amount DECIMAL(10,2), -- Total
    date TEXT,
    due_date TEXT,
    status TEXT,
    notes TEXT,
    pdf_url TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Invoice Items Table
CREATE TABLE IF NOT EXISTS invoice_items (
    id SERIAL PRIMARY KEY,
    invoice_id INTEGER REFERENCES invoices(id) ON DELETE CASCADE,
    description TEXT,
    quantity DECIMAL(10,2),
    unit_price DECIMAL(10,2),
    vat_rate DECIMAL(10,2),
    total DECIMAL(10,2)
);

-- Cleaning Reports Table
CREATE TABLE IF NOT EXISTS cleaning_reports (
    id SERIAL PRIMARY KEY,
    appointment_id INTEGER REFERENCES appointments(id),
    client_id INTEGER REFERENCES clients(id),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Cleaning Checklist Table
CREATE TABLE IF NOT EXISTS cleaning_checklist (
    id SERIAL PRIMARY KEY,
    report_id INTEGER REFERENCES cleaning_reports(id) ON DELETE CASCADE,
    task_name TEXT,
    is_completed BOOLEAN DEFAULT FALSE
);

-- Cleaning Gallery Table
CREATE TABLE IF NOT EXISTS cleaning_gallery (
    id SERIAL PRIMARY KEY,
    report_id INTEGER REFERENCES cleaning_reports(id) ON DELETE CASCADE,
    media_url TEXT,
    media_type TEXT, -- 'image' or 'video'
    comparison_type TEXT, -- 'before' or 'after'
    description TEXT
);

-- Settings Table
CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT
);

-- Shared Files Table
CREATE TABLE IF NOT EXISTS shared_files (
    id SERIAL PRIMARY KEY,
    client_id INTEGER REFERENCES clients(id),
    file_name TEXT,
    file_path TEXT,
    file_type TEXT,
    uploaded_by TEXT, -- 'admin' or 'client'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Public Gallery Table
CREATE TABLE IF NOT EXISTS public_gallery (
    id SERIAL PRIMARY KEY,
    title TEXT,
    description TEXT,
    category TEXT,
    before_url TEXT,
    after_url TEXT,
    before_type TEXT DEFAULT 'image',
    after_type TEXT DEFAULT 'image',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Quotes Table
CREATE TABLE IF NOT EXISTS quotes (
    id SERIAL PRIMARY KEY,
    client_name TEXT,
    client_email TEXT,
    package_id TEXT,
    frequency INTEGER,
    floors INTEGER,
    apartments INTEGER,
    condition TEXT,
    contract_type TEXT,
    final_price DECIMAL(10,2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Documents Table
CREATE TABLE IF NOT EXISTS documents (
    id SERIAL PRIMARY KEY,
    entity_type TEXT, -- 'client' or 'supplier'
    entity_id INTEGER,
    file_name TEXT,
    file_type TEXT,
    file_url TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Initial Data
INSERT INTO settings (key, value) VALUES 
('company_name', 'Criattus Solutions Cleaner GbR'),
('company_email', 'kontaktcleaner@criattussolution.com'),
('company_phone', '+49 176 61366249'),
('tax_number', '161/220/05562'),
('vat_id', 'DE460467960'),
('iban', 'DE03120300001082641232'),
('bic', 'ABCDEFGHXXX')
ON CONFLICT (key) DO NOTHING;

INSERT INTO admins (email, password) 
VALUES ('admincleaner@criattussolution.com', '291508172322Vianello')
ON CONFLICT (email) DO NOTHING;
