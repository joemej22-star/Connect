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
import { addMessage } from './features/messages/messagesSlice.js';

const App = () => {
    const { user } = useUser();
    const { getToken } = useAuth();
    const { pathname } = useLocation();
    const pathnameRef = useRef(pathname);

    const dispatch = useDispatch();

    useEffect(() => {
        const fetchData = async () => {
            if (user) {
                const token = await getToken();
                dispatch(fetchUser(token));
                dispatch(fetchConnections(token));
            }
        };
        fetchData();
    }, [user, getToken, dispatch]);

    useEffect(() => {
        pathnameRef.current = pathname;
    }, [pathname]);

    useEffect(() => {
        if (!user) return;

        const eventSource = new EventSource(import.meta.env.VITE_BASEURL + '/api/message/' + user.id);

        eventSource.onmessage = (event) => {
            const message = JSON.parse(event.data);
            if (pathnameRef.current === '/messages/' + message.from_user_id._id) {
                dispatch(addMessage(message));
            } else {
                toast.custom(() => <Notification message={message} />, { position: 'bottom-right' });
            }
        };

        return () => eventSource.close();
    }, [user, dispatch]);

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