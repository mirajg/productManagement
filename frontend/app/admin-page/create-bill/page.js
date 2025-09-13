
'use client'

import React, { useEffect, useState } from 'react';
import Sidebar from '@/app/components/Sidebar';

const CreateBillPage = () => {
  const [stocks, setStocks] = useState([]);
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [customerName, setCustomerName] = useState('');
  const [customerNumber, setCustomerNumber] = useState('');

  useEffect(() => {
    const fetchStock = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_BACKENDPATH}/api/allStock`, {
          credentials: 'include',
        });
        const data = await res.json();
        setStocks(data);
      } catch (err) {
        console.error('Error fetching stock:', err);
      }
    };
    fetchStock();
  }, []);

  const handleAddProduct = (product) => {
    const exists = selectedProducts.find(p => p._id === product._id);
    if (!exists) {
      setSelectedProducts([...selectedProducts, { ...product, quantity: 1 }]);
    }
  };

  const handleQuantityChange = (productId, quantity) => {
    setSelectedProducts(selectedProducts.map(p =>
      p._id === productId ? { ...p, quantity: Number(quantity) } : p
    ));
  };

  const handleRemoveProduct = (productId) => {
    setSelectedProducts(selectedProducts.filter(p => p._id !== productId));
  };

  const handleCreateBill = async () => {
    if (!customerName || !customerNumber || selectedProducts.length === 0) {
      alert('Please fill all fields and add at least one product');
      return;
    }

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_BACKENDPATH}/api/createBill`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ customerName, customerNumber, products: selectedProducts, totalAmount }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.error || 'Failed to create bill');
        return;
      }

      console.log('Bill created:', data);

      const updatedStocks = stocks.map(stock => {
        const soldProduct = selectedProducts.find(p => p._id === stock._id);
        if (soldProduct) {
          return { ...stock, quantity: stock.quantity - soldProduct.quantity };
        }
        return stock;
      });

      setStocks(updatedStocks);

      // reset theform
      setCustomerName('');
      setCustomerNumber('');
      setSelectedProducts([]);
      alert('Bill created successfully!');
    } catch (err) {
      console.error('Error creating bill:', err);
      alert(err.message || 'Something went wrong');
    }
  };
  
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

  const totalAmount = selectedProducts.reduce((acc, p) => acc + p.price * p.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-gray-100">
      <Sidebar handleLogout={handleLogout} />

      <main className="flex-1 p-8 overflow-y-auto">
        <h1 className="text-3xl font-bold mb-6 text-gray-800">Create Bill</h1>

        <div className="grid md:grid-cols-2 gap-4 mb-6">
          <div>
            <label className="block text-gray-700 font-medium mb-1">Customer Name</label>
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Enter customer name"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-gray-700 font-medium mb-1">Customer Number</label>
            <input
              type="number"
              value={customerNumber}
              onChange={(e) => setCustomerNumber(e.target.value)}
              placeholder="Enter customer number"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        <div className="mb-6">
          <h2 className="text-xl font-semibold mb-2 text-gray-700">Available Products (Select in Stock)</h2>
          <div className="grid md:grid-cols-3 gap-4">
            {stocks.map(stock => (
              <div
                key={stock._id}
                className="bg-white p-4 rounded-lg shadow hover:shadow-md transition cursor-pointer"
                onClick={() => handleAddProduct(stock)}
              >
                <h3 className="font-medium">{stock.name}</h3>
                <p className="text-gray-500">Price: {stock.price}</p>
                <p className="text-gray-500">Qty: {stock.quantity}</p>
              </div>
            ))}
          </div>
        </div>

        {selectedProducts.length > 0 && (
          <div className="mb-6">
            <h2 className="text-xl font-semibold mb-2 text-gray-700">Selected Products</h2>
            <div className="space-y-2">
              {selectedProducts.map(product => (
                <div key={product._id} className="flex items-center justify-between bg-white p-4 rounded-lg shadow">
                  <div>
                    <h3 className="font-medium">{product.name}</h3>
                    <p className="text-gray-500">Price: {product.price}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min="1"
                      step="1"
                      value={product.quantity}
                      onChange={(e) => handleQuantityChange(product._id, Math.floor(Number(e.target.value)))}
                      className="w-16 px-2 py-1 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />

                    <button
                      onClick={() => handleRemoveProduct(product._id)}
                      className="px-2 py-1 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex items-center justify-between bg-white p-4 rounded-lg shadow mb-6">
          <span className="font-semibold text-gray-700">Total: {totalAmount.toFixed(2)}</span>
          <button
            onClick={handleCreateBill}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-semibold transition"
          >
            Create Bill
          </button>
        </div>
      </main>
    </div>
  );
};

export default CreateBillPage;
