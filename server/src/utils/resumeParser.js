import { PDFParse } from 'pdf-parse';
import mammoth from 'mammoth';

export const ALLOWED_RESUME_MIMES = {
  PDF: 'application/pdf',
  DOCX: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
};

/**
 * Inspect actual binary magic bytes rather than trusting filename/extension.
 */
export function detectResumeFormat(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 8) {
    return null;
  }

  // PDF signature: %PDF-
  if (
    buffer[0] === 0x25 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x44 &&
    buffer[3] === 0x46 &&
    buffer[4] === 0x2d
  ) {
    return { mimeType: ALLOWED_RESUME_MIMES.PDF, ext: 'pdf' };
  }

  // DOCX (ZIP container) signature: PK\x03\x04
  if (
    buffer[0] === 0x50 &&
    buffer[1] === 0x4b &&
    buffer[2] === 0x03 &&
    buffer[3] === 0x04
  ) {
    return { mimeType: ALLOWED_RESUME_MIMES.DOCX, ext: 'docx' };
  }

  return null;
}

/**
 * Extract raw text from a validated PDF or DOCX buffer.
 * Never invents text; flags scanned PDFs as requiring OCR.
 */
export async function extractResumeText(buffer, mimeType) {
  if (mimeType === ALLOWED_RESUME_MIMES.PDF) {
    let parser;
    try {
      parser = new PDFParse({ data: buffer });
      const result = await parser.getText();
      const text = (result?.text || '').replace(/\u0000/g, '').trim();

      if (!text || text.length < 25) {
        return {
          status: 'ocr_required',
          text: '',
          error:
            'OCR required: scanned or image-only PDF contains no extractable text.',
        };
      }

      return { status: 'parsed', text, error: null };
    } catch {
      return {
        status: 'failed',
        text: '',
        error: 'Corrupted or unreadable PDF document.',
      };
    } finally {
      if (parser && typeof parser.destroy === 'function') {
        await parser.destroy().catch(() => {});
      }
    }
  }

  if (mimeType === ALLOWED_RESUME_MIMES.DOCX) {
    try {
      const result = await mammoth.extractRawText({ buffer });
      const text = (result?.value || '').replace(/\u0000/g, '').trim();

      if (!text || text.length < 20) {
        return {
          status: 'failed',
          text: '',
          error: 'DOCX document contains no extractable text.',
        };
      }

      return { status: 'parsed', text, error: null };
    } catch {
      return {
        status: 'failed',
        text: '',
        error: 'Corrupted or invalid DOCX document.',
      };
    }
  }

  return {
    status: 'failed',
    text: '',
    error: 'Unsupported file format. Only valid PDF and DOCX files are accepted.',
  };
}

/**
 * Deterministic fallback extraction for basic contact details directly present in text.
 */
export function extractBasicContactDetails(text = '') {
  const emailMatch = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const phoneMatch = text.match(
    /(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{2,4}\)?[\s.-]?)?\d{3,4}[\s.-]?\d{4}/
  );

  // Heuristic: first non-empty line without email/phone/url that looks like a person name
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length >= 2 && l.length <= 60);

  let fullName = null;
  for (const line of lines.slice(0, 6)) {
    if (
      !line.includes('@') &&
      !line.includes('http') &&
      !/\d{4}/.test(line) &&
      /^[A-Za-z][A-Za-z\s.'-]{1,50}$/.test(line)
    ) {
      fullName = line;
      break;
    }
  }

  return {
    fullName,
    email: emailMatch ? emailMatch[0].toLowerCase() : null,
    phone: phoneMatch ? phoneMatch[0].trim() : null,
  };
}
