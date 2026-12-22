CREATE TABLE "bank_checkouts" (
	"id" varchar(255) PRIMARY KEY,
	"bank_id" uuid NOT NULL,
	"buyer_id" uuid NOT NULL,
	"amount" integer NOT NULL,
	"currency" varchar(3) NOT NULL,
	"payment_intent" varchar(255) UNIQUE,
	"status" varchar(16) DEFAULT 'open' NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "bank_reminders" (
	"bank_id" uuid,
	"valid_until" timestamp with time zone,
	"days" integer,
	"sent_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "bank_reminders_pkey" PRIMARY KEY("bank_id","valid_until","days")
);
--> statement-breakpoint
ALTER TABLE "banks" ADD COLUMN "billing_currency" varchar(3) DEFAULT 'USD' NOT NULL;--> statement-breakpoint
ALTER TABLE "banks" ADD COLUMN "billing_language" varchar(2) DEFAULT 'en' NOT NULL;--> statement-breakpoint
CREATE INDEX "bank_checkout_lookup" ON "bank_checkouts" ("bank_id","created_at");--> statement-breakpoint
ALTER TABLE "bank_checkouts" ADD CONSTRAINT "bank_checkouts_bank_id_banks_id_fkey" FOREIGN KEY ("bank_id") REFERENCES "banks"("id");--> statement-breakpoint
ALTER TABLE "bank_checkouts" ADD CONSTRAINT "bank_checkouts_buyer_id_users_id_fkey" FOREIGN KEY ("buyer_id") REFERENCES "users"("id");--> statement-breakpoint
ALTER TABLE "bank_reminders" ADD CONSTRAINT "bank_reminders_bank_id_banks_id_fkey" FOREIGN KEY ("bank_id") REFERENCES "banks"("id") ON DELETE CASCADE;
--> statement-breakpoint
-- Prior registrations have no billing region. Use the existing Czech timezone as a fallback.
UPDATE banks SET billing_currency = 'CZK', billing_language = 'cs' WHERE timezone = 'Europe/Prague';
