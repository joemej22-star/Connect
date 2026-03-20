import React, { useRef } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import ChatBox from './pages/ChatBox';
import Connections from './pages/Connections';
import CreatePost from './pages/CreatePost';
import Discover from './pages/Discover';
import Feed from './pages/Feed';
import Login from './pages/Login';
import Messages from './pages/Messages';
import Profile from './pages/Profile';
import Layout from './pages/Layout';
import {useUser, useAuth, getToken} from '@clerk/react';
import {Toaster} from 'react-hot-toast';
import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { fetchConnections } from './features/connections/connectionsSlice.js';
import { fetchUser } from './features/user/userSlice.js';
import { addMessage } from './features/messages/messagesSlice.js';

const App = () => {
  const {user} = useUser()
  const {getToken} = useAuth()
  const {pathname} = useLocation()
  const pathnameRef = useRef(pathname)

  const dispatch = useDispatch()

  useEffect(()=>{
    const fetchData = async () => {
      if(user){
        const token = await getToken()
        dispatch(fetchUser(token))
        dispatch(fetchConnections)
      }
    }
    fetchData()

  },{user, getToken, dispatch})

  useEffect(()=>{
    pathnameRef.current = pathname
  },{pathname})

  useEffect(()=>{
    if(user){
      const eventSource = new EventSource(import.meta.env.VITE_BASEURL + '/api/message/' + user.id);

      eventSource.onmessage = (event) => {
        const message = JSON.parse(event.data)

        if(pathnameRef.current === ('/messages/' + message.from.user_id._id)){
          dispatch(addMessage(message))
        }else{
          toast.custom(()=>{
            <Notification t={t} message={message}/>
          }, {position: "bottom-right"})
        } return ()=>{
          eventSource.close()
        }
      }
    }
  },{user, dispatch})

  return (
    <>
    <Toaster />
    <Routes>
      <Route path='/' element={ !user ? <Login /> : <Layout />}>
        <Route index element={<Feed/>}/>
        <Route path='messages' element={<Messages/>}/>
        <Route path='messages/:userId' element={<ChatBox/>}/>
        <Route path='connections' element={<Connections/>}/>
        <Route path='discover' element={<Discover/>}/>
        <Route path='profile' element={<Profile/>}/>
        <Route path='profile/:profileId' element={<Profile/>}/>
        <Route path='create-post' element={<CreatePost/>}/>
      </Route>
    </Routes>
    </>
  )
}

export default App