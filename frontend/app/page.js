
'use client'
import Link from 'next/link'
import React from 'react'

const Page = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-4">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">
        Welcome to the Home Page
      </h1>
      <p className="text-gray-600 mb-6">
        This is Home page. Modify it later as per your requirements.
      </p>
      <Link 
        href="/login" 
        className="px-6 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition"
      >
        Login
      </Link>
    </div>
  )
}

export default Page
