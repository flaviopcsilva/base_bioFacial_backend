import { Injectable } from '@nestjs/common';
import * as B2 from 'backblaze-b2';
import * as crypto from 'crypto';

@Injectable()
export class BackblazeService {
  private b2: any;
  private bucketId = process.env.B2_BUCKET_ID;

  constructor() {
    this.b2 = new B2({ applicationKeyId: process.env.B2_APPLICATION_KEY_ID, applicationKey: process.env.B2_APPLICATION_KEY });
  }

  private async ensureAuth() {
    await this.b2.authorize();
  }

  async uploadBuffer(buffer: Buffer, originalName: string, mime?: string) {
    await this.ensureAuth();
    const uploadUrlResp = await this.b2.getUploadUrl({ bucketId: this.bucketId });
    const uploadUrl = uploadUrlResp.data.uploadUrl;
    const uploadAuthToken = uploadUrlResp.data.authorizationToken;

    const ext = originalName.includes('.') ? originalName.split('.').pop() : '';
    const filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext ? '.'+ext : ''}`;

    const uploadResp = await this.b2.uploadFile({ uploadUrl, uploadAuthToken, filename, data: buffer, mime: mime || '' });
    return { fileId: uploadResp.data.fileId, fileName: uploadResp.data.fileName, bucketId: uploadResp.data.bucketId };
  }
}
