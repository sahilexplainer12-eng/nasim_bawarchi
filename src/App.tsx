/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { HashRouter, Routes, Route } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import NewBooking from './pages/NewBooking';
import BookingDetails from './pages/BookingDetails';
import EditBooking from './pages/EditBooking';

export default function App() {
  return (
    <HashRouter>
      <div className="min-h-screen font-sans pb-20 bg-[#f0f2f5] text-[#1c1e21]">
        <header className="bg-[#056608] text-white py-[15px] px-[20px] sm:px-[30px] shadow-[0_2px_4px_rgba(0,0,0,0.1)] sticky top-0 z-10 flex justify-between items-center">
          <div>
            <h1 className="text-[20px] sm:text-[24px] font-bold mb-[2px] leading-tight">Nasim Bawarchi (नसीम बावर्ची)</h1>
            <p className="text-[13px] sm:text-[14px] opacity-90 leading-tight">Siwan, Bihar | 9162917951</p>
          </div>
        </header>
        <main className="max-w-md md:max-w-2xl mx-auto p-4 sm:p-5 mt-2">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/new" element={<NewBooking />} />
            <Route path="/booking/:id" element={<BookingDetails />} />
            <Route path="/edit/:id" element={<EditBooking />} />
          </Routes>
        </main>
      </div>
    </HashRouter>
  );
}


