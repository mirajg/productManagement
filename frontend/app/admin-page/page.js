
'use client'
import React, { useEffect, useState } from 'react'
import Sidebar from '../components/Sidebar'

const Page = () => {
    const [userData, setUserData] = useState(null)

    useEffect(() => {
        const fetchUserInfo = async () => {
            try {
                const res = await fetch(`${process.env.NEXT_PUBLIC_BACKENDPATH}/api/userData`, {
                    credentials: 'include',
                })
                if (!res.ok) throw new Error('Failed to fetch user data')
                const data = await res.json()
                setUserData(data)
            } catch (error) {
                console.error('Error fetching user data:', error)
            }
        }

        fetchUserInfo()
    }, [])

    const handleLogout = async () => {
        try {
            const res1 = confirm('Do you want to logout?')
            if (!res1) return

            const res = await fetch(`${process.env.NEXT_PUBLIC_BACKENDPATH}/api/logout`, {
                credentials: 'include',
            })
            if (res.ok) {
                window.location.reload()
            }
        } catch (err) {
            console.error('Logout failed:', err)
        }
    }

    return (
        <div className="min-h-screen bg-gray-50 text-gray-800  flex flex-col md:flex-row">
            <Sidebar handleLogout={handleLogout} />

            <main className="flex-1 p-8 overflow-y-auto">
                <header className="mb-6">
                    <h1 className="text-4xl font-semibold text-gray-900">
                        Welcome to the Dashboard, {userData?.name || 'Unknown'} ("{userData?.role}")
                    </h1>
                    <p className="mt-2 text-gray-600 text-lg">
                        Manage bills, track history, and update your stock—all in one place.
                    </p>
                </header>

                <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md transition">
                        <h2 className="text-xl font-semibold mb-2">Recent Bills</h2>
                        <p className="text-gray-600">View and manage your latest billing activity.</p>
                    </div>
                    <div className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md transition">
                        <h2 className="text-xl font-semibold mb-2">Stock Overview</h2>
                        <p className="text-gray-600">Check current inventory and add new products.</p>
                    </div>
                </section>
            </main>
        </div>
    )
}

export default Page
