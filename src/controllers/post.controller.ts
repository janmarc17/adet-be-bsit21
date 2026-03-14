import type { Context } from 'hono';
import pool from '../config/db';
import type { Post } from '../models/post.model';

export const getAllPosts = async (c: Context) => {
    try {
        const [rows] = await pool.query<Post[]>(
            'SELECT * FROM posts ORDER BY created_at DESC'
        );
        return c.json({ success: true, data: rows });
    } catch (error) {
        return c.json({ success: false, message: 'Failed to fetch posts' }, 500);
    }
};

export const getPostById = async (c: Context) => {
    try {
        const id = c.req.param('id');
        const [rows] = await pool.query<Post[]>(
            'SELECT * FROM posts WHERE post_id = ?',
            [id]
        );
        if (rows.length === 0) {
            return c.json({ success: false, message: 'Post not found' }, 404);
        }
        return c.json({ success: true, data: rows[0] });
    } catch (error) {
        return c.json({ success: false, message: 'Failed to fetch post' }, 500);
    }
};

export const createPost = async (c: Context) => {
    try {
        const body = await c.req.json();
        if (!body.title) {
            return c.json({ success: false, message: 'Title is required' }, 400);
        }
        const { title, description = '', status = 'Active' } = body;
        const [result] = await pool.query(
            'INSERT INTO posts (title, description, status) VALUES (?, ?, ?)',
            [title, description, status]
        );
        return c.json({ success: true, message: 'Post created successfully', data: result }, 201);
    } catch (error) {
        return c.json({ success: false, message: 'Failed to create post' }, 500);
    }
};

export const updatePost = async (c: Context) => {
    try {
        const id = c.req.param('id');
        const body = await c.req.json();

        const fields: string[] = [];
        const values: any[] = [];

        if (body.title !== undefined) {
            fields.push('title = ?');
            values.push(body.title);
        }
        if (body.description !== undefined) {
            fields.push('description = ?');
            values.push(body.description);
        }
        if (body.status !== undefined) {
            fields.push('status = ?');
            values.push(body.status);
        }
        if (fields.length === 0) {
            return c.json({ success: false, message: 'No fields provided to update' }, 400);
        }

        values.push(id);
        const [result] = await pool.query(
            `UPDATE posts SET ${fields.join(', ')} WHERE post_id = ?`,
            values
        );
        return c.json({ success: true, message: 'Post updated successfully', data: result });
    } catch (error) {
        return c.json({ success: false, message: 'Failed to update post' }, 500);
    }
};

export const deletePost = async (c: Context) => {
    try {
        const id = c.req.param('id');
        const [rows] = await pool.query<Post[]>(
            'SELECT * FROM posts WHERE post_id = ?',
            [id]
        );
        if (rows.length === 0) {
            return c.json({ success: false, message: 'Post not found' }, 404);
        }
        await pool.query('DELETE FROM posts WHERE post_id = ?', [id]);
        return c.json({ success: true, message: 'Post deleted successfully' });
    } catch (error) {
        return c.json({ success: false, message: 'Failed to delete post' }, 500);
    }
};