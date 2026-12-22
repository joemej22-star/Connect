import React, { useRef, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { useUser, useAuth } from '@clerk/react';
import { Toaster, toast } from 'react-hot-toast';
import { useDispatch } from 'react-redux';

import ChatBox from './pages/ChatBox.jsx';
import Connections from './pages/Connections.jsx';
import CreatePost from './pages/CreatePost.jsx';
import Discover from './pages/Discover.jsx';
import Feed from './pages/Feed.jsx';
import Login from './pages/Login.jsx';
import Messages from './pages/Messages.jsx';
import Profile from './pages/Profile.jsx';
import Layout from './pages/Layout.jsx';
import Notification from './components/Notification.jsx';

import { fetchConnections } from './features/connections/connectionsSlice.js';
import { fetchUser } from './features/user/userSlice.js';
import { addMessage, fetchMessages } from './features/messages/messagesSlice.js';
import { subscribeToMessages } from './api/messageStream.js';

const App = () => {
    const { user } = useUser();
    const { getToken } = useAuth();
    const { pathname } = useLocation();
    const pathnameRef = useRef(pathname);
    const dispatch = useDispatch();
    const userId = user?.id;

    useEffect(() => {
        let active = true;
        if (userId) {
            getToken().then(token => {
                if (!active || !token) return;
                dispatch(fetchUser(token));
                dispatch(fetchConnections(token));
            }).catch(() => {});
        }
        return () => { active = false; };
    }, [userId, getToken, dispatch]);

    useEffect(() => {
        pathnameRef.current = pathname;
    }, [pathname]);

    useEffect(() => {
        if (!userId) return;
        const controller = new AbortController();

        void subscribeToMessages({
            getToken,
            signal: controller.signal,
            baseUrl: import.meta.env.VITE_BASEURL,
            onMessage: message => {
                if (message.to_user_id !== userId) return;
                const sender = message.from_user_id;
                const senderId = typeof sender === 'string' ? sender : sender?._id;
                if (!senderId) return;
                if (pathnameRef.current === '/messages/' + senderId) {
                    dispatch(addMessage(message));
                } else {
                    toast.custom(t => <Notification t={t} message={message} />, { position: 'bottom-right' });
                }
            },
            onReconnect: token => {
                const match = pathnameRef.current.match(/^\/messages\/([^/]+)$/);
                if (match) dispatch(fetchMessages({ token, userId: match[1] }));
            }
        });

        return () => controller.abort();
    }, [userId, getToken, dispatch]);

    return (
        <>
            <Toaster />
            <Routes>
                <Route path='/' element={!user ? <Login /> : <Layout />}>
                    <Route index element={<Feed />} />
                    <Route path='messages' element={<Messages />} />
                    <Route path='messages/:userId' element={<ChatBox />} />
                    <Route path='connections' element={<Connections />} />
                    <Route path='discover' element={<Discover />} />
                    <Route path='profile' element={<Profile />} />
                    <Route path='profile/:profileId' element={<Profile />} />
                    <Route path='create-post' element={<CreatePost />} />
                </Route>
            </Routes>
        </>
    );
};

export default App;
