import { Storage } from '@google-cloud/storage';
import { config } from '../config/environment';
import sharp from 'sharp';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import mimeTypes from 'mime-types';

export interface UploadResult {
  url: string;
  filename: string;
  size: number;
  mimeType: string;
}

export interface ImageProcessingOptions {
  width?: number;
  height?: number;
  quality?: number;
  format?: 'jpeg' | 'png' | 'webp';
}

export class StorageService {
  private storage?: Storage;
  private bucket?: any;

  constructor() {
    // Only initialize GCP if credentials are available
    console.log('🔧 StorageService: Initializing with config:', {
      projectId: config.gcp.projectId,
      storageBucket: config.gcp.storageBucket,
      keyFilename: config.gcp.keyFilename,
    });
    
    if (config.gcp.keyFilename || process.env.GOOGLE_APPLICATION_CREDENTIALS) {
      try {
        this.storage = new Storage({
          projectId: config.gcp.projectId,
          keyFilename: config.gcp.keyFilename,
        });
        this.bucket = this.storage.bucket(config.gcp.storageBucket);
        console.log('✅ StorageService: GCP Storage initialized successfully');
      } catch (error) {
        console.error('❌ StorageService: Failed to initialize GCP Storage:', error);
      }
    } else {
      console.warn('⚠️ StorageService: No GCP credentials found');
    }
  }

  /**
   * Upload a file to Google Cloud Storage
   */
  async uploadFile(
    buffer: Buffer,
    originalName: string,
    folder: string = 'styles',
    options?: ImageProcessingOptions
  ): Promise<UploadResult> {
    console.log('🔧 StorageService: uploadFile called with:', {
      bufferSize: buffer.length,
      originalName,
      folder,
      options
    });
    
    if (!this.storage || !this.bucket) {
      console.error('❌ StorageService: Storage or bucket not initialized');
      throw new Error('GCP Storage not initialized. Please configure GOOGLE_APPLICATION_CREDENTIALS.');
    }
    
    try {
      // Generate unique filename
      const fileExtension = path.extname(originalName);
      const baseName = path.basename(originalName, fileExtension);
      const uniqueFilename = `${baseName}-${uuidv4()}${fileExtension}`;
      const filePath = `${folder}/${uniqueFilename}`;

      // Process image if options provided
      let processedBuffer = buffer;
      let mimeType = mimeTypes.lookup(originalName) || 'application/octet-stream';

      if (options && this.isImage(originalName)) {
        const result = await this.processImage(buffer, options);
        processedBuffer = result.buffer;
        mimeType = result.mimeType;
      }

      // Upload to GCS
      const file = this.bucket.file(filePath);
      
      await file.save(processedBuffer, {
        metadata: {
          contentType: mimeType,
          cacheControl: 'public, max-age=31536000', // 1 year cache
        },
        // Removed public: true to work with uniform bucket-level access
      });

      // Get public URL
      const publicUrl = `https://storage.googleapis.com/${config.gcp.storageBucket}/${filePath}`;

      return {
        url: publicUrl,
        filename: uniqueFilename,
        size: processedBuffer.length,
        mimeType,
      };
    } catch (error) {
      console.error('Error uploading file to GCS:', error);
      throw new Error(`Failed to upload file: ${error}`);
    }
  }

  /**
   * Delete a file from Google Cloud Storage
   */
  async deleteFile(filePath: string): Promise<void> {
    try {
      const file = this.bucket.file(filePath);
      await file.delete();
      console.log(`File ${filePath} deleted successfully`);
    } catch (error) {
      console.error('Error deleting file from GCS:', error);
      throw new Error(`Failed to delete file: ${error}`);
    }
  }

  /**
   * Get file metadata
   */
  async getFileMetadata(filePath: string): Promise<any> {
    try {
      const file = this.bucket.file(filePath);
      const [metadata] = await file.getMetadata();
      return metadata;
    } catch (error) {
      console.error('Error getting file metadata:', error);
      throw new Error(`Failed to get file metadata: ${error}`);
    }
  }

  /**
   * Generate signed URL for temporary access
   */
  async generateSignedUrl(filePath: string, expiresIn: number = 3600): Promise<string> {
    try {
      const file = this.bucket.file(filePath);
      const [signedUrl] = await file.getSignedUrl({
        action: 'read',
        expires: Date.now() + expiresIn * 1000,
      });
      return signedUrl;
    } catch (error) {
      console.error('Error generating signed URL:', error);
      throw new Error(`Failed to generate signed URL: ${error}`);
    }
  }

  /**
   * Process image with Sharp
   */
  private async processImage(
    buffer: Buffer,
    options: ImageProcessingOptions
  ): Promise<{ buffer: Buffer; mimeType: string }> {
    try {
      let sharpInstance = sharp(buffer);

      // Resize if dimensions provided
      if (options.width || options.height) {
        sharpInstance = sharpInstance.resize(options.width, options.height, {
          fit: 'inside',
          withoutEnlargement: true,
        });
      }

      // Set format and quality
      const format = options.format || 'jpeg';
      const quality = options.quality || 85;

      switch (format) {
        case 'jpeg':
          sharpInstance = sharpInstance.jpeg({ quality });
          break;
        case 'png':
          sharpInstance = sharpInstance.png({ quality });
          break;
        case 'webp':
          sharpInstance = sharpInstance.webp({ quality });
          break;
      }

      const processedBuffer = await sharpInstance.toBuffer();
      const mimeType = `image/${format}`;

      return { buffer: processedBuffer, mimeType };
    } catch (error) {
      console.error('Error processing image:', error);
      throw new Error(`Failed to process image: ${error}`);
    }
  }

  /**
   * Check if file is an image
   */
  private isImage(filename: string): boolean {
    const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp'];
    const extension = path.extname(filename).toLowerCase();
    return imageExtensions.includes(extension);
  }

  /**
   * Upload multiple files
   */
  async uploadMultipleFiles(
    files: Array<{ buffer: Buffer; originalName: string }>,
    folder: string = 'styles',
    options?: ImageProcessingOptions
  ): Promise<UploadResult[]> {
    const uploadPromises = files.map(file =>
      this.uploadFile(file.buffer, file.originalName, folder, options)
    );

    return Promise.all(uploadPromises);
  }

  /**
   * Create different image sizes (thumbnail, medium, large)
   */
  async createImageVariants(
    buffer: Buffer,
    originalName: string,
    folder: string = 'styles'
  ): Promise<{ thumbnail: UploadResult; medium: UploadResult; large: UploadResult }> {
    const variants = await Promise.all([
      this.uploadFile(buffer, `thumb_${originalName}`, folder, { width: 150, height: 150, quality: 80 }),
      this.uploadFile(buffer, `medium_${originalName}`, folder, { width: 500, height: 500, quality: 85 }),
      this.uploadFile(buffer, `large_${originalName}`, folder, { width: 1200, height: 1200, quality: 90 }),
    ]);

    return {
      thumbnail: variants[0],
      medium: variants[1],
      large: variants[2],
    };
  }

  /**
   * Health check for storage service
   */
  async healthCheck(): Promise<{ status: string; message: string }> {
    try {
      // Check if GCP is initialized
      if (!this.storage || !this.bucket) {
        return {
          status: 'warning',
          message: 'GCP Storage not configured - image uploads will be disabled'
        };
      }

      // Try to access the bucket
      const [exists] = await this.bucket.exists();
      
      if (!exists) {
        return {
          status: 'error',
          message: `Bucket ${config.gcp.storageBucket} does not exist`
        };
      }

      return {
        status: 'healthy',
        message: `Connected to GCS bucket: ${config.gcp.storageBucket}`
      };
    } catch (error) {
      return {
        status: 'error',
        message: `GCS health check failed: ${error}`
      };
    }
  }
}

// Singleton instance
export const storageService = new StorageService();
