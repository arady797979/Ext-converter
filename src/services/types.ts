/**
 * Types and interfaces for the conversion system
 */

export interface ConversionOptions {
  quality?: number;
  targetFormat?: FileType;
  onProgress?: (progress: number) => void;
}

export interface IConverter {
  convert(file: File, options?: ConversionOptions): Promise<Blob>;
  canHandle(file: File, targetFormat?: FileType): boolean;
  getOutputExtension(): string;
}

export type FileType = 'pdf' | 'pptx' | 'docx' | 'image';

/**
 * Registry of converters to allow easy scaling to other formats
 */
export class ConverterRegistry {
  private static converters: IConverter[] = [];

  static register(converter: IConverter) {
    this.converters.push(converter);
  }

  static getConverter(file: File, targetFormat: FileType): IConverter | null {
    return this.converters.find(c => c.canHandle(file, targetFormat)) || null;
  }
}
