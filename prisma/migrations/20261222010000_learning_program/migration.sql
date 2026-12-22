-- Hızlı öğrenme programı: hataların aralıklı tekrarı, yazma bloğu, haftalık sınav.
-- Yalnızca ekleme yapar; mevcut veriler değişmez.

-- AlterTable
ALTER TABLE "Mistake" ADD COLUMN "reviewStage" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "Mistake" ADD COLUMN "reviewDue" DATETIME;
ALTER TABLE "Mistake" ADD COLUMN "reviewedAt" DATETIME;

-- CreateTable
CREATE TABLE "Writing" (
    "profileId" INTEGER NOT NULL,
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "date" TEXT NOT NULL,
    "level" TEXT NOT NULL,
    "task" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "result" TEXT NOT NULL,
    "score" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Writing_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "Profile" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "WeeklyTest" (
    "profileId" INTEGER NOT NULL,
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "date" TEXT NOT NULL,
    "questions" TEXT NOT NULL,
    "answers" TEXT,
    "score" INTEGER,
    "levelBefore" TEXT NOT NULL,
    "levelAfter" TEXT,
    "counted" BOOLEAN NOT NULL DEFAULT false,
    "finishedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "WeeklyTest_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "Profile" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "Writing_profileId_date_idx" ON "Writing"("profileId", "date");

-- CreateIndex
CREATE INDEX "WeeklyTest_profileId_createdAt_idx" ON "WeeklyTest"("profileId", "createdAt");
