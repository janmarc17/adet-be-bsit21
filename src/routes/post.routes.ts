import { Hono } from 'hono';
import {
    getAllPosts,
    getPostById,
    createPost,
    updatePost,
    deletePost,
} from '../controllers/post.controller';

const postRoutes = new Hono();

postRoutes.get('/',        getAllPosts);
postRoutes.get('/:id',    getPostById);
postRoutes.post('/',       createPost);
postRoutes.patch('/:id',   updatePost);
postRoutes.delete('/:id',  deletePost);

export default postRoutes;