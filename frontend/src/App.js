import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE = "http://localhost:8000";

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [sales, setSales] = useState([]);
  const [form, setForm] = useState({ jumlah_penjualan: 0, harga: 0, diskon: 0 });
  const [result, setResult] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('username', 'admin');
    formData.append('password', 'admin123');
    try {
      const res = await axios.post(`${API_BASE}/token`, formData);
      setToken(res.data.access_token);
      localStorage.setItem('token', res.data.access_token);
    } catch (err) { alert("Login Gagal!"); }
  };

  useEffect(() => {
    if (token) {
      axios.get(`${API_BASE}/sales`, { headers: { Authorization: `Bearer ${token}` }})
        .then(res => setSales(res.data));
    }
  }, [token]);

  const runPredict = async () => {
    try {
      const res = await axios.post(`${API_BASE}/predict`, form, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setResult(res.data.status);
    } catch (err) { alert("Gagal prediksi!"); }
  };

  if (!token) return (
    <div className="flex h-screen items-center justify-center bg-gray-100">
      <form onSubmit={handleLogin} className="bg-white p-8 rounded shadow-md">
        <h2 className="mb-4 text-xl font-bold">Admin Login</h2>
        <button type="submit" className="w-full bg-blue-600 text-white p-2 rounded">Login (admin/admin123)</button>
      </form>
    </div>
  );

  return (
    <div className="p-10 bg-gray-50 min-h-screen grid grid-cols-1 md:grid-cols-2 gap-8 font-sans">
      <div className="bg-white p-6 rounded shadow">
        <h2 className="text-xl font-bold mb-4">Historical Data</h2>
        <div className="overflow-auto h-80 text-sm">
          {sales.map((s, i) => (
            <div key={i} className="border-b p-2 flex justify-between">
              <span>{s.product_name}</span>
              <span className={s.status === 'Laris' ? 'text-green-600 font-bold' : 'text-gray-400'}>{s.status}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white p-6 rounded shadow h-fit">
        <h2 className="text-xl font-bold mb-4">AI Prediction</h2>
        <div className="space-y-3">
          <input type="number" placeholder="Penjualan" className="w-full border p-2 rounded" onChange={e => setForm({...form, jumlah_penjualan: e.target.value})} />
          <input type="number" placeholder="Harga" className="w-full border p-2 rounded" onChange={e => setForm({...form, harga: e.target.value})} />
          <input type="number" placeholder="Diskon" className="w-full border p-2 rounded" onChange={e => setForm({...form, diskon: e.target.value})} />
          <button onClick={runPredict} className="w-full bg-green-600 text-white p-2 rounded font-bold">Cek Status Produk</button>
        </div>
        {result && (
          <div className="mt-6 p-4 bg-blue-50 text-center rounded border-2 border-blue-200">
            <p className="text-sm text-blue-600">Hasil Prediksi AI:</p>
            <h3 className="text-2xl font-black">{result}</h3>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;