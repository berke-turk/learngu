-- Canlı konuşma: sohbetin türü. Yalnızca ekleme yapar; mevcut sohbetler "chat" sayılır.
ALTER TABLE "Conversation" ADD COLUMN "kind" TEXT NOT NULL DEFAULT 'chat';
