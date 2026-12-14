-- AlterTable
ALTER TABLE "Lesson" ADD COLUMN "aiCallId" INTEGER;

-- AlterTable
ALTER TABLE "Mistake" ADD COLUMN "aiCallId" INTEGER;

-- CreateTable
CREATE TABLE "AiCall" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "task" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "system" TEXT NOT NULL DEFAULT '',
    "history" TEXT NOT NULL DEFAULT '[]',
    "prompt" TEXT NOT NULL,
    "output" TEXT,
    "error" TEXT,
    "latencyMs" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "AiLabel" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "callId" INTEGER NOT NULL,
    "verdict" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "corrected" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "AiLabel_callId_fkey" FOREIGN KEY ("callId") REFERENCES "AiCall" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "AiCall_task_createdAt_idx" ON "AiCall"("task", "createdAt");

-- CreateIndex
CREATE INDEX "AiLabel_source_verdict_idx" ON "AiLabel"("source", "verdict");

-- CreateIndex
CREATE UNIQUE INDEX "AiLabel_callId_source_reason_key" ON "AiLabel"("callId", "source", "reason");
