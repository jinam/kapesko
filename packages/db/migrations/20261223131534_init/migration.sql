CREATE TYPE "member_role" AS ENUM('owner', 'admin');--> statement-breakpoint
CREATE TYPE "schedule_frequency" AS ENUM('daily', 'weekly', 'monthly', 'yearly');--> statement-breakpoint
CREATE TYPE "rate_frequency" AS ENUM('monthly', 'quarterly', 'yearly');--> statement-breakpoint
CREATE TABLE "banks" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7(),
	"name" varchar(100) NOT NULL,
	"default_currency" varchar(3) DEFAULT 'CZK' NOT NULL,
	"timezone" varchar(64) DEFAULT 'Europe/Prague' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7(),
	"name" varchar(100) NOT NULL,
	"email" varchar(254) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "members" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7(),
	"bank_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"role" "member_role" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "accounts" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7(),
	"bank_id" uuid NOT NULL,
	"user_id" uuid,
	"name" varchar(100) NOT NULL,
	"currency" varchar(3) NOT NULL,
	"balance" bigint DEFAULT 0 NOT NULL,
	"archived_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "schedules" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7(),
	"account_id" uuid NOT NULL,
	"name" varchar(100) NOT NULL,
	"amount" bigint NOT NULL,
	"frequency" "schedule_frequency" NOT NULL,
	"interval" integer DEFAULT 1 NOT NULL,
	"starts_on" date NOT NULL,
	"ends_on" date,
	"next_run_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "schedules_id_account_unique" UNIQUE("id","account_id"),
	CONSTRAINT "schedules_amount_nonzero" CHECK ("amount" <> 0),
	CONSTRAINT "schedules_interval_positive" CHECK ("interval" > 0),
	CONSTRAINT "schedules_date_range" CHECK ("ends_on" >= "starts_on")
);
--> statement-breakpoint
CREATE TABLE "rates" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7(),
	"account_id" uuid NOT NULL UNIQUE,
	"credit_rate" integer DEFAULT 0 NOT NULL,
	"debit_rate" integer DEFAULT 0 NOT NULL,
	"frequency" "rate_frequency" DEFAULT 'monthly'::"rate_frequency" NOT NULL,
	"next_run_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "rates_id_account_unique" UNIQUE("id","account_id"),
	CONSTRAINT "rates_credit_rate_nonnegative" CHECK ("credit_rate" >= 0),
	CONSTRAINT "rates_debit_rate_nonnegative" CHECK ("debit_rate" >= 0)
);
--> statement-breakpoint
CREATE TABLE "transactions" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7(),
	"account_id" uuid NOT NULL,
	"user_id" uuid,
	"schedule_id" uuid,
	"rate_id" uuid,
	"name" varchar(100) NOT NULL,
	"amount" bigint NOT NULL,
	"applied_rate" integer,
	"occurred_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "transactions_amount_nonzero" CHECK ("amount" <> 0),
	CONSTRAINT "transactions_one_source" CHECK (num_nonnulls("user_id", "schedule_id", "rate_id") = 1),
	CONSTRAINT "transactions_rate_required" CHECK (("rate_id" IS NULL) = ("applied_rate" IS NULL)),
	CONSTRAINT "transactions_rate_positive" CHECK ("applied_rate" > 0)
);
--> statement-breakpoint
CREATE TABLE "invitations" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7(),
	"bank_id" uuid,
	"account_id" uuid,
	"user_id" uuid NOT NULL,
	"email" varchar(254) NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"accepted_at" timestamp with time zone,
	"declined_at" timestamp with time zone,
	"revoked_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "invitations_one_target" CHECK (num_nonnulls("bank_id", "account_id") = 1),
	CONSTRAINT "invitations_one_outcome" CHECK (num_nonnulls("accepted_at", "declined_at", "revoked_at") <= 1),
	CONSTRAINT "invitations_expiry" CHECK ("expires_at" > "created_at")
);
--> statement-breakpoint
CREATE TABLE "otps" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7(),
	"email" varchar(254) NOT NULL,
	"code_hash" varchar(64) NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"verified_at" timestamp with time zone,
	"revoked_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "otps_attempts_nonnegative" CHECK ("attempts" >= 0),
	CONSTRAINT "otps_expiry" CHECK ("expires_at" > "created_at"),
	CONSTRAINT "otps_one_outcome" CHECK ("verified_at" IS NULL OR "revoked_at" IS NULL)
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7(),
	"user_id" uuid NOT NULL,
	"token_hash" varchar(64) NOT NULL,
	"device" varchar(255),
	"last_seen_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"revoked_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "sessions_expiry" CHECK ("expires_at" > "created_at")
);
--> statement-breakpoint
CREATE UNIQUE INDEX "users_email_lower_unique" ON "users" (lower("email"));--> statement-breakpoint
CREATE UNIQUE INDEX "members_bank_user_unique" ON "members" ("bank_id","user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "members_bank_owner_unique" ON "members" ("bank_id") WHERE "role" = 'owner';--> statement-breakpoint
CREATE INDEX "members_user_id_idx" ON "members" ("user_id");--> statement-breakpoint
CREATE INDEX "accounts_bank_id_idx" ON "accounts" ("bank_id");--> statement-breakpoint
CREATE INDEX "accounts_user_id_idx" ON "accounts" ("user_id");--> statement-breakpoint
CREATE INDEX "schedules_account_id_idx" ON "schedules" ("account_id");--> statement-breakpoint
CREATE INDEX "schedules_next_run_at_idx" ON "schedules" ("next_run_at") WHERE "next_run_at" IS NOT NULL;--> statement-breakpoint
CREATE INDEX "rates_next_run_at_idx" ON "rates" ("next_run_at");--> statement-breakpoint
CREATE UNIQUE INDEX "transactions_schedule_occurrence" ON "transactions" ("schedule_id","occurred_at") WHERE "schedule_id" IS NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "transactions_rate_occurrence" ON "transactions" ("rate_id","occurred_at") WHERE "rate_id" IS NOT NULL;--> statement-breakpoint
CREATE INDEX "transactions_history_idx" ON "transactions" ("account_id","occurred_at","id");--> statement-breakpoint
CREATE INDEX "invitations_email_lower_idx" ON "invitations" (lower("email"));--> statement-breakpoint
CREATE UNIQUE INDEX "otps_pending_email_unique" ON "otps" (lower("email")) WHERE "verified_at" IS NULL AND "revoked_at" IS NULL;--> statement-breakpoint
CREATE INDEX "otps_expires_at_idx" ON "otps" ("expires_at");--> statement-breakpoint
CREATE UNIQUE INDEX "sessions_token_hash_unique" ON "sessions" ("token_hash");--> statement-breakpoint
CREATE INDEX "sessions_user_id_idx" ON "sessions" ("user_id");--> statement-breakpoint
CREATE INDEX "sessions_expires_at_idx" ON "sessions" ("expires_at");--> statement-breakpoint
ALTER TABLE "members" ADD CONSTRAINT "members_bank_id_banks_id_fkey" FOREIGN KEY ("bank_id") REFERENCES "banks"("id");--> statement-breakpoint
ALTER TABLE "members" ADD CONSTRAINT "members_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id");--> statement-breakpoint
ALTER TABLE "accounts" ADD CONSTRAINT "accounts_bank_id_banks_id_fkey" FOREIGN KEY ("bank_id") REFERENCES "banks"("id");--> statement-breakpoint
ALTER TABLE "accounts" ADD CONSTRAINT "accounts_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id");--> statement-breakpoint
ALTER TABLE "schedules" ADD CONSTRAINT "schedules_account_id_accounts_id_fkey" FOREIGN KEY ("account_id") REFERENCES "accounts"("id");--> statement-breakpoint
ALTER TABLE "rates" ADD CONSTRAINT "rates_account_id_accounts_id_fkey" FOREIGN KEY ("account_id") REFERENCES "accounts"("id");--> statement-breakpoint
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_account_id_accounts_id_fkey" FOREIGN KEY ("account_id") REFERENCES "accounts"("id");--> statement-breakpoint
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id");--> statement-breakpoint
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_zHLdaunBtZwC_fkey" FOREIGN KEY ("schedule_id","account_id") REFERENCES "schedules"("id","account_id");--> statement-breakpoint
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_rate_id_account_id_rates_id_account_id_fkey" FOREIGN KEY ("rate_id","account_id") REFERENCES "rates"("id","account_id");--> statement-breakpoint
ALTER TABLE "invitations" ADD CONSTRAINT "invitations_bank_id_banks_id_fkey" FOREIGN KEY ("bank_id") REFERENCES "banks"("id");--> statement-breakpoint
ALTER TABLE "invitations" ADD CONSTRAINT "invitations_account_id_accounts_id_fkey" FOREIGN KEY ("account_id") REFERENCES "accounts"("id");--> statement-breakpoint
ALTER TABLE "invitations" ADD CONSTRAINT "invitations_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id");--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id");