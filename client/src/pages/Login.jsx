import React from 'react'
import { assets } from '../assets/assets/assets'
import { Star } from 'lucide-react'
import { SignIn } from '@clerk/react'

const Login = () => {
  return (
    <div className='min-h-screen grid md:grid-cols-2 relative'>
    {/* Background image */}
    <img src={assets.bgImage} alt='' className='absolute top-0 left-0 -z-10 w-full h-full object-cover'/>

    {/* Left side: Branding */}
    <div className='flex-1 flex flex-col justify-center items-start gap-6 p-6 md:p-10 lg:px-32'>
      <img src={assets.logo} alt='' className='h-10 md:h-15'/>
      <div>
        <div className='flex items-center gap-3 mb-4'>
          <img src={assets.group_users} alt="" className='h-10 md:h-12'/>
          <div>
            <div className='flex'>
              {Array(5).fill(0).map((_, i)=>(<Star key={i} className='w-4 h-4 md:w-5 md:h-5 text-transparent fill-amber-500'/>))}
              </div>
              <p>Used by 100k Users Worldwide</p>
            </div>
            </div>
            <h1 className='text-3xl md:text-6xl md:pb-2 font-bold bg-gradient-to-r from-indigo-950 to-indigo-800 bg-clip-text text-transparent md:max-w-full'>
              More than just Professionals
            </h1>
            <p className='text-xl md:text-4xl text-indigo-900 max-w-100 md:max-w-full'>
              connect with your colleagues on pingup.
            </p>
          </div>
          <span className='md:h-10'></span>
          {/* Right side: Login Form */}
          <div className='md:absolute md:pl-200 flex-1 flex items-center justify-center p-6'>
            <SignIn />
          </div>
        </div>
      </div>
  )
}

export default Login