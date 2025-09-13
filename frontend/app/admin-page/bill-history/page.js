
'use client'

import React, { useEffect, useState } from 'react';
import Sidebar from '@/app/components/Sidebar';

const BillHistory = () => {
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBills = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_BACKENDPATH}/api/allBillHistory`, {
          credentials: 'include',
        });
        const data = await res.json();
        setBills(data);
      } catch (err) {
        console.error('Error fetching bills:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchBills();
  }, []);

  const handleLogout = async () => {
    try {
      const confirmLogout = confirm('Do you want to logout?');
      if (!confirmLogout) return;

      const res = await fetch(`${process.env.NEXT_PUBLIC_BACKENDPATH}/api/logout`, {
        credentials: 'include',
      });
      if (res.ok) window.location.reload();
    } catch (err) {
      console.error('Logout failed:', err);
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-gray-100">
      <Sidebar handleLogout={handleLogout} />

      <main className="flex-1 p-8 overflow-y-auto">
        <h1 className="text-3xl font-bold mb-6 text-gray-800">Bill History</h1>

        {loading ? (
          <p>Loading bills...</p>
        ) : bills.length === 0 ? (
          <p>No bills found.</p>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {bills.map(bill => (
              <div key={bill._id} className="bg-white p-6 rounded-xl shadow hover:shadow-md transition">
                <h2 className="text-xl font-semibold mb-2">{bill.customerName}</h2>
                <p className="text-gray-500 mb-1">Customer Number: {bill.customerNum}</p>
                <p className="text-gray-500 mb-2">Total: Rs. {bill.totalAmount.toFixed(2)}</p>

                <div className="mb-4">
                  <h3 className="font-semibold text-gray-800 mb-2">Products:</h3>
                  <ul className="space-y-2">
                    {bill.products.map((p, idx) => (
                      <li
                        key={idx}
                        className="flex justify-between items-center bg-gray-50 px-4 py-2 rounded-lg shadow-sm hover:shadow-md transition"
                      >
                        <span className="text-gray-700 font-medium">{p.name}</span>
                        <div className="flex items-center gap-2">
                          <span className="bg-indigo-100 text-indigo-700 text-xs px-2 py-0.5 rounded">{p.quantity}×</span>
                          <span className="text-gray-600">Rs. {p.price.toFixed(2)}</span>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>


                <p className="text-gray-400 text-sm">
                  Created: {new Date(bill.createdAt).toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default BillHistory;
