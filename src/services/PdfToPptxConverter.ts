import * as pdfjs from 'pdfjs-dist';
// @ts-ignore - Vite specific import
import pdfWorker from 'pdfjs-dist/build/pdf.worker.mjs?url';
import pptxgen from 'pptxgenjs';
import { IConverter, ConversionOptions, FileType } from './types';

// Set up pdfjs worker using Vite's URL import
pdfjs.GlobalWorkerOptions.workerSrc = pdfWorker;

export class PdfToPptxConverter implements IConverter {
  canHandle(file: File, targetFormat?: FileType): boolean {
    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    return isPdf && targetFormat === 'pptx';
  }

  getOutputExtension(): string {
    return 'pptx';
  }

  async convert(file: File, options?: ConversionOptions): Promise<Blob> {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;
    const pptx = new pptxgen();
    
    // Set presentation properties
    pptx.title = file.name.replace(/\.pdf$/i, '');
    pptx.author = 'SlideFlow';

    const totalPages = pdf.numPages;
    
    for (let i = 1; i <= totalPages; i++) {
      const page = await pdf.getPage(i);
      const viewport = page.getViewport({ scale: 2.0 }); // High quality extract
      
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
      
      // Add slide
      const slide = pptx.addSlide();
      
      // Set aspect ratio based on first page
      if (i === 1) {
        // Default is 10x5.625 inches (16:9)
        // We can layout images to fit the slide
      }

      slide.addImage({
        data: imgData,
        x: 0,
        y: 0,
        w: '100%',
        h: '100%',
        sizing: { type: 'contain', w: 10, h: 5.625 }
      });

      if (options?.onProgress) {
        options.onProgress((i / totalPages) * 100);
      }
    }

    const pptBlob = await pptx.write({ outputType: 'blob' }) as Blob;
    return pptBlob;
  }
}
