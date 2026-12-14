-- Ana dil (yapay zekâ açıklamalarının ve arayüzün dili). Var olan kurulum Türkçe başlamıştı.
ALTER TABLE "Profile" ADD COLUMN "nativeLanguage" TEXT;
UPDATE "Profile" SET "nativeLanguage" = 'tr';
