import fs from 'fs/promises';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { PDFParse } = require('pdf-parse');

/**
 * Parses a PDF file and extracts its text contents.
 * @param {string} filePath - Absolute path to the PDF file
 * @returns {Promise<string>} Parsed text content of the PDF
 */
export const parsePDF = async (filePath) => {
  try {
    const fileBuffer = await fs.readFile(filePath);
    const parser = new PDFParse({ data: fileBuffer });
    const result = await parser.getText();
    return result.text || '';
  } catch (error) {
    console.error('Error parsing PDF:', error);
    throw new Error(`Failed to parse PDF file: ${error.message}`);
  }
};
