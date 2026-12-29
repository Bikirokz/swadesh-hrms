import { Inject, Injectable } from '@nestjs/common';
import {
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { AppConfigService } from '../config/app-config.service.js';

@Injectable()
export class S3StorageService {
  private readonly client: S3Client;
  private readonly bucket: string;

  constructor(@Inject(AppConfigService) config: AppConfigService) {
    this.bucket = config.s3.bucket;
    this.client = new S3Client({
      endpoint: config.s3.endpoint,
      region: config.s3.region,
      forcePathStyle: config.s3.forcePathStyle,
      credentials: {
        accessKeyId: config.s3.accessKey,
        secretAccessKey: config.s3.secretKey,
      },
    });
  }

  async putPrivateObject(params: {
    key: string;
    body: Buffer;
    contentType: string;
  }): Promise<void> {
    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: params.key,
        Body: params.body,
        ContentType: params.contentType,
        ServerSideEncryption: 'AES256',
      }),
    );
  }

  async getSignedDownloadUrl(params: {
    key: string;
    expiresInSeconds: number;
    disposition: 'inline' | 'attachment';
    filename: string;
  }): Promise<{ url: string; expiresIn: number }> {
    const ttl = Math.min(300, Math.max(1, Math.floor(params.expiresInSeconds)));
    const safeName = params.filename.replace(/["\r\n]/g, '_');
    const command = new GetObjectCommand({
      Bucket: this.bucket,
      Key: params.key,
      ResponseContentDisposition: `${params.disposition}; filename="${safeName}"`,
    });
    const url = await getSignedUrl(this.client, command, { expiresIn: ttl });
    return { url, expiresIn: ttl };
  }
}
