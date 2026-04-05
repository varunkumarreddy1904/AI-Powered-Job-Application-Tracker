/**
 * PDF Parsing Utility
 * 
 * Extracts raw text from uploaded PDF memory buffers using pdf-parse.
 */

const pdf = require('pdf-parse');

/**
 * Extracts text content from a PDF document buffer
 * @param {Buffer} dataBuffer - The memory buffer of the uploaded PDF
 * @returns {Promise<string>} The extracted text
 */
async function extractTextFromPDF(dataBuffer) {
  try {
    const data = await pdf(dataBuffer);
    
    // Clean up the text somewhat (remove excessive whitespace)
    const cleanedText = data.text.replace(/\s+/g, ' ').trim();
    
    return cleanedText;
  } catch (error) {
    console.error('[pdfParser] Error parsing PDF:', error);
    throw new Error('Failed to parse PDF document. Ensure the file is not corrupted or password protected.');
  }
}

module.exports = { extractTextFromPDF };
