import { prisma } from '../db/client';
import { Client } from '@elastic/elasticsearch';

const esClient = new Client({
  node: process.env.ELASTICSEARCH_URL || 'http://localhost:9200',
});

export class SearchService {
  static async indexTrack(track: any) {
    if (!process.env.ELASTICSEARCH_URL) return;
    return esClient.index({
      index: 'tracks',
      id: track.id,
      document: {
        title: track.title,
        artistName: track.artistName,
        albumTitle: track.albumTitle,
        genre: track.genre,
        releaseDate: track.releaseDate,
        isExplicit: track.isExplicit,
        cover: track.cover || track.coverUrl,
      },
    });
  }

  static async searchTracks(query: string, genre?: string) {
    return prisma.track.findMany({
      where: { AND: [
        { OR: [{ title: { contains: query.trim(), mode: 'insensitive' } }, { artist: { name: { contains: query.trim(), mode: 'insensitive' } } }, { album: { title: { contains: query.trim(), mode: 'insensitive' } } }] },
        ...(genre ? [{ genre: { contains: genre, mode: 'insensitive' as const } }] : []),
      ] },
      include: { artist: true, album: true }, take: 100,
    });
  }

  static async indexArtist(artist: any) {
    if (!process.env.ELASTICSEARCH_URL) return;
    return esClient.index({
      index: 'artists',
      id: artist.id,
      document: {
        name: artist.name,
        bio: artist.bio,
        isVerified: artist.isVerified,
      },
    });
  }

  static async searchGlobal(query: string) {
    const [tracks, artists] = await Promise.all([
      this.searchTracks(query),
      prisma.artistProfile.findMany({ where: { name: { contains: query.trim(), mode: 'insensitive' } }, take: 20 }),
    ]);
    return [...tracks.map(t => ({ ...t, type: 'track' })), ...artists.map(a => ({ ...a, type: 'artist' }))];
  }

  static async getSuggestions(query: string) {
    return (await this.searchTracks(query)).slice(0, 5);
  }
}
