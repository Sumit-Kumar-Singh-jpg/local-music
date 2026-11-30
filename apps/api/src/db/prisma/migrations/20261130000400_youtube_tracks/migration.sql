ALTER TABLE "Track" ADD COLUMN "youtubeId" TEXT;
CREATE UNIQUE INDEX "Track_youtubeId_key" ON "Track"("youtubeId");
ALTER TABLE "IngestionTask" ADD COLUMN "userId" TEXT;
ALTER TABLE "IngestionTask" ADD COLUMN "trackId" TEXT;
