export interface FileStorage {
  save(filename: string, buffer: Buffer, mimeType: string): Promise<string>;
  delete(path: string): Promise<void>;
  getUrl(path: string): string;
}

class LocalStorage implements FileStorage {
  save(_filename: string, _buffer: Buffer, _mimeType: string): Promise<string> {
    return Promise.resolve("");
  }

  delete(_path: string): Promise<void> {
    return Promise.resolve();
  }

  getUrl(_path: string): string {
    return "";
  }
}

class S3Storage implements FileStorage {
  private s3: any = null;

  private async getClient() {
    if (!this.s3) {
      const { S3Client, PutObjectCommand, DeleteObjectCommand } = await import("@aws-sdk/client-s3");
      this.s3 = new S3Client({
        endpoint: process.env.S3_ENDPOINT,
        region: process.env.S3_REGION ?? "auto",
        credentials: {
          accessKeyId: process.env.S3_ACCESS_KEY!,
          secretAccessKey: process.env.S3_SECRET_KEY!,
        },
        forcePathStyle: true,
      });
    }
    return this.s3;
  }

  private get bucket() {
    return process.env.S3_BUCKET ?? "study-quests-uploads";
  }

  async save(filename: string, buffer: Buffer, mimeType: string): Promise<string> {
    const { PutObjectCommand } = await import("@aws-sdk/client-s3");
    const client = await this.getClient();
    const key = `uploads/${Date.now()}_${filename}`;
    await client.send(new PutObjectCommand({
      Bucket: this.bucket,
      Key: key,
      Body: buffer,
      ContentType: mimeType,
    }));
    return key;
  }

  async delete(path: string): Promise<void> {
    const { DeleteObjectCommand } = await import("@aws-sdk/client-s3");
    const client = await this.getClient();
    await client.send(new DeleteObjectCommand({ Bucket: this.bucket, Key: path }));
  }

  getUrl(path: string): string {
    const endpoint = process.env.S3_ENDPOINT ?? "";
    return `${endpoint}/${this.bucket}/${path}`;
  }
}

const useS3 = !!(process.env.S3_ACCESS_KEY && process.env.S3_ENDPOINT);

export const fileStorage: FileStorage = useS3 ? new S3Storage() : new LocalStorage();
