import React, { useEffect, useRef, useState } from 'react';
import { ImageIcon, SendHorizonal } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import { useAuth } from '@clerk/react';
import { addMessage, fetchMessages, resetMessages } from '../features/messages/messagesSlice.js';
import api from '../api/axios.js';
import toast from 'react-hot-toast';

const ChatBox = () => {
    const { messages } = useSelector(state => state.messages);
    const { userId } = useParams();
    const { getToken, userId: currentUserId } = useAuth();
    const dispatch = useDispatch();
    const [text, setText] = useState('');
    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState('');
    const [sending, setSending] = useState(false);
    const messagesEndRef = useRef(null);
    const connections = useSelector(state => state.connections.connections);
    const user = connections.find(connection => connection._id === userId);

    useEffect(() => {
        let active = true;
        let request;
        getToken().then(token => {
            if (!active || !token) return;
            request = dispatch(fetchMessages({ token, userId }));
        }).catch(() => toast.error('Unable to load messages'));
        return () => {
            active = false;
            request?.abort();
            dispatch(resetMessages());
        };
    }, [userId, getToken, dispatch]);

    useEffect(() => {
        if (!image) { setPreview(''); return; }
        const url = URL.createObjectURL(image);
        setPreview(url);
        return () => URL.revokeObjectURL(url);
    }, [image]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const sendMessage = async () => {
        if ((!text.trim() && !image) || sending) return;
        setSending(true);
        try {
            const token = await getToken();
            if (!token) throw new Error('Please sign in');
            const formData = new FormData();
            formData.append('to_user_id', userId);
            formData.append('text', text);
            if (image) formData.append('image', image);
            const { data } = await api.post('/api/message/send', formData, {
                headers: { Authorization: 'Bearer ' + token }
            });
            if (!data.success) throw new Error(data.message || 'Unable to send');
            dispatch(addMessage(data.message));
            setText('');
            setImage(null);
        } catch {
            toast.error('Unable to send message');
        } finally {
            setSending(false);
        }
    };

    if (!user) return null;
    return (
        <div className='flex flex-col h-screen'>
            <div className='flex items-center gap-2 p-2 md:px-10 xl:pl-42 bg-gradient-to-r from-indigo-50 to-purple-50 border-b border-gray-300'>
                <img src={user.profile_picture} alt='' className='size-8 rounded-full' />
                <div>
                    <p className='font-medium'>{user.full_name}</p>
                    <p className='text-sm text-gray-500 -mt-1.5'>@{user.username}</p>
                </div>
            </div>
            <div className='p-5 md:px-10 h-full overflow-y-scroll'>
                <div className='space-y-4 max-w-4xl mx-auto'>
                    {[...messages].sort((a,b) => new Date(a.createdAt) - new Date(b.createdAt)).map(message => {
                        const senderId = typeof message.from_user_id === 'object'
                            ? message.from_user_id?._id : message.from_user_id;
                        const own = senderId === currentUserId;
                        return (
                            <div key={message._id} className={'flex flex-col ' + (own ? 'items-end' : 'items-start')}>
                                <div className='p-2 text-sm max-w-sm bg-white text-slate-700 rounded-lg shadow'>
                                    {message.message_type === 'image' && <img src={message.media_url} className='w-full max-w-sm rounded-lg mb-1' alt='' />}
                                    <p>{message.text}</p>
                                </div>
                            </div>
                        );
                    })}
                    <div ref={messagesEndRef} />
                </div>
            </div>
            <div className='px-4'>
                <div className='flex items-center gap-3 pl-5 p-1.5 bg-white w-full max-w-xl mx-auto border border-gray-200 shadow rounded-full mb-5'>
                    <input className='flex-1 outline-none text-slate-700' placeholder='Type a message...' onKeyDown={e => { if (e.key === 'Enter') void sendMessage(); }} onChange={e => setText(e.target.value)} value={text} />
                    <label htmlFor='image'>
                        {preview ? <img src={preview} alt='' className='h-8 rounded' /> : <ImageIcon className='size-7 text-gray-400 cursor-pointer' />}
                        <input type='file' id='image' accept='image/jpeg,image/png,image/webp,image/gif' hidden onChange={e => {
                            const file = e.target.files[0];
                            if (file?.size > 10 * 1024 * 1024) { toast.error('Image is too large'); return; }
                            setImage(file || null);
                        }} />
                    </label>
                    <button disabled={sending} onClick={sendMessage} className='bg-gradient-to-br from-indigo-500 to-purple-600 hover:from-indigo-700 hover:to-purple-800 active:scale-95 cursor-pointer text-white p-2 rounded'>
                        <SendHorizonal size={18} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ChatBox;
