import express from 'express';
import { upload } from '../configs/multer.js';
import { protect } from '../middlewares/auth.js';
import { addPost, getFeedPosts, LikePost } from '../controllers/postController.js';

const postRouter = express.Router()

postRouter.post('/add', upload.array('images', 4), protect, addPost)
post.Router.get('/feed', protect, getFeddPosts)
postRouter.post('/like', protect, likePost)

export default postRouter