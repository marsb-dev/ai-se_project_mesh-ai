import { Router } from 'express';
import {
  deleteDocument,
  getDocuments,
  getDocumentById,
  uploadDocument,
} from '../controllers/documents.js';
import multer from 'multer';

const documentsRouter = Router();
const upload = multer({ dest: 'uploads/' });

documentsRouter.post('/', upload.single('file'), uploadDocument);
documentsRouter.get('/', getDocuments);
documentsRouter.get('/:id', getDocumentById);
documentsRouter.delete('/:id', deleteDocument);

export { documentsRouter };
