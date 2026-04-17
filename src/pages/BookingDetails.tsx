import { useParams, useNavigate } from 'react-router-dom';
import { useAppStore } from '../store';
import { ArrowLeft, MessageCircle, Download, Edit, Trash2 } from 'lucide-react';
import { toJpeg } from 'html-to-image';
import jsPDF from 'jspdf';
import { useRef, useState } from 'react';
import ReceiptPrint from '../components/ReceiptPrint';

export default function BookingDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const booking = useAppStore((state) => state.bookings.find(b => b.id === id));
  const deleteBooking = useAppStore((state) => state.deleteBooking);
  const printRef = useRef<HTMLDivElement>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  if (!booking) {
    return <div className="p-4 flex items-center justify-center text-[#65676b]">Booking not found</div>;
  }

  const handleDownloadPDF = async () => {
    if (!printRef.current) return;
    try {
      setIsGenerating(true);
      
      const container = document.createElement('div');
      container.style.position = 'absolute';
      container.style.top = '-9999px';
      container.style.left = '-9999px';
      container.style.width = '800px';
      container.style.backgroundColor = '#ffffff';

      const clone = printRef.current.cloneNode(true) as HTMLElement;
      clone.style.width = '800px';
      clone.style.minWidth = '800px';
      clone.style.maxWidth = '800px';
      clone.style.height = 'max-content';
      clone.style.margin = '0';
      clone.style.overflow = 'visible';
      clone.style.paddingBottom = '40px';
      
      container.appendChild(clone);
      document.body.appendChild(container);

      await new Promise(resolve => setTimeout(resolve, 300));
      const adjustedHeight = clone.offsetHeight || clone.scrollHeight;
      
      const imgData = await toJpeg(clone, { 
        quality: 1.0,
        backgroundColor: '#ffffff',
        width: 800,
        height: adjustedHeight,
        pixelRatio: 2
      });
      document.body.removeChild(container);

      const requiredHeightInMM = (adjustedHeight * 210) / 800;
      const pdf = new jsPDF('p', 'mm', [210, Math.max(297, requiredHeightInMM)]);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      
      pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, requiredHeightInMM);
      const safeName = booking.customerName ? booking.customerName.replace(/[^a-zA-Z0-9 \u0900-\u097F]/g, '_') : 'Customer';
      pdf.save(`Booking_${safeName}.pdf`);
      
    } catch (err) {
      alert('PDF लोड नहीं हो पाया। कृपया दुबारा प्रयास करें।');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleWhatsApp = () => {
    const text = `Aslamwalaikum ${booking.customerName},\nAapki booking confirm ho chuki hai.\n\nFunction Date: ${booking.functionDate || 'N/A'}\nLogon ki sankhya: ${booking.numberOfPeople || 'N/A'}\n\nService Charge: ₹${booking.serviceCharge || 0}\nAdvance Paid: ₹${booking.advancePaid}\nRemaining Balance: ₹${(booking.serviceCharge || 0) - booking.advancePaid}\n\nDetails PDF attached hai. (Kripya PDF is message ke sath bhejein)\n\n– Nasim Bawarchi`;
    window.open(`https://wa.me/91${booking.mobile}?text=${encodeURIComponent(text)}`, '_blank');
  };

  return (
    <div className="pb-24">
      <div className="flex items-center justify-between gap-3 mb-5 bg-[#ffffff] p-[15px] rounded-[12px] border border-[#dddfe2] shadow-sm">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/')} className="p-2 bg-[#f0f2f5] rounded-full active:bg-[#e4e6e9]">
            <ArrowLeft size={18} className="text-[#1c1e21]" />
          </button>
          <h2 className="text-[16px] font-bold text-[#056608]">बुकिंग डिटेल्स</h2>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setIsDeleteModalOpen(true)}
            className="flex items-center justify-center px-3 py-1.5 bg-[#ffebee] text-[#d32f2f] rounded-[8px] hover:bg-[#ffcdd2]"
          >
            <Trash2 size={16} />
          </button>
          <button 
            onClick={() => navigate(`/edit/${booking.id}`)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#f0f2f5] text-[#056608] rounded-[8px] font-bold text-[14px]"
          >
            <Edit size={16} /> Edit
          </button>
        </div>
      </div>

      <div className="flex gap-3 mb-5">
        <button 
          onClick={handleWhatsApp}
          className="flex-1 bg-[#25D366] text-white font-bold py-[16px] rounded-[10px] flex items-center justify-center gap-2 active:opacity-90"
        >
          <MessageCircle size={20} /> WhatsApp
        </button>
        <button 
          onClick={handleDownloadPDF}
          disabled={isGenerating}
          className="flex-1 bg-[#f44336] text-white font-bold py-[16px] rounded-[10px] flex items-center justify-center gap-2 disabled:opacity-50 active:opacity-90"
        >
          <Download size={20} /> {isGenerating ? 'Wait...' : 'PDF डाउनलोड'}
        </button>
      </div>

      <div className="bg-[#ffffff] rounded-[12px] shadow-sm border border-[#dddfe2] overflow-x-auto text-sm w-full">
        <div ref={printRef} className="bg-white mx-0 border-0">
          <ReceiptPrint booking={booking} />
        </div>
      </div>

      {isDeleteModalOpen && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-[12px] p-5 w-full max-w-sm shadow-xl">
            <h3 className="text-lg font-bold text-[#d32f2f] mb-2">चेतावनी! (Warning)</h3>
            <p className="text-[#65676b] text-[14px] mb-5">
              क्या आप सच में <b>{booking.customerName}</b> की बुकिंग डिलीट करना चाहते हैं?
            </p>
            <div className="flex gap-3 justify-end">
              <button 
                onClick={() => setIsDeleteModalOpen(false)} 
                className="px-4 py-2 bg-[#f0f2f5] text-[#1c1e21] font-bold rounded-[8px]"
              >
                रद्द करें
              </button>
              <button 
                onClick={() => {
                  deleteBooking(booking.id);
                  navigate('/');
                }} 
                className="px-4 py-2 bg-[#d32f2f] text-white font-bold rounded-[8px]"
              >
                डिलीट करें
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
