
'use client'
import Link from 'next/link'
import React from 'react'

const Sidebar = ({ handleLogout }) => {
    return (
        <aside className="w-full md:w-64 font-serif bg-white shadow-md md:h-screen p-6 space-y-6 sticky top-0 z-10">
            <div className="text-3xl font-bold text-indigo-600 tracking-tight">LOGO</div>
            <nav className="space-y-4 text-base font-medium">
                <Link href="/admin-page" className="block hover:text-indigo-600 transition">📊 Dashboard</Link>
                <Link href="/admin-page/create-bill" className="block hover:text-indigo-600 transition">🧾 Make Bill</Link>
                <Link href="/admin-page/bill-history" className="block hover:text-indigo-600 transition">📜 Bills History</Link>
                <Link href="/admin-page/add-stock" className="block hover:text-indigo-600 transition">📦 Add Stock/Product</Link>
                <Link href="/admin-page/stock-details" className="block hover:text-indigo-600 transition">📦 All Stock's Details</Link>
                <button
                    onClick={handleLogout}
                    className="w-full text-left block mt-4 px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
                >
                    🚪 Logout
                </button>
            </nav>
        </aside>
    )
}

export default Sidebar
