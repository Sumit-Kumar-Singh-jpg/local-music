ALTER TABLE "ArtistProfile" DROP CONSTRAINT "ArtistProfile_userId_fkey";
ALTER TABLE "ArtistProfile" ALTER COLUMN "userId" DROP NOT NULL;
ALTER TABLE "ArtistProfile" ADD CONSTRAINT "ArtistProfile_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
