
// We can also add image of each Stock. 

'use client'
import React, { useState } from 'react'
import Sidebar from '../../components/Sidebar'

const Page = () => {
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [quantity, setQuantity] = useState('')

  const handleAddStock = async () => {

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_BACKENDPATH}/api/storeStock`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, price, quantity }),
        credentials: 'include',
      })

      if (!res.ok) {
        throw new Error('Failed to store stock')
      }

      const data = await res.json()
      console.log('Stock stored successfully:', data)

      setName('')
      setPrice('')
      setQuantity('')

      alert('Stock Stored successfully');

    } catch (err) {
      console.error('Error storing stock:', err)
    }
  }


  const handleLogout = async () => {
    const confirmLogout = confirm('Do you want to logout?')
    if (!confirmLogout) return

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_BACKENDPATH}/api/logout`, {
        credentials: 'include',
      })
      if (res.ok) window.location.reload()
    } catch (err) {
      console.error('Logout failed:', err)
    }
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-gray-100">
      <Sidebar handleLogout={handleLogout} />

      <main className="flex-1 flex items-center justify-center p-8">
        <div className="bg-white shadow-lg rounded-xl p-8 w-full max-w-md">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">Add New Stock / Product</h2>

          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault() // Prevent page reload
              handleAddStock()
            }}
          >
            <div>
              <label className="block text-gray-700 font-medium mb-1">Product Name</label>
              <input
                type="text"
                placeholder="Enter product name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
              />
            </div>

            <div>
              <label className="block text-gray-700 font-medium mb-1">Price</label>
              <input
                type="number"
                placeholder="Enter price"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
                min="0"
              />
            </div>

            <div>
              <label className="block text-gray-700 font-medium mb-1">Quantity</label>
              <input
                type="number"
                placeholder="Enter quantity"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
                min="0"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded-lg transition"
            >
              Add Stock
            </button>
          </form>
        </div>
      </main>
    </div>

  )
}

export default Page
