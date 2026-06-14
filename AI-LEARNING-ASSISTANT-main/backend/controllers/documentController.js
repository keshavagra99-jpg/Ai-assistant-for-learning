import Document from '../models/Document.js';
import { parsePDF } from '../utils/pdfParser.js';
import { chunkText } from '../utils/textChunker.js';
import fs from 'fs';

// @desc Upload a document PDF
// @route POST /api/documents
// @access Private
export const uploadDocument = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a PDF file.' });
    }

    const { title } = req.body;
    const documentTitle = title || req.file.originalname.replace(/\.pdf$/i, '');

    // Create a temporary document entry with processing status
    const document = await Document.create({
      userId: req.user._id,
      title: documentTitle,
      FileName: req.file.originalname,
      filePath: req.file.path,
      fileSize: req.file.size,
      status: 'processing'
    });

    // Run PDF parsing and chunking asynchronously so client doesn't time out
    // But since we want to handle failures gracefully, we run it and update DB status.
    // If it fails, status goes to 'error'.
    try {
      const extractedText = await parsePDF(req.file.path);
      const chunks = chunkText(extractedText);

      document.extractedText = extractedText;
      document.chunks = chunks;
      document.status = 'ready';
      await document.save();
    } catch (parseError) {
      console.error('Document parsing error:', parseError);
      document.status = 'error';
      await document.save();
    }

    res.status(201).json({
      success: true,
      message: 'Document uploaded and queued for processing.',
      document
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get all documents for active user
// @route GET /api/documents
// @access Private
export const getDocuments = async (req, res, next) => {
  try {
    const documents = await Document.find({ userId: req.user._id }).sort({ uploadDate: -1 });
    res.status(200).json({
      success: true,
      count: documents.length,
      documents
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get document by ID
// @route GET /api/documents/:id
// @access Private
export const getDocumentById = async (req, res, next) => {
  try {
    const document = await Document.findOne({ _id: req.params.id, userId: req.user._id });

    if (!document) {
      return res.status(404).json({ success: false, message: 'Document not found or unauthorized.' });
    }

    // Update lastAccessed timestamp
    document.lastAccessed = Date.now();
    await document.save();

    res.status(200).json({
      success: true,
      document
    });
  } catch (error) {
    next(error);
  }
};

// @desc Delete document
// @route DELETE /api/documents/:id
// @access Private
export const deleteDocument = async (req, res, next) => {
  try {
    const document = await Document.findOne({ _id: req.params.id, userId: req.user._id });

    if (!document) {
      return res.status(404).json({ success: false, message: 'Document not found or unauthorized.' });
    }

    // Try deleting physical file from disk
    if (fs.existsSync(document.filePath)) {
      fs.unlinkSync(document.filePath);
    }

    await Document.deleteOne({ _id: document._id });

    res.status(200).json({
      success: true,
      message: 'Document deleted successfully.'
    });
  } catch (error) {
    next(error);
  }
};
