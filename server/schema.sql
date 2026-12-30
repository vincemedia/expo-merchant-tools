CREATE TABLE IF NOT EXISTS stores (owner text PRIMARY KEY, data jsonb NOT NULL);
CREATE TABLE IF NOT EXISTS invoices (invoice text PRIMARY KEY, order_id text UNIQUE NOT NULL, owner text NOT NULL, txid text UNIQUE);
CREATE TABLE IF NOT EXISTS nonces (nonce text PRIMARY KEY, expires bigint NOT NULL);
CREATE INDEX IF NOT EXISTS expiry ON nonces(expires);
CREATE TABLE IF NOT EXISTS quotes (id text PRIMARY KEY, currency text NOT NULL, rate integer NOT NULL, expires bigint NOT NULL);

-- Each store switches atomically on its first write with the new service.
-- Preserve the owner row as the per-shop serialization point.
DO $$
DECLARE collection text;
BEGIN
  FOREACH collection IN ARRAY ARRAY['items','sales','shifts','audit','requests','tabs','movements','staff','books']
  LOOP
    EXECUTE format('CREATE TABLE IF NOT EXISTS %I (
      owner text NOT NULL REFERENCES stores(owner) ON DELETE CASCADE,
      id text NOT NULL, position bigint GENERATED ALWAYS AS IDENTITY,
      revision bigint NOT NULL, payload jsonb, PRIMARY KEY(owner,id))','shop_'||collection);
    EXECUTE format('CREATE INDEX IF NOT EXISTS %I ON %I(owner,revision)',collection||'_changes','shop_'||collection);
  END LOOP;
END $$;
CREATE INDEX IF NOT EXISTS shop_sales_time ON shop_sales(owner, ((payload->>'at')::bigint));
CREATE INDEX IF NOT EXISTS shop_sales_operator ON shop_sales(owner,(payload->>'user'));
CREATE INDEX IF NOT EXISTS shop_products_code ON shop_items(owner,(payload->>'barcode'));

CREATE TABLE IF NOT EXISTS mt_payments (
 id uuid PRIMARY KEY, owner text NOT NULL REFERENCES stores(owner) ON DELETE CASCADE,
 location text NOT NULL, external_id text NOT NULL, payload jsonb NOT NULL,
 UNIQUE(owner,location,external_id)
);
CREATE INDEX IF NOT EXISTS mt_queue ON mt_payments(owner,location,(payload->>'status'));
CREATE TABLE IF NOT EXISTS mt_events (
 id uuid PRIMARY KEY, payment_id uuid NOT NULL REFERENCES mt_payments(id) ON DELETE CASCADE,
 event jsonb NOT NULL, attempts integer NOT NULL DEFAULT 0, delivered timestamptz,
 due timestamptz NOT NULL DEFAULT now(), error text, history jsonb NOT NULL DEFAULT '[]'
);
CREATE INDEX IF NOT EXISTS mt_due ON mt_events(due) WHERE delivered IS NULL;

-- A receipt can pay for only one stamp operation, even across tills.
CREATE TABLE IF NOT EXISTS mt_stamp_grants (
 owner text NOT NULL REFERENCES stores(owner) ON DELETE CASCADE,
 sale text NOT NULL, signer text NOT NULL, target text NOT NULL,
 PRIMARY KEY(owner,sale)
);

-- A shop-scoped identity digest resolves to a public credential, never to profile data.
ALTER TABLE mt_stamp_grants ADD COLUMN IF NOT EXISTS membership jsonb;
CREATE UNIQUE INDEX IF NOT EXISTS mt_wallet_membership ON mt_stamp_grants(owner,target) WHERE membership IS NOT NULL;

CREATE TABLE IF NOT EXISTS mt_presentations (
 invoice text PRIMARY KEY REFERENCES invoices(invoice) ON DELETE CASCADE,
 capability text UNIQUE NOT NULL, expires bigint NOT NULL, request jsonb,
 amount integer NOT NULL, currency text NOT NULL, response text, closed boolean NOT NULL DEFAULT false
);

-- A hosted order belongs to the external register. It never mutates a till shift.
CREATE TABLE IF NOT EXISTS mt_checkouts (
 payment_id uuid PRIMARY KEY REFERENCES mt_payments(id) ON DELETE CASCADE,
 terms jsonb NOT NULL, expires bigint NOT NULL, request jsonb,
 frame text, expected_txid text UNIQUE, next_check bigint NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS mt_checkout_due ON mt_checkouts(next_check) WHERE frame IS NOT NULL;

CREATE TABLE IF NOT EXISTS mt_settlements (
 payment_id uuid PRIMARY KEY REFERENCES mt_payments(id) ON DELETE CASCADE,
 provider text NOT NULL, reference text NOT NULL, entry jsonb NOT NULL,
 UNIQUE(provider,reference)
);

CREATE TABLE IF NOT EXISTS mt_refunds (
 id uuid PRIMARY KEY, payment_id uuid NOT NULL REFERENCES mt_payments(id) ON DELETE CASCADE,
 external_id text NOT NULL, payload jsonb NOT NULL, decision jsonb,
 UNIQUE(payment_id,external_id)
);

-- Minimal customer receipt, kept separately from private sale and wallet data.
ALTER TABLE mt_presentations ADD COLUMN IF NOT EXISTS proof jsonb;

CREATE TABLE IF NOT EXISTS mt_requests (
 id uuid PRIMARY KEY, owner text NOT NULL REFERENCES stores(owner) ON DELETE CASCADE,
 network text NOT NULL, terms jsonb NOT NULL, due bigint NOT NULL, created bigint NOT NULL,
 cancelled boolean NOT NULL DEFAULT false, UNIQUE(owner,network,id)
);
CREATE INDEX IF NOT EXISTS mt_requests_by_shop ON mt_requests(owner,network,created DESC);
CREATE TABLE IF NOT EXISTS mt_contributions (
 request_id uuid NOT NULL REFERENCES mt_requests(id) ON DELETE CASCADE,
 payment_id uuid PRIMARY KEY REFERENCES mt_payments(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS mt_request_parts ON mt_contributions(request_id);

CREATE TABLE IF NOT EXISTS mt_jobs (
 owner text NOT NULL, network text NOT NULL, task text NOT NULL,
 checked bigint NOT NULL, succeeded bigint, failures int NOT NULL,
 PRIMARY KEY(owner,network,task)
);

ALTER TABLE mt_checkouts ADD COLUMN IF NOT EXISTS reason text;
ALTER TABLE mt_checkouts ADD COLUMN IF NOT EXISTS checked bigint;
ALTER TABLE mt_checkouts ADD COLUMN IF NOT EXISTS timeline jsonb NOT NULL DEFAULT '[]';
ALTER TABLE mt_payments ADD COLUMN IF NOT EXISTS operator text;

CREATE TABLE IF NOT EXISTS mt_deliveries (
 id uuid PRIMARY KEY,event_id uuid NOT NULL REFERENCES mt_events(id) ON DELETE CASCADE,
 target text NOT NULL, endpoint text NOT NULL, attempts integer NOT NULL DEFAULT 0,
 due timestamptz NOT NULL DEFAULT now(),delivered timestamptz,error text,
 history jsonb NOT NULL DEFAULT '[]', UNIQUE(event_id,target)
);
CREATE INDEX IF NOT EXISTS mt_deliveries_due ON mt_deliveries(target,due) WHERE delivered IS NULL;
CREATE TABLE IF NOT EXISTS mt_access(owner text, network text, name text, used bigint NOT NULL, PRIMARY KEY(owner,network,name));

CREATE UNIQUE INDEX IF NOT EXISTS mt_refund_external ON mt_refunds
 ((payload->'external'->>'provider'),(payload->'external'->>'reference')) WHERE payload ? 'external';

-- Transactional cursors avoid skipping an earlier write which commits after a later one.
CREATE TABLE IF NOT EXISTS mt_positions (
 owner text REFERENCES stores(owner) ON DELETE CASCADE, network text, position bigint NOT NULL, PRIMARY KEY(owner,network)
);
CREATE TABLE IF NOT EXISTS mt_changes (
 owner text REFERENCES stores(owner) ON DELETE CASCADE, network text, position bigint NOT NULL, location text NOT NULL,
 kind text NOT NULL, resource uuid NOT NULL, at bigint NOT NULL, PRIMARY KEY(owner,network,position)
);
CREATE INDEX IF NOT EXISTS mt_changes_location ON mt_changes(owner,network,location,position);

CREATE OR REPLACE FUNCTION mt_change() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE shop text; net text; place text; kind text; resource uuid; seq bigint;
BEGIN
 IF TG_TABLE_NAME='mt_requests' THEN
   IF TG_OP='UPDATE' AND NEW.cancelled=OLD.cancelled AND NEW.due=OLD.due THEN RETURN NEW; END IF;
   shop:=NEW.owner; net:=NEW.network; resource:=NEW.id;
   place:=CASE WHEN NEW.terms->>'mode'='private' THEN 'requests' ELSE 'buttons' END;
   kind:=CASE WHEN NEW.cancelled THEN 'request.cancelled' WHEN TG_OP='UPDATE' THEN 'request.extended' ELSE 'request.created' END;
 ELSE
   SELECT p.owner,p.payload->>'network',p.location INTO STRICT shop,net,place FROM mt_payments p WHERE p.id=NEW.payment_id;
   IF TG_TABLE_NAME='mt_settlements' THEN
     kind:='settlement.matched'; resource:=NEW.payment_id;
   ELSIF TG_TABLE_NAME='mt_refunds' THEN
     kind:=CASE WHEN NEW.payload ? 'external' THEN 'refund.external' ELSE 'refund.'||(NEW.payload->>'status') END;
     resource:=NEW.id;
   ELSE
     kind:=NEW.event->>'type'; resource:=NEW.payment_id;
   END IF;
 END IF;
 INSERT INTO mt_positions VALUES(shop,net,1) ON CONFLICT(owner,network) DO UPDATE SET position=mt_positions.position+1 RETURNING position INTO seq;
 INSERT INTO mt_changes VALUES(shop,net,seq,place,kind,resource,floor(extract(epoch from clock_timestamp())*1000)::bigint);
 RETURN NEW;
END $$;
CREATE OR REPLACE TRIGGER mt_change AFTER INSERT ON mt_events FOR EACH ROW EXECUTE FUNCTION mt_change();
CREATE OR REPLACE TRIGGER mt_change AFTER INSERT ON mt_settlements FOR EACH ROW EXECUTE FUNCTION mt_change();
CREATE OR REPLACE TRIGGER mt_change AFTER INSERT OR UPDATE ON mt_refunds FOR EACH ROW EXECUTE FUNCTION mt_change();
CREATE OR REPLACE TRIGGER mt_change AFTER INSERT OR UPDATE ON mt_requests FOR EACH ROW EXECUTE FUNCTION mt_change();

CREATE TABLE IF NOT EXISTS mt_notes (
 id uuid PRIMARY KEY, payment_id uuid NOT NULL REFERENCES mt_payments(id) ON DELETE CASCADE,
 note text NOT NULL, created bigint NOT NULL
);
CREATE INDEX IF NOT EXISTS mt_notes_order ON mt_notes(payment_id);

ALTER TABLE mt_requests ADD COLUMN IF NOT EXISTS previous uuid REFERENCES mt_requests(id) ON DELETE CASCADE;
CREATE UNIQUE INDEX IF NOT EXISTS mt_request_renewals ON mt_requests(previous);

-- Setup uses a normal private payment request. No second balance or payment state.
CREATE TABLE IF NOT EXISTS mt_launch (
 owner text NOT NULL REFERENCES stores(owner) ON DELETE CASCADE,
 network text NOT NULL, trial uuid REFERENCES mt_requests(id) ON DELETE SET NULL,
 route text CHECK(route IN ('terminal','register','checkout')),
 PRIMARY KEY(owner,network)
);
CREATE TABLE IF NOT EXISTS mt_pairings (
 id uuid PRIMARY KEY, owner text NOT NULL REFERENCES stores(owner) ON DELETE CASCADE,
 network text NOT NULL, route text NOT NULL CHECK(route IN ('register','checkout')),
 location text NOT NULL, digest text UNIQUE NOT NULL, expires bigint NOT NULL, used bigint,
 revoked bigint, created bigint NOT NULL
);
CREATE INDEX IF NOT EXISTS mt_pairings_shop ON mt_pairings(owner,network);
ALTER TABLE mt_launch ADD COLUMN IF NOT EXISTS review_scope text;
ALTER TABLE mt_launch ADD COLUMN IF NOT EXISTS review_ref text;
