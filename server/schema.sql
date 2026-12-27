CREATE TABLE IF NOT EXISTS stores (owner text PRIMARY KEY, data jsonb NOT NULL);
CREATE TABLE IF NOT EXISTS invoices (invoice text PRIMARY KEY, order_id text UNIQUE NOT NULL, owner text NOT NULL, txid text UNIQUE);
CREATE TABLE IF NOT EXISTS nonces (nonce text PRIMARY KEY, expires bigint NOT NULL);
CREATE INDEX IF NOT EXISTS expiry ON nonces(expires);
CREATE TABLE IF NOT EXISTS quotes (id text PRIMARY KEY, currency text NOT NULL, rate integer NOT NULL, expires bigint NOT NULL);
