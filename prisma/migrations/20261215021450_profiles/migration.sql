-- Yerel profiller: bir bilgisayarda birden çok profil (ad + ana dil + hedef dil).
-- Mevcut öğrenme verisinin hepsi 1 numaralı profile (eski tek profil) taşınır.
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Profile" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL DEFAULT '',
    "avatar" TEXT NOT NULL DEFAULT '🙂',
    "nativeLanguage" TEXT,
    "targetLanguage" TEXT NOT NULL DEFAULT 'en',
    "cefrLevel" TEXT NOT NULL DEFAULT 'A2',
    "levelProgress" INTEGER NOT NULL DEFAULT 0,
    "dailyGoalMinutes" INTEGER NOT NULL DEFAULT 180,
    "streakDays" INTEGER NOT NULL DEFAULT 0,
    "lastStudyDate" DATETIME,
    "placementDone" BOOLEAN NOT NULL DEFAULT false,
    "placementAt" DATETIME,
    "placementResult" TEXT,
    "lastUsedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_Profile" ("cefrLevel", "createdAt", "dailyGoalMinutes", "id", "lastStudyDate", "levelProgress", "nativeLanguage", "placementAt", "placementDone", "placementResult", "streakDays", "updatedAt") SELECT "cefrLevel", "createdAt", "dailyGoalMinutes", "id", "lastStudyDate", "levelProgress", "nativeLanguage", "placementAt", "placementDone", "placementResult", "streakDays", "updatedAt" FROM "Profile";
DROP TABLE "Profile";
ALTER TABLE "new_Profile" RENAME TO "Profile";
-- Veri var ama profil satırı yoksa (olmaması gerekir) verinin sahibi olarak 1 numaralı profili oluştur
INSERT INTO "Profile" ("id", "updatedAt")
SELECT 1, CURRENT_TIMESTAMP
WHERE NOT EXISTS (SELECT 1 FROM "Profile" WHERE "id" = 1)
  AND (EXISTS (SELECT 1 FROM "Card") OR EXISTS (SELECT 1 FROM "Mistake") OR EXISTS (SELECT 1 FROM "StudySession")
       OR EXISTS (SELECT 1 FROM "Conversation") OR EXISTS (SELECT 1 FROM "Lesson") OR EXISTS (SELECT 1 FROM "Reading"));
CREATE TABLE "new_Card" (
    "profileId" INTEGER NOT NULL,
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "front" TEXT NOT NULL,
    "back" TEXT NOT NULL,
    "example" TEXT NOT NULL DEFAULT '',
    "exampleTr" TEXT,
    "emoji" TEXT,
    "source" TEXT NOT NULL,
    "due" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "stability" REAL NOT NULL DEFAULT 0,
    "difficulty" REAL NOT NULL DEFAULT 0,
    "elapsedDays" INTEGER NOT NULL DEFAULT 0,
    "scheduledDays" INTEGER NOT NULL DEFAULT 0,
    "learningSteps" INTEGER NOT NULL DEFAULT 0,
    "reps" INTEGER NOT NULL DEFAULT 0,
    "lapses" INTEGER NOT NULL DEFAULT 0,
    "state" INTEGER NOT NULL DEFAULT 0,
    "lastReview" DATETIME,
    "firstReviewedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Card_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "Profile" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_Card" ("profileId", "back", "createdAt", "difficulty", "due", "elapsedDays", "emoji", "example", "exampleTr", "firstReviewedAt", "front", "id", "lapses", "lastReview", "learningSteps", "reps", "scheduledDays", "source", "stability", "state") SELECT 1, "back", "createdAt", "difficulty", "due", "elapsedDays", "emoji", "example", "exampleTr", "firstReviewedAt", "front", "id", "lapses", "lastReview", "learningSteps", "reps", "scheduledDays", "source", "stability", "state" FROM "Card";
DROP TABLE "Card";
ALTER TABLE "new_Card" RENAME TO "Card";
CREATE INDEX "Card_profileId_due_idx" ON "Card"("profileId", "due");
CREATE UNIQUE INDEX "Card_profileId_front_key" ON "Card"("profileId", "front");
CREATE TABLE "new_Conversation" (
    "profileId" INTEGER NOT NULL,
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "scenario" TEXT NOT NULL,
    "messages" TEXT NOT NULL DEFAULT '[]',
    "score" INTEGER,
    "feedbackSummary" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Conversation_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "Profile" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_Conversation" ("profileId", "createdAt", "feedbackSummary", "id", "messages", "scenario", "score", "updatedAt") SELECT 1, "createdAt", "feedbackSummary", "id", "messages", "scenario", "score", "updatedAt" FROM "Conversation";
DROP TABLE "Conversation";
ALTER TABLE "new_Conversation" RENAME TO "Conversation";
CREATE TABLE "new_Lesson" (
    "profileId" INTEGER NOT NULL,
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "date" TEXT NOT NULL,
    "topic" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "score" INTEGER,
    "aiCallId" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Lesson_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "Profile" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_Lesson" ("profileId", "aiCallId", "content", "createdAt", "date", "id", "score", "topic") SELECT 1, "aiCallId", "content", "createdAt", "date", "id", "score", "topic" FROM "Lesson";
DROP TABLE "Lesson";
ALTER TABLE "new_Lesson" RENAME TO "Lesson";
CREATE INDEX "Lesson_profileId_date_idx" ON "Lesson"("profileId", "date");
CREATE TABLE "new_Mistake" (
    "profileId" INTEGER NOT NULL,
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "original" TEXT NOT NULL,
    "corrected" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "explanationTr" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "flaggedWrong" BOOLEAN NOT NULL DEFAULT false,
    "conversationId" INTEGER,
    "aiCallId" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Mistake_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "Profile" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_Mistake" ("profileId", "aiCallId", "conversationId", "corrected", "createdAt", "explanationTr", "flaggedWrong", "id", "original", "source", "type") SELECT 1, "aiCallId", "conversationId", "corrected", "createdAt", "explanationTr", "flaggedWrong", "id", "original", "source", "type" FROM "Mistake";
DROP TABLE "Mistake";
ALTER TABLE "new_Mistake" RENAME TO "Mistake";
CREATE INDEX "Mistake_profileId_type_createdAt_idx" ON "Mistake"("profileId", "type", "createdAt");
CREATE TABLE "new_Reading" (
    "profileId" INTEGER NOT NULL,
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "date" TEXT NOT NULL,
    "level" TEXT NOT NULL,
    "topic" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "score" INTEGER,
    "aiCallId" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Reading_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "Profile" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_Reading" ("profileId", "aiCallId", "content", "createdAt", "date", "id", "level", "score", "topic") SELECT 1, "aiCallId", "content", "createdAt", "date", "id", "level", "score", "topic" FROM "Reading";
DROP TABLE "Reading";
ALTER TABLE "new_Reading" RENAME TO "Reading";
CREATE INDEX "Reading_profileId_date_idx" ON "Reading"("profileId", "date");
CREATE TABLE "new_StudySession" (
    "profileId" INTEGER NOT NULL,
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "date" TEXT NOT NULL,
    "block" TEXT NOT NULL,
    "minutes" INTEGER NOT NULL DEFAULT 0,
    "completed" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "StudySession_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "Profile" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_StudySession" ("profileId", "block", "completed", "createdAt", "date", "id", "minutes") SELECT 1, "block", "completed", "createdAt", "date", "id", "minutes" FROM "StudySession";
DROP TABLE "StudySession";
ALTER TABLE "new_StudySession" RENAME TO "StudySession";
CREATE INDEX "StudySession_profileId_date_idx" ON "StudySession"("profileId", "date");
CREATE UNIQUE INDEX "StudySession_profileId_date_block_key" ON "StudySession"("profileId", "date", "block");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
