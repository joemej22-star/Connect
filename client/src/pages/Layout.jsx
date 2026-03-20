import React, { useState } from 'react';
import Sidebar from '../components/Sidebar';
import {X, Menu} from 'lucide-react';
import {dummyUserData} from '../assets/assets/assets';
import Loading from '../components/Loading';
import { Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';


const Layout = () => {

    const user = useSelector((state)=>state.user.value)
    const [sidebarOpen, setsidebarOpen] = useState(false)

  return user ? (
    <div className='w-full flex h-screen'>
      <Sidebar sidebarOpen={sidebarOpen} setsidebarOpen={setsidebarOpen}/>
      <div className='flex-1 bg-slate-50'>
        <Outlet />
      </div>
      {
        sidebarOpen ?
        <X className='absolute top-3 right-3 p-2 z-50 bg-white rounded-md shadow w-10 h-10 text-gray-600 sm:hidden' onClick={()=> setsidebarOpen(false)}/>
        :
        <Menu className='absolute top-3 right-3 p-2 z-50 bg-white rounded-md shadow w-10 h-10 text-gray-600 sm:hidden' onClick={()=> setsidebarOpen(true)}/>
      }
    </div>
  ) : (
    <Loading />
  )
}

export default Layout