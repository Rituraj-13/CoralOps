-- CreateTable
CREATE TABLE "evaluations" (
    "id" TEXT NOT NULL,
    "flag_key" TEXT NOT NULL,
    "service_key" TEXT NOT NULL,
    "environment" TEXT NOT NULL,
    "trigger_source" TEXT NOT NULL,
    "window_hours" INTEGER NOT NULL DEFAULT 6,
    "risk_score" INTEGER NOT NULL,
    "verdict" TEXT NOT NULL,
    "confidence" DECIMAL(4,3) NOT NULL,
    "summary" TEXT NOT NULL,
    "coral_sql" TEXT NOT NULL,
    "coral_execution_ms" INTEGER NOT NULL,
    "coral_cache_hit" BOOLEAN NOT NULL DEFAULT false,
    "evidence" JSONB NOT NULL,
    "timeline" JSONB,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "evaluations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "interventions" (
    "id" TEXT NOT NULL,
    "evaluation_id" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "dry_run" BOOLEAN NOT NULL DEFAULT true,
    "message" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "interventions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_log" (
    "id" TEXT NOT NULL,
    "evaluation_id" TEXT NOT NULL,
    "event_type" TEXT NOT NULL,
    "payload" JSONB NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_log_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "evaluations_service_key_idx" ON "evaluations"("service_key");

-- CreateIndex
CREATE INDEX "evaluations_flag_key_idx" ON "evaluations"("flag_key");

-- CreateIndex
CREATE INDEX "evaluations_created_at_idx" ON "evaluations"("created_at");

-- CreateIndex
CREATE INDEX "evaluations_verdict_idx" ON "evaluations"("verdict");

-- AddForeignKey
ALTER TABLE "interventions" ADD CONSTRAINT "interventions_evaluation_id_fkey" FOREIGN KEY ("evaluation_id") REFERENCES "evaluations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
