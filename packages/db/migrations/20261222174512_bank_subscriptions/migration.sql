CREATE TABLE "bank_payments" (
	"reference" varchar(255) PRIMARY KEY,
	"bank_id" uuid NOT NULL,
	"recorded_at" timestamp with time zone DEFAULT now() NOT NULL,
	"paid_until" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "bank_trials" (
	"founder_id" uuid PRIMARY KEY,
	"bank_id" uuid UNIQUE,
	"ends_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE INDEX "bank_payments_bank_expiry_idx" ON "bank_payments" ("bank_id","paid_until");--> statement-breakpoint
ALTER TABLE "bank_payments" ADD CONSTRAINT "bank_payments_bank_id_banks_id_fkey" FOREIGN KEY ("bank_id") REFERENCES "banks"("id");--> statement-breakpoint
ALTER TABLE "bank_trials" ADD CONSTRAINT "bank_trials_founder_id_users_id_fkey" FOREIGN KEY ("founder_id") REFERENCES "users"("id");--> statement-breakpoint
ALTER TABLE "bank_trials" ADD CONSTRAINT "bank_trials_bank_id_banks_id_fkey" FOREIGN KEY ("bank_id") REFERENCES "banks"("id") ON DELETE SET NULL;
--> statement-breakpoint
-- Existing data has no founder history. Use each owner's oldest bank without restarting its trial.
INSERT INTO bank_trials (founder_id, bank_id, ends_at)
SELECT DISTINCT ON (m.user_id) m.user_id, b.id, b.created_at + interval '2160 hours'
FROM members m JOIN banks b ON b.id = m.bank_id
WHERE m.role = 'owner'
ORDER BY m.user_id, b.created_at, b.id;
--> statement-breakpoint
CREATE VIEW bank_access AS
SELECT b.id AS bank_id, greatest(t.ends_at, p.paid_until) AS valid_until,
  CASE WHEN p.paid_until > statement_timestamp() THEN 'paid'
       WHEN t.ends_at > statement_timestamp() THEN 'trial'
       ELSE 'readOnly' END AS status
FROM banks b
LEFT JOIN bank_trials t ON t.bank_id = b.id
LEFT JOIN LATERAL (
  SELECT max(paid_until) AS paid_until FROM bank_payments WHERE bank_id = b.id
) p ON true;
--> statement-breakpoint
-- Apply the same rule to interactive edits and background postings.
CREATE FUNCTION check_bank_access() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
  source_bank uuid;
  target_bank uuid;
BEGIN
  IF TG_TABLE_NAME = 'accounts' THEN
    source_bank := OLD.bank_id;
    target_bank := NEW.bank_id;
  ELSE
    SELECT bank_id INTO source_bank FROM accounts WHERE id = OLD.account_id;
    SELECT bank_id INTO target_bank FROM accounts WHERE id = NEW.account_id;
  END IF;
  IF EXISTS (SELECT FROM bank_access WHERE bank_id IN (source_bank, target_bank) AND status = 'readOnly') THEN
    RAISE EXCEPTION 'Bank is read-only' USING ERRCODE = 'P0001';
  END IF;
  IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
  RETURN NEW;
END;
$$;
--> statement-breakpoint
CREATE TRIGGER accounts_access BEFORE INSERT OR UPDATE OR DELETE ON accounts
FOR EACH ROW EXECUTE FUNCTION check_bank_access();
--> statement-breakpoint
CREATE TRIGGER transactions_access BEFORE INSERT OR UPDATE OR DELETE ON transactions
FOR EACH ROW EXECUTE FUNCTION check_bank_access();
--> statement-breakpoint
CREATE TRIGGER schedules_access BEFORE INSERT OR UPDATE OR DELETE ON schedules
FOR EACH ROW EXECUTE FUNCTION check_bank_access();
--> statement-breakpoint
CREATE TRIGGER rates_access BEFORE INSERT OR UPDATE OR DELETE ON rates
FOR EACH ROW EXECUTE FUNCTION check_bank_access();
