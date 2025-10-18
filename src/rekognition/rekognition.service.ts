import { Injectable } from '@nestjs/common';
import { RekognitionClient, IndexFacesCommand, SearchFacesByImageCommand } from '@aws-sdk/client-rekognition';

@Injectable()
export class RekognitionService {
  private client: RekognitionClient | null = null;
  private collectionId = process.env.REKOGNITION_COLLECTION_ID;

  constructor() {
    if (process.env.USE_AWS_REKOGNITION === 'true') {
      this.client = new RekognitionClient({ region: process.env.AWS_REGION });
    }
  }

  async indexFace(buffer: Buffer, externalImageId: string) {
    if (!this.client) throw new Error('Rekognition não configurado');
    const cmd = new IndexFacesCommand({ CollectionId: this.collectionId, Image: { Bytes: buffer }, ExternalImageId: externalImageId, DetectionAttributes: [] });
    const resp = await this.client.send(cmd);
    const faceRecord = resp.FaceRecords && resp.FaceRecords[0];
    return faceRecord?.Face?.FaceId ?? null;
  }

  async searchFace(buffer: Buffer, threshold = 85) {
    if (!this.client) throw new Error('Rekognition não configurado');
    const cmd = new SearchFacesByImageCommand({ CollectionId: this.collectionId, Image: { Bytes: buffer }, FaceMatchThreshold: threshold, MaxFaces: 1 });
    const resp = await this.client.send(cmd);
    const match = resp.FaceMatches && resp.FaceMatches[0];
    return match ? { similarity: match.Similarity, faceId: match.Face.FaceId, externalImageId: match.Face.ExternalImageId } : null;
  }
}
