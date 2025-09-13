
'use client'
import React, { useEffect, useState } from 'react'
import Sidebar from '../../components/Sidebar'

const Page = () => {
    const [stockData, setStockData] = useState([])

    useEffect(() => {
        const fetchStock = async () => {
            try {
                const res = await fetch(`${process.env.NEXT_PUBLIC_BACKENDPATH}/api/allStock`, {
                    credentials: 'include', // if cookies/session required
                })
                if (!res.ok) throw new Error('Failed to fetch stock')
                const data = await res.json()
                setStockData(data)
            } catch (err) {
                console.error('Error fetching stock:', err)
            }
        }

        fetchStock()
    }, [])

    const handleDeleteStock = async (stockId) => {
        try {
            let delStock = confirm('Are you sure to delete Stock');
            if (!delStock) return;

            const res = await fetch(`${process.env.NEXT_PUBLIC_BACKENDPATH}/api/deleteStock/${stockId}`, {
                method: 'DELETE',
                credentials: 'include',
            });

            if (!res.ok) {
                throw new Error('Failed to delete stock');
            }

            setStockData((prev) => prev.filter((s) => s._id !== stockId));

            const data = await res.json();
            console.log('Deleted:', data);

        } catch (err) {
            console.error('Error deleting stock:', err);
        }
    };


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

            <main className="flex-1 p-8 overflow-y-auto">
                <h1 className="text-3xl font-semibold text-gray-900 mb-6">All Stock Info</h1>

                {stockData.length === 0 ? (
                    <p className="text-gray-600">No stock available</p>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {stockData
                            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)) // latest first
                            .map((stock) => (
                                <div
                                    key={stock._id}
                                    className="bg-white rounded-xl shadow-md hover:shadow-lg transition border border-gray-100 p-5 flex flex-col justify-between"
                                >
                                    <div className="flex justify-between items-center mb-4">
                                        <h2 className="text-lg font-bold text-gray-800">{stock.name}</h2>
                                        <button
                                            onClick={() => handleDeleteStock(stock._id)}
                                            className="flex items-center justify-center bg-red-500 hover:bg-red-600 text-white p-2 rounded-md transition"
                                            title="Delete"
                                        >
                                            <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                className="w-5 h-5"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="2"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            >
                                                <polyline points="3 6 5 6 21 6"></polyline>
                                                <path d="M19 6l-1 14H6L5 6"></path>
                                                <path d="M10 11v6"></path>
                                                <path d="M14 11v6"></path>
                                                <path d="M9 6V4h6v2"></path>
                                            </svg>
                                        </button>
                                    </div>

                                    <div className="space-y-2">
                                        <p className="text-gray-700">
                                            💰 <span className="font-medium">Price:</span> Rs. {stock.price}
                                        </p>
                                        <p className="text-gray-700">
                                            📦 <span className="font-medium">Quantity:</span> {stock.quantity}
                                        </p>
                                    </div>

                                    <div className="mt-4">
                                        <span className="inline-block bg-indigo-100 text-indigo-600 text-xs font-semibold px-3 py-1 rounded-full">
                                            Added {new Date(stock.createdAt).toLocaleDateString()}
                                        </span>
                                    </div>
                                </div>

                            ))}
                    </div>
                )}
            </main>
        </div>
    )
}

export default Page
