/**
 * Splits text into overlapping chunks for AI prompt injection.
 * @param {string} text - Full text to split
 * @param {number} maxLength - Max character length per chunk
 * @param {number} overlap - Overlapping character length between chunks
 * @returns {Array<{content: string, chunkIndex: number, pageNumber: number}>} Array of text chunks
 */
export const chunkText = (text, maxLength = 1000, overlap = 150) => {
  if (!text || typeof text !== 'string') return [];
  
  const chunks = [];
  let start = 0;
  let chunkIndex = 0;
  
  while (start < text.length) {
    let end = start + maxLength;
    
    // If we are not at the end of the text, try to find a natural breaking point (newline or space)
    if (end < text.length) {
      const lastNewline = text.lastIndexOf('\n', end);
      if (lastNewline > start + maxLength * 0.7) {
        end = lastNewline + 1; // Break at newline if it's within the last 30% of the chunk
      } else {
        const lastSpace = text.lastIndexOf(' ', end);
        if (lastSpace > start + maxLength * 0.7) {
          end = lastSpace + 1; // Otherwise break at space
        }
      }
    }
    
    const content = text.substring(start, end).trim();
    if (content) {
      chunks.push({
        content,
        chunkIndex: chunkIndex++,
        pageNumber: 0
      });
    }
    
    // Move starting position by step size (length - overlap)
    const step = end - start;
    if (step <= overlap) {
      start += maxLength - overlap;
    } else {
      start += step - overlap;
    }
  }
  
  return chunks;
};
