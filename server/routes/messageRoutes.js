import express from 'express';
import { getChatMessages, sendMessage, sseController } from '../controllers/messageController.js';
import { upload } from '../configs/multer.js';
import { protect } from '../middlewares/auth.js';

const messageRouter = express.Router();

// Identity comes from the validated Clerk session, not the URL.
messageRouter.get('/stream', protect, sseController);
// Keep the legacy URL, but only for its authenticated owner.
messageRouter.get('/:userId', protect, sseController);
messageRouter.post('/send', protect, upload.single('image'), sendMessage);
messageRouter.post('/get', protect, getChatMessages);

export default messageRouter;
