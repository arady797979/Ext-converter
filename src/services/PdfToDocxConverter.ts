import * as pdfjs from 'pdfjs-dist';
// @ts-ignore - Vite specific import
import pdfWorker from 'pdfjs-dist/build/pdf.worker.mjs?url';
import { Document, Packer, Paragraph, ImageRun, PageBreak } from 'docx';
import { IConverter, ConversionOptions, FileType } from './types';

// Set up pdfjs worker using Vite's URL import
pdfjs.GlobalWorkerOptions.workerSrc = pdfWorker;

export class PdfToDocxConverter implements IConverter {
  canHandle(file: File, targetFormat?: FileType): boolean {
    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    return isPdf && targetFormat === 'docx';
  }

  getOutputExtension(): string {
    return 'docx';
  }

  async convert(file: File, options?: ConversionOptions): Promise<Blob> {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;
    
    const sections = [];
    const totalPages = pdf.numPages;

    for (let i = 1; i <= totalPages; i++) {
      const page = await pdf.getPage(i);
      const viewport = page.getViewport({ scale: 2.0 });
      
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Failed to create canvas context');

      canvas.height = viewport.height;
      canvas.width = viewport.width;

      await page.render({
        canvasContext: context,
        viewport: viewport
      } as any).promise;

      const imgData = canvas.toDataURL('image/png');
      const base64Data = imgData.split(',')[1];
      const binaryData = Uint8Array.from(atob(base64Data), c => c.charCodeAt(0));

      sections.push({
        properties: {},
        children: [
          new Paragraph({
            children: [
              new ImageRun({
                data: binaryData,
                transformation: {
                  width: 600, // Roughly page width in points
                  height: (viewport.height / viewport.width) * 600,
                },
              } as any),
            ],
          }),
          ...(i < totalPages ? [new PageBreak()] : [])
        ],
      });

      if (options?.onProgress) {
        options.onProgress((i / totalPages) * 100);
      }
    }

    const doc = new Document({
      sections: sections
    });

    const blob = await Packer.toBlob(doc);
    return blob;
  }
}
