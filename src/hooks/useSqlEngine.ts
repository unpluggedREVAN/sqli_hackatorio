import { useEffect, useRef, useState, useCallback } from 'react';
import { PGlite } from '@electric-sql/pglite';

export interface QueryResult {
  columns: string[];
  rows: unknown[][];
  rowCount: number;
  executionTime: number;
  error?: string;
  notice?: string;
}

export interface SchemaInfo {
  tables: {
    name: string;
    columns: { name: string; dataType: string }[];
  }[];
}

const VULNERABLE_DB_SQL = `
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS products CASCADE;
DROP TABLE IF EXISTS orders CASCADE;
DROP TABLE IF EXISTS sessions CASCADE;
DROP TABLE IF EXISTS flag_secrets CASCADE;

CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(100) UNIQUE NOT NULL,
  email VARCHAR(255) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) DEFAULT 'user',
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE products (
  id SERIAL PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  description TEXT,
  price NUMERIC(10,2) NOT NULL,
  category VARCHAR(50),
  stock INT DEFAULT 0
);

CREATE TABLE orders (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id),
  product_id INT REFERENCES products(id),
  quantity INT NOT NULL,
  total NUMERIC(10,2) NOT NULL,
  status VARCHAR(20) DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE sessions (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id),
  token VARCHAR(255) UNIQUE NOT NULL,
  expires_at TIMESTAMP,
  is_active BOOLEAN DEFAULT true
);

CREATE TABLE flag_secrets (
  id SERIAL PRIMARY KEY,
  flag_key VARCHAR(100) UNIQUE NOT NULL,
  flag_value TEXT NOT NULL
);

INSERT INTO users (username, email, password_hash, role) VALUES
  ('admin', 'admin@secureapp.dev', '$2a$10$N9qo8uLOickgx2ZMRZoMy.MrqkVxSgQ7mB1Kq3tQvFY', 'admin'),
  ('jdoe', 'jdoe@example.com', '$2a$10$X6dW8vVC8n6sRfRw3qEg.ePp3FBpZ7vDqL7p8YqLxqW', 'user'),
  ('asmith', 'alice.smith@corp.net', '$2a$10$kPwE8kZmRQj3eVwN3qEg.hFk7GGpZ9vDqV8p2YqLxqK', 'user'),
  ('bwong', 'bob.wong@corp.net', '$2a$10$mRpH8aZxRDk5eVwN3qEg.jGk8GHpZ0vDqW9p1YqLxqJ', 'user'),
  ('tjones', 'tjones@example.com', '$2a$10$vRpX8bZyRDk6eVwN3qEg.kHk9GHpZ1vDqX0p2YqLxqM', 'editor');

INSERT INTO products (name, description, price, category, stock) VALUES
  ('Mechanical Keyboard', 'Blue switch 75% layout mechanical keyboard with aluminum frame', 129.99, 'Peripherals', 45),
  ('Wireless Mouse', 'Ergonomic 2.4GHz wireless mouse with 6 programmable buttons', 49.99, 'Peripherals', 120),
  ('USB-C Hub', '7-in-1 USB-C hub with HDMI, SD card reader, and 100W PD passthrough', 39.99, 'Accessories', 80),
  ('4K Monitor', '27-inch 4K UHD IPS monitor with HDR400 and 144Hz refresh rate', 449.99, 'Displays', 15),
  ('Laptop Stand', 'Adjustable aluminum laptop stand with cooling ventilation', 34.99, 'Accessories', 200),
  ('Webcam Pro', '4K webcam with auto-framing, HDR, and dual noise-canceling mics', 99.99, 'Peripherals', 60),
  ('Desk Lamp', 'LED desk lamp with USB charging port and 5 color temperatures', 29.99, 'Accessories', 150),
  ('NVMe SSD 1TB', 'PCIe 4.0 NVMe SSD with 7000MB/s read and 5300MB/s write speeds', 119.99, 'Storage', 90);

INSERT INTO orders (user_id, product_id, quantity, total, status) VALUES
  (1, 1, 2, 259.98, 'completed'),
  (1, 4, 1, 449.99, 'completed'),
  (2, 2, 1, 49.99, 'pending'),
  (3, 5, 3, 104.97, 'completed'),
  (4, 3, 2, 79.98, 'pending'),
  (5, 8, 1, 119.99, 'completed');

INSERT INTO sessions (user_id, token, expires_at, is_active) VALUES
  (1, 'sess_a1b2c3d4e5f6_admin_token_2026', '2026-12-31 23:59:59', true),
  (2, 'sess_g7h8i9j0k1l2_user_token_2026', '2026-09-30 23:59:59', true),
  (3, 'sess_m3n4o5p6q7r8_user_token_2026', '2026-08-15 23:59:59', false);

INSERT INTO flag_secrets (flag_key, flag_value) VALUES
  ('sqli_flag_1', 'SQLI{un10n_b4s3d_4tt4ck_m4st3r}'),
  ('sqli_flag_2', 'SQLI{bl1nd_b00l34n_3xf1ltr4t10n}'),
  ('sqli_flag_3', 'SQLI{t1m3_b4s3d_bl1nd_1nj3ct10n}'),
  ('sqli_flag_4', 'SQLI{3rr0r_b4s3d_3xf1ltr4t10n_t3ch}'),
  ('sqli_flag_5', 'SQLI{st4ck3d_qu3ry_3x3cut10n}'),
  ('sqli_flag_6', 'SQLI{0uth_4nd_d4t4_3xf1ltr4t10n}');
`;

const SAFE_DB_SQL = `
DROP TABLE IF EXISTS safe_users CASCADE;

CREATE TABLE safe_users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(100) UNIQUE NOT NULL,
  email VARCHAR(255) NOT NULL,
  role VARCHAR(20) DEFAULT 'user'
);

INSERT INTO safe_users (username, email, role) VALUES
  ('admin', 'admin@secureapp.dev', 'admin'),
  ('jdoe', 'jdoe@example.com', 'user'),
  ('asmith', 'alice.smith@corp.net', 'user'),
  ('bwong', 'bob.wong@corp.net', 'user'),
  ('tjones', 'tjones@example.com', 'editor');
`;

let dbInstance: PGlite | null = null;
let safeDbInstance: PGlite | null = null;
let initPromise: Promise<void> | null = null;

async function initDatabases(): Promise<void> {
  if (initPromise) return initPromise;
  initPromise = (async () => {
    dbInstance = new PGlite();
    await dbInstance!.exec(VULNERABLE_DB_SQL);

    safeDbInstance = new PGlite();
    await safeDbInstance!.exec(SAFE_DB_SQL);
  })();
  return initPromise;
}

export function useSqlEngine() {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [schema, setSchema] = useState<SchemaInfo>({ tables: [] });
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    initDatabases()
      .then(async () => {
        await loadSchema();
        setReady(true);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : String(err));
      });
  }, []);

  const loadSchema = useCallback(async () => {
    if (!dbInstance) return;
    const result = await dbInstance.query(`
      SELECT
        t.table_name,
        c.column_name,
        c.data_type
      FROM information_schema.tables t
      JOIN information_schema.columns c
        ON t.table_name = c.table_name
      WHERE t.table_schema = 'public'
        AND t.table_type = 'BASE TABLE'
      ORDER BY t.table_name, c.ordinal_position;
    `);
    const tablesMap = new Map<string, { name: string; columns: { name: string; dataType: string }[] }>();
    for (const row of result.rows as { table_name: string; column_name: string; data_type: string }[]) {
      if (!tablesMap.has(row.table_name)) {
        tablesMap.set(row.table_name, { name: row.table_name, columns: [] });
      }
      tablesMap.get(row.table_name)!.columns.push({ name: row.column_name, dataType: row.data_type });
    }
    setSchema({ tables: Array.from(tablesMap.values()) });
  }, []);

  const executeVulnerable = useCallback(async (sql: string): Promise<QueryResult> => {
    if (!dbInstance) return { columns: [], rows: [], rowCount: 0, executionTime: 0, error: 'Database not ready' };
    const start = performance.now();
    try {
      const result = await dbInstance.query(sql);
      const elapsed = performance.now() - start;
      const cols: string[] = (result as { columns?: string[] }).columns ?? [];
      const columns = cols.length > 0 ? cols : [];
      const rows = (result.rows as Record<string, unknown>[]).map((r) => columns.map((c: string) => r[c]));
      return { columns, rows, rowCount: result.rows.length, executionTime: elapsed };
    } catch (err) {
      const elapsed = performance.now() - start;
      return {
        columns: [],
        rows: [],
        rowCount: 0,
        executionTime: elapsed,
        error: err instanceof Error ? err.message : String(err),
      };
    }
  }, []);

  const executeSafe = useCallback(async (sql: string, params?: unknown[]): Promise<QueryResult> => {
    if (!safeDbInstance) return { columns: [], rows: [], rowCount: 0, executionTime: 0, error: 'Database not ready' };
    const start = performance.now();
    try {
      const result = params
        ? await safeDbInstance.query(sql, params as never[])
        : await safeDbInstance.query(sql);
      const elapsed = performance.now() - start;
      const cols: string[] = (result as { columns?: string[] }).columns ?? [];
      const columns = cols.length > 0 ? cols : [];
      const rows = (result.rows as Record<string, unknown>[]).map((r) => columns.map((c: string) => r[c]));
      return { columns, rows, rowCount: result.rows.length, executionTime: elapsed };
    } catch (err) {
      const elapsed = performance.now() - start;
      return {
        columns: [],
        rows: [],
        rowCount: 0,
        executionTime: elapsed,
        error: err instanceof Error ? err.message : String(err),
      };
    }
  }, []);

  return { ready, error, schema, executeVulnerable, executeSafe };
}
