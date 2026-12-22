import imagekit from '../configs/ImageKit.js';
import fs from 'node:fs/promises';
import Message from '../Models/Message.js';
import { openMessageStream, publishMessage } from '../services/messageStreams.js';

const profileFields = '_id full_name username profile_picture';
const validId = value => typeof value === 'string' && value.trim().length > 0 && value.length <= 128;

export const sseController = openMessageStream;

export const sendMessage = async (req, res) => {
    const image = req.file;
    try {
        const userId = req.messageAuth?.userId;
        const to_user_id = req.body?.to_user_id;
        const rawText = req.body?.text ?? '';
        if (!userId) return res.status(401).json({ success: false, message: 'Not authenticated' });
        if (!validId(to_user_id) || typeof rawText !== 'string' || rawText.length > 5000) {
            return res.status(400).json({ success: false, message: 'Invalid recipient or message' });
        }

        const text = rawText.trim();
        if (!text && !image) {
            return res.status(400).json({ success: false, message: 'Message cannot be empty' });
        }

        let media_url = '';
        const message_type = image ? 'image' : 'text';

        if (image) {
            if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(image.mimetype) ||
                image.size > 10 * 1024 * 1024) {
                return res.status(400).json({ success: false, message: 'Unsupported image or image too large' });
            }
            const fileBuffer = await fs.readFile(image.path);
            const response = await imagekit.upload({
                file: fileBuffer,
                fileName: image.originalname
            });
            media_url = imagekit.url({
                path: response.filePath,
                transformation: [
                    { quality: 'auto' },
                    { format: 'webp' },
                    { width: '1280' }
                ]
            });
        }

        const message = await Message.create({
            from_user_id: userId,
            to_user_id,
            text,
            message_type,
            media_url
        });

        // A notification failure must not undo a successful database write.
        try {
            const populated = await Message.findById(message._id)
                .populate('from_user_id', profileFields)
                .lean();
            if (populated) publishMessage(to_user_id, populated);
        } catch {
            console.warn('[Connect] Message saved, live delivery unavailable.');
        }

        return res.json({ success: true, message });
    } catch {
        console.error('[Connect] Message send failed.');
        return res.status(500).json({ success: false, message: 'Could not send message' });
    } finally {
        if (image?.path) await fs.unlink(image.path).catch(() => {});
    }
};

export const getChatMessages = async (req, res) => {
    try {
        const userId = req.messageAuth?.userId;
        const to_user_id = req.body?.to_user_id;
        if (!userId) return res.status(401).json({ success: false, message: 'Not authenticated' });
        if (!validId(to_user_id)) return res.status(400).json({ success: false, message: 'Invalid recipient' });

        const messages = await Message.find({
            $or: [
                { from_user_id: userId, to_user_id },
                { from_user_id: to_user_id, to_user_id: userId }
            ]
        }).sort({ createdAt: 1 });

        await Message.updateMany({
            from_user_id: to_user_id,
            to_user_id: userId,
            seen: false
        }, { seen: true });

        return res.json({ success: true, messages });
    } catch {
        console.error('[Connect] Chat history unavailable.');
        return res.status(500).json({ success: false, message: 'Could not retrieve messages' });
    }
};

export const getUserRecentMessages = async (req, res) => {
    try {
        const userId = req.messageAuth?.userId;
        if (!userId) return res.status(401).json({ success: false, message: 'Not authenticated' });

        const messages = await Message.find({ to_user_id: userId })
            .populate('from_user_id to_user_id', profileFields)
            .sort({ createdAt: -1 });
        return res.json({ success: true, messages });
    } catch {
        console.error('[Connect] Recent messages unavailable.');
        return res.status(500).json({ success: false, message: 'Could not retrieve recent messages' });
    }
};
