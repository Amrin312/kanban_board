import { Bell, CircleUser, NotebookPen } from 'lucide-react'
import React from 'react'

const Header = () => {
  return (
    <div className='flex justify-between bg-blue-950 text-white py-6 px-20 sticky top-0 z-50 shadow-sm'>
        <h1 className='flex gap-2 text-2xl items-center'><NotebookPen />Kanban Board</h1>

        <div className='flex items-center gap-10'>
            {/* <button className='bg-white text-blue-950 text-lg font-medium px-4 py-1 rounded cursor-pointer'>Add Column</button> */}
            <input type="text" className='px-2 py-1 border border-gray-300 rounded' placeholder='Search...' />

            <Bell />

            <div className='flex gap-1'>
                <CircleUser />
                <p>Admin</p>
            </div>
        </div>
    </div>
  )
}

export default Header