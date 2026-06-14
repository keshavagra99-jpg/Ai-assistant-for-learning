import express from 'express';
import { uploadDocument, getDocuments, getDocumentById, deleteDocument } from '../controllers/documentController.js';
import upload from '../config/multer.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect); // Protect all document routes

router.post('/', upload.single('file'), uploadDocument);
router.get('/', getDocuments);
router.get('/:id', getDocumentById);
router.delete('/:id', deleteDocument);

export default router;
