import { Link } from 'react-router-dom';
import { useAppStore } from '../store';
import { PlusCircle, Search, CalendarDays, Cloud, X, FileUp, Upload, FileText } from 'lucide-react';
import { useState } from 'react';
import { toJpeg } from 'html-to-image';
import jsPDF from 'jspdf';
import ReceiptPrint from '../components/ReceiptPrint';

const TELEGRAM_TOKEN = '8625132337:AAH3QBQGhC1mV9YCziextPEcDwL7_uUnzgc';

export default function Dashboard() {
  const bookings = useAppStore((state) => state.bookings);
  const telegramChatId = useAppStore((state) => state.telegramChatId);
  const setTelegramChatId = useAppStore((state) => state.setTelegramChatId);
  const restoreBookings = useAppStore((state) => state.restoreBookings);

  const [search, setSearch] = useState('');
  const [isBackupModalOpen, setIsBackupModalOpen] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState('');

  const filteredBookings = bookings.filter((b) => 
    b.customerName.toLowerCase().includes(search.toLowerCase()) ||
    b.mobile.includes(search)
  );

  const handleConnectTelegram = async () => {
    try {
      setIsSyncing(true);
      setSyncMessage('Connecting...');
      const res = await fetch(`https://api.telegram.org/bot${TELEGRAM_TOKEN}/getUpdates`);
      const data = await res.json();
      
      if (data.ok && data.result.length > 0) {
        const latestInfo = data.result.reverse().find((r: any) => r.message && r.message.chat);
        if (latestInfo) {
          setTelegramChatId(latestInfo.message.chat.id.toString());
          setSyncMessage('कनेक्ट हो गया! (Connected Successfully)');
        } else {
          setSyncMessage('कृपया पहले बॉट को मैसेज भेजें। (Please send a message to the bot first)');
        }
      } else {
        setSyncMessage('कोई नया मैसेज नहीं मिला। (No new messages found. Send a message first.)');
      }
    } catch (err) {
      setSyncMessage('Connection failed!');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleBackupToTelegram = async () => {
    if (!telegramChatId) return;
    try {
      setIsSyncing(true);
      setSyncMessage('बैकअप अपलोड हो रहा है...');
      
      const blob = new Blob([JSON.stringify(bookings, null, 2)], { type: 'application/json' });
      const file = new File([blob], `Bawarchi_Backup_${new Date().toISOString().split('T')[0]}.json`);
      
      const formData = new FormData();
      formData.append('chat_id', telegramChatId);
      formData.append('document', file);
      formData.append('caption', `आपका बुकिंग डेटा बैकअप (Backup) - कुल ${bookings.length} बुकिंग`);
      
      const res = await fetch(`https://api.telegram.org/bot${TELEGRAM_TOKEN}/sendDocument`, {
        method: 'POST',
        body: formData
      });
      
      if (res.ok) {
        setSyncMessage('बैकअप सुरक्षित रूप से Telegram पर भेज दिया गया है! (Backup successful)');
      } else {
        setSyncMessage('बैकअप फेल हो गया। (Backup failed)');
      }
    } catch (err) {
      setSyncMessage('Network Error!');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleRestoreFromJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        if (Array.isArray(data)) {
          restoreBookings(data);
          setSyncMessage('डेटा सफलतापूर्वक रीस्टोर हो गया! (Data restored)');
        } else {
          setSyncMessage('गलत फाइल फॉर्मेट! (Invalid file structure)');
        }
      } catch (err) {
        setSyncMessage('फाइल पढ़ने में समस्या आई! (File read error)');
      }
    };
    reader.readAsText(file);
  };

  const handleDownloadAllPDF = async () => {
    if (bookings.length === 0) {
      setSyncMessage('कोई बुकिंग नहीं है! (No bookings available)');
      return;
    }
    try {
      setIsSyncing(true);
      setSyncMessage('PDF बैकअप बन रहा है... कृपया प्रतीक्षा करें (Generating PDF...)');
      
      let pdf: any = null;

      for (let i = 0; i < bookings.length; i++) {
        const b = bookings[i];
        const element = document.getElementById(`print-receipt-${b.id}`);
        if (!element) continue;

        const container = document.createElement('div');
        container.style.position = 'absolute';
        container.style.top = '-9999px';
        container.style.left = '-9999px';
        container.style.width = '800px';
        container.style.backgroundColor = '#ffffff';

        const clone = element.cloneNode(true) as HTMLElement;
        clone.style.width = '800px';
        clone.style.minWidth = '800px';
        clone.style.maxWidth = '800px';
        clone.style.height = 'max-content';
        clone.style.margin = '0';
        clone.style.overflow = 'visible';
        clone.style.paddingBottom = '40px';
        clone.style.display = 'block';
        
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

        if (!pdf) {
          pdf = new jsPDF('p', 'mm', [210, Math.max(297, requiredHeightInMM)]);
        } else {
          pdf.addPage([210, Math.max(297, requiredHeightInMM)], 'p');
          pdf.setPage(pdf.getNumberOfPages());
        }
        pdf.addImage(imgData, 'JPEG', 0, 0, 210, requiredHeightInMM);
      }

      if (pdf) {
        pdf.save(`All_Bookings_Backup_${new Date().toISOString().split('T')[0]}.pdf`);
        setSyncMessage('सफलतापूर्वक PDF डाउनलोड हो गया! (PDF Backup Success)');
      } else {
        setSyncMessage('PDF जनरेट नहीं हो सका। (Failed)');
      }
    } catch (err) {
      console.error("Multiple PDF error", err);
      setSyncMessage('PDF बनाने में समस्या आई! (PDF Error)');
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex gap-3">
        <div className="flex-1 bg-[#ffffff] p-5 rounded-[12px] border border-[#dddfe2] flex items-center justify-between shadow-sm">
          <div>
            <p className="text-[#65676b] text-[13px] font-semibold mb-1">कुल बुकिंग<br/>(Total Bookings)</p>
            <p className="text-[24px] font-bold text-[#056608]">{bookings.length}</p>
          </div>
          <div className="text-right">
            <p className="text-[#65676b] text-[13px] font-semibold mb-1">कुल बाकी राशि<br/>(Balance)</p>
            <p className="text-[20px] font-bold text-[#d32f2f]">
              ₹ {bookings.reduce((acc, curr) => acc + ((curr.serviceCharge || 0) - (curr.advancePaid || 0)), 0)}
            </p>
          </div>
        </div>
        
        <button 
          onClick={() => { setSyncMessage(''); setIsBackupModalOpen(true); }}
          className="flex flex-col items-center justify-center p-3 w-[80px] bg-[#eef1f5] text-[#056608] rounded-[12px] border border-[#d1d5db] shadow-sm active:bg-[#e4e6e9]"
        >
          <Cloud size={28} className="mb-1" />
          <span className="text-[11px] font-bold text-center leading-tight">क्लाउड<br/>स्टोरेज</span>
        </button>
      </div>

      <div className="relative">
        <input 
          type="text" 
          placeholder="ग्राहक का नाम या मोबाइल नंबर खोजें..." 
          className="w-full pl-[40px] pr-[16px] py-[12px] rounded-[8px] border border-[#dddfe2] bg-[#fafafa] focus:border-[#056608] focus:ring-1 focus:ring-[#056608] text-[16px] outline-none transition-all"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <Search className="absolute left-3 top-3.5 text-[#65676b]" size={20} />
      </div>

      <div className="space-y-3">
        <h2 className="font-bold text-[18px] text-[#056608] border-b-2 border-[#f0f2f5] pb-2 mb-4">हाल की बुकिंग (Recent Bookings)</h2>
        {filteredBookings.length === 0 ? (
          <div className="text-center bg-[#ffffff] border border-[#dddfe2] rounded-[12px] py-10">
            <p className="text-[#65676b]">कोई बुकिंग नहीं है</p>
          </div>
        ) : (
          filteredBookings.map((booking) => (
            <Link 
              key={booking.id} 
              to={`/booking/${booking.id}`}
              className="bg-[#ffffff] p-[20px] rounded-[12px] border border-[#dddfe2] block active:bg-[#f8f9fa] transition-colors"
            >
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-bold text-[16px] text-[#1c1e21]">{booking.customerName}</h3>
                <span className={`text-[12px] font-bold px-[8px] py-[4px] rounded-[4px] ${booking.status === 'Confirmed' ? 'bg-[#f1f8f1] text-[#056608] border border-[#c8e6c9]' : 'bg-[#fff3e0] text-[#ef6c00] border border-[#ffe0b2]'}`}>
                  {booking.status === 'Confirmed' ? 'कंफर्म' : 'पेंडिंग'}
                </span>
              </div>
              <p className="text-[#65676b] mb-1 flex items-center gap-2 text-[14px]">
                <CalendarDays size={16} /> {booking.functionDate || 'No Date'}
              </p>
              <div className="flex justify-between text-[14px] mt-3 pt-3 border-t border-[#eee]">
                <span className="text-[#65676b]">{booking.mobile}</span>
                <span className="font-semibold text-[#1c1e21]">Total: ₹{booking.serviceCharge || 0}</span>
              </div>
            </Link>
          ))
        )}
      </div>

      <div className="fixed bottom-6 left-0 right-0 px-4 max-w-md md:max-w-2xl mx-auto">
        <Link 
          to="/new" 
          className="w-full bg-[#056608] text-white font-bold text-[16px] py-[16px] rounded-[10px] shadow-lg flex items-center justify-center gap-2 active:opacity-90"
        >
          <PlusCircle size={22} />
          नई बुकिंग जोड़ें (New Booking)
        </Link>
      </div>

      {/* Cloud Storage Modal */}
      {isBackupModalOpen && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
          <div className="bg-[#ffffff] rounded-[16px] shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="bg-[#056608] p-4 flex justify-between items-center text-white sticky top-0 z-10">
              <h3 className="text-lg font-bold flex items-center gap-2"><Cloud size={20}/> डेटा स्टोरेज व बैकअप</h3>
              <button onClick={() => setIsBackupModalOpen(false)} className="p-1 hover:bg-white/20 rounded-full">
                <X size={20} />
              </button>
            </div>
            
            <div className="p-5 space-y-5">
              <div className="bg-[#f0f2f5] p-4 rounded-[10px] border border-[#dddfe2]">
                <p className="text-[#1c1e21] text-[14px] font-medium mb-3">
                  सभी ग्राहकों का रिकॉर्ड PDF (बिल) रूप में सेव करें:
                </p>
                <button 
                  onClick={handleDownloadAllPDF} 
                  disabled={isSyncing}
                  className="w-full bg-[#f44336] text-white font-bold py-[12px] rounded-[8px] flex items-center justify-center gap-2 shadow-sm disabled:opacity-50"
                >
                  <FileText size={18} />
                  {isSyncing ? 'Wait...' : 'सारा डेटा PDF में डाउनलोड करें'}
                </button>
              </div>

              <div className="relative flex py-1 items-center">
                <div className="flex-grow border-t border-[#dddfe2]"></div>
                <span className="flex-shrink-0 mx-4 text-[#65676b] text-[12px] font-semibold">टेलीग्राम पर सुरक्षित रखें</span>
                <div className="flex-grow border-t border-[#dddfe2]"></div>
              </div>

              {!telegramChatId ? (
                <div className="bg-[#f0f2f5] p-4 rounded-[10px] border border-[#dddfe2]">
                  <p className="text-[#1c1e21] text-[14px] font-medium mb-3">
                    अपने Telegram Bot पर <b>Hello</b> लिखकर सेंड करें, फिर नीचे <b>Connect</b> बटन दबाएं।
                  </p>
                  <button 
                    onClick={handleConnectTelegram} 
                    disabled={isSyncing}
                    className="w-full bg-[#056608] text-white font-bold py-[12px] rounded-[8px] disabled:opacity-50"
                  >
                    {isSyncing ? 'Connecting...' : 'Connect Telegram'}
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="bg-[#e8f5e9] text-[#056608] p-3 rounded-[8px] border border-[#c8e6c9] font-bold text-center text-[14px]">
                    ✓ Telegram Bot Connected
                  </div>
                  
                  <button 
                    onClick={handleBackupToTelegram} 
                    disabled={isSyncing}
                    className="w-full bg-[#056608] text-white font-bold py-[14px] rounded-[10px] flex justify-center items-center gap-2 shadow-sm disabled:opacity-50"
                  >
                    <Upload size={20} />
                    {isSyncing ? 'Wait...' : 'सारा डेटा बैकअप करें (Backup Now)'}
                  </button>

                  <div className="relative flex py-3 items-center">
                    <div className="flex-grow border-t border-[#dddfe2]"></div>
                    <span className="flex-shrink-0 mx-4 text-[#65676b] text-[12px] font-semibold">अथवा (OR)</span>
                    <div className="flex-grow border-t border-[#dddfe2]"></div>
                  </div>
                  
                  <div className="bg-[#f0f2f5] p-4 rounded-[10px] border border-[#dddfe2]">
                    <p className="text-[#1c1e21] text-[14px] font-medium mb-2">
                      पुराने बैकअप फाइल से डेटा वापस लाएं (Restore Data):
                    </p>
                    <label className="flex items-center justify-center w-full bg-white border border-[#dddfe2] border-dashed py-[12px] rounded-[8px] cursor-pointer hover:bg-[#fafafa]">
                      <FileUp size={18} className="mr-2 text-[#65676b]"/>
                      <span className="text-[14px] text-[#65676b] font-medium">.json फाइल चुनें</span>
                      <input type="file" accept=".json" onChange={handleRestoreFromJSON} className="hidden" />
                    </label>
                  </div>
                  
                  <button 
                    onClick={() => setTelegramChatId(null)} 
                    className="w-full text-[#d32f2f] text-[14px] font-semibold mt-2 py-2"
                  >
                    Disconnect Telegram
                  </button>
                </div>
              )}

              {syncMessage && (
                <p className={`text-center text-[13px] font-medium ${syncMessage.includes('फेल') || syncMessage.includes('failed') || syncMessage.includes('समस्या') || syncMessage.includes('गलत') ? 'text-[#d32f2f]' : 'text-[#056608]'}`}>
                  {syncMessage}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Hidden elements for PDF generation */}
      <div style={{ position: 'absolute', top: '-9999px', left: '-9999px', pointerEvents: 'none', opacity: 0 }}>
        {bookings.map(b => (
          <div key={b.id} id={`print-receipt-${b.id}`}>
            <ReceiptPrint booking={b} />
          </div>
        ))}
      </div>
    </div>
  );
}
