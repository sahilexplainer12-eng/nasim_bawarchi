import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppStore } from '../store';
import { LEFT_ITEMS, RIGHT_ITEMS } from '../constants';
import { ChevronRight, ArrowLeft, Save, Plus } from 'lucide-react';
import { format } from 'date-fns';

export default function EditBooking() {
  const { id } = useParams();
  const navigate = useNavigate();
  const bookings = useAppStore((state) => state.bookings);
  const updateBooking = useAppStore((state) => state.updateBooking);
  const [step, setStep] = useState(1);

  const existingBooking = bookings.find(b => b.id === id);

  // Step 1: Details
  const [customerName, setCustomerName] = useState('');
  const [mobile, setMobile] = useState('');
  const [address, setAddress] = useState('');
  const [functionType, setFunctionType] = useState('शादी (Wedding)');
  const [functionDate, setFunctionDate] = useState('');
  const [numberOfPeople, setNumberOfPeople] = useState('');

  // Step 2: Items
  const [leftItems, setLeftItems] = useState<{name: string, quantity: string, unit: string}[]>([]);
  const [rightItems, setRightItems] = useState<{name: string, quantity: string, unit: string}[]>([]);

  // Step 3: Payment
  const [serviceCharge, setServiceCharge] = useState('');
  const [advancePaid, setAdvancePaid] = useState('');

  useEffect(() => {
    if (existingBooking) {
      setCustomerName(existingBooking.customerName || '');
      setMobile(existingBooking.mobile || '');
      setAddress(existingBooking.address || '');
      setFunctionType(existingBooking.functionType || 'शादी (Wedding)');
      setFunctionDate(existingBooking.functionDate || '');
      setNumberOfPeople(existingBooking.numberOfPeople || '');
      setServiceCharge(existingBooking.serviceCharge?.toString() || '');
      setAdvancePaid(existingBooking.advancePaid?.toString() || '');

      // Combine existing items with all list options to keep it editable
      const buildEditableItems = (masterList: string[], savedItems: any[]) => {
        const baseItems = masterList.map(name => {
          const saved = savedItems?.find(i => i.name === name);
          return {
            name,
            quantity: saved ? saved.quantity : '',
            unit: saved ? saved.unit : 'किग्रा'
          };
        });
        
        const customItems = (savedItems || [])
          .filter(saved => !masterList.includes(saved.name))
          .map(saved => ({
            name: saved.name,
            quantity: saved.quantity,
            unit: saved.unit,
            isCustom: true
          }));

        return [...baseItems, ...customItems];
      };

      setLeftItems(buildEditableItems(LEFT_ITEMS, existingBooking.leftItems || []));
      setRightItems(buildEditableItems(RIGHT_ITEMS, existingBooking.rightItems || []));
    }
  }, [existingBooking]);

  if (!existingBooking) {
    return <div className="p-4 text-center">Booking not found</div>;
  }

  const handleLeftItemChange = (index: number, field: 'quantity' | 'unit' | 'name', value: string) => {
    const newItems = [...leftItems];
    newItems[index] = { ...newItems[index], [field]: value };
    setLeftItems(newItems);
  };

  const handleRightItemChange = (index: number, field: 'quantity' | 'unit' | 'name', value: string) => {
    const newItems = [...rightItems];
    newItems[index] = { ...newItems[index], [field]: value };
    setRightItems(newItems);
  };

  const handleUpdate = () => {
    const totalServiceCharge = parseFloat(serviceCharge) || 0;
    const advance = parseFloat(advancePaid) || 0;
    
    updateBooking(id!, {
      customerName,
      mobile,
      address,
      functionType,
      functionDate,
      numberOfPeople,
      leftItems: leftItems.filter((i) => i.quantity && i.name.trim() !== ''),
      rightItems: rightItems.filter((i) => i.quantity && i.name.trim() !== ''),
      serviceCharge: totalServiceCharge,
      advancePaid: advance,
      status: advance > 0 ? 'Confirmed' : 'Pending',
    });

    // Auto-backup notification to Telegram if connected
    const telegramChatId = useAppStore.getState().telegramChatId;
    if (telegramChatId) {
      const TELEGRAM_TOKEN = '8625132337:AAH3QBQGhC1mV9YCziextPEcDwL7_uUnzgc';
      const text = `🔄 बुकिंग अपडेट हुई!\n\nनाम: ${customerName}\nमोबाइल: ${mobile}\nतारीख: ${functionDate || 'N/A'}\nप्रोग्राम: ${functionType}\n\nसर्विस चार्ज: ₹${totalServiceCharge}\nएडवांस: ₹${advance}\nबाकी: ₹${totalServiceCharge - advance}`;
      
      fetch(`https://api.telegram.org/bot${TELEGRAM_TOKEN}/sendMessage`, {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({ chat_id: telegramChatId, text })
      }).catch(console.error);
    }

    navigate(`/booking/${id}`);
  };

  return (
    <div className="pb-24">
      {/* Header */}
      <div className="flex items-center gap-3 mb-5 bg-[#ffffff] p-[15px] rounded-[12px] border border-[#dddfe2] shadow-sm">
        {step > 1 ? (
          <button onClick={() => setStep(step - 1)} className="p-2 bg-[#f0f2f5] rounded-full active:bg-[#e4e6e9]">
            <ArrowLeft size={18} className="text-[#1c1e21]" />
          </button>
        ) : (
          <button onClick={() => navigate(-1)} className="p-2 bg-[#f0f2f5] rounded-full active:bg-[#e4e6e9]">
            <ArrowLeft size={18} className="text-[#1c1e21]" />
          </button>
        )}
        <h2 className="text-[16px] font-bold text-[#056608]">
          बुकिंग एडिट करें (Editing)
        </h2>
      </div>

      {step === 1 && (
        <div className="bg-[#ffffff] p-[20px] rounded-[12px] border border-[#dddfe2] flex flex-col shadow-sm">
          <div className="font-bold text-[18px] text-[#056608] border-b-2 border-[#f0f2f5] pb-[10px] mb-[15px]">
            कस्टमर की जानकारी (Customer Info)
          </div>
          
          <div className="mb-[12px]">
            <label className="block text-[13px] font-semibold text-[#65676b] mb-[4px]">ग्राहक का नाम (Name) *</label>
            <input 
              type="text" 
              className="w-full border border-[#dddfe2] rounded-[8px] p-[12px] text-[16px] bg-[#fafafa] outline-none focus:border-[#056608]"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="नाम दर्ज करें" 
            />
          </div>
          <div className="mb-[12px]">
            <label className="block text-[13px] font-semibold text-[#65676b] mb-[4px]">मोबाइल नंबर (Mobile) *</label>
            <input 
              type="tel" 
              className="w-full border border-[#dddfe2] rounded-[8px] p-[12px] text-[16px] bg-[#fafafa] outline-none focus:border-[#056608]"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              placeholder="10 अंकों का मोबाइल नंबर" 
            />
          </div>
          <div className="mb-[12px]">
            <label className="block text-[13px] font-semibold text-[#65676b] mb-[4px]">पता (Address)</label>
            <input 
              type="text" 
              className="w-full border border-[#dddfe2] rounded-[8px] p-[12px] text-[16px] bg-[#fafafa] outline-none focus:border-[#056608]"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="पूरा पता" 
            />
          </div>
          <div className="mb-[12px]">
            <label className="block text-[13px] font-semibold text-[#65676b] mb-[4px]">कार्यक्रम (Function Type)</label>
            <select 
              className="w-full border border-[#dddfe2] rounded-[8px] p-[12px] text-[16px] bg-[#fafafa] outline-none focus:border-[#056608]"
              value={functionType}
              onChange={(e) => setFunctionType(e.target.value)}
            >
              <option value="शादी (Wedding)">शादी (Wedding)</option>
              <option value="पार्टी (Party)">पार्टी (Party)</option>
              <option value="अन्य (Other)">अन्य (Other)</option>
            </select>
          </div>
          <div className="mb-[12px]">
            <label className="block text-[13px] font-semibold text-[#65676b] mb-[4px]">तारीख (Date)</label>
            <input 
              type="date" 
              className="w-full border border-[#dddfe2] rounded-[8px] p-[12px] text-[16px] bg-[#fafafa] outline-none focus:border-[#056608]"
              value={functionDate}
              onChange={(e) => setFunctionDate(e.target.value)}
            />
          </div>
          <div className="mb-[12px]">
            <label className="block text-[13px] font-semibold text-[#65676b] mb-[4px]">लोगों की संख्या (No. of People)</label>
            <input 
              type="number" 
              className="w-full border border-[#dddfe2] rounded-[8px] p-[12px] text-[16px] bg-[#fafafa] outline-none focus:border-[#056608]"
              value={numberOfPeople}
              onChange={(e) => setNumberOfPeople(e.target.value)}
              placeholder="उदाहरण: 500" 
            />
          </div>

          <button 
            onClick={() => {
              if(!customerName || !mobile) {
                alert('कृपया नाम और मोबाइल नंबर भरें');
                return;
              }
              setStep(2);
            }}
            className="w-full bg-[#056608] text-white font-bold text-[16px] py-[16px] rounded-[10px] mt-[10px] flex items-center justify-center gap-2 active:opacity-90"
          >
            आगे बढ़ें (Next) <ChevronRight size={20} />
          </button>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <div className="bg-[#fff3e0] text-[#ef6c00] p-[12px] rounded-[8px] text-[13px] border border-[#ffe0b2] font-semibold">
            जो सामान चाहिए उसका 'मात्रा' और 'यूनिट (ग्राम/किग्रा)' भरें। बाकी खाली छोड़ दें।
          </div>
          
          <div className="bg-[#ffffff] rounded-[12px] shadow-sm border border-[#dddfe2] overflow-hidden">
            <h3 className="bg-[#f8f9fa] text-[#056608] font-bold p-[12px] border-b-2 border-[#dddfe2]">
              लिस्ट पार्ट 1 (List 1)
            </h3>
            <div className="max-h-[50vh] overflow-y-auto">
              {leftItems.map((item, idx) => (
                <div key={idx} className="flex border-b border-[#eee] last:border-b-0 p-[8px] px-[12px] items-center">
                  <div className="w-1/2 font-semibold text-[#1c1e21] text-[14px]">
                    {item.isCustom ? (
                      <input 
                        type="text" 
                        placeholder="सामान का नाम" 
                        className="w-[95%] border border-[#dddfe2] bg-[#fafafa] rounded-[4px] p-[6px] text-[13px] outline-none focus:border-[#056608]"
                        value={item.name}
                        onChange={(e) => handleLeftItemChange(idx, 'name', e.target.value)}
                      />
                    ) : (
                      item.name
                    )}
                  </div>
                  <div className="w-1/2 flex items-center gap-2">
                    <input 
                      type="number" 
                      placeholder="मात्रा" 
                      className="w-full border border-[#dddfe2] bg-[#fafafa] rounded-[4px] p-[8px] text-center text-[14px] outline-none focus:border-[#056608]"
                      value={item.quantity}
                      onChange={(e) => handleLeftItemChange(idx, 'quantity', e.target.value)}
                    />
                    <select
                      className="border border-[#dddfe2] bg-[#fafafa] rounded-[4px] p-[8px] text-[14px] outline-none focus:border-[#056608]"
                      value={item.unit}
                      onChange={(e) => handleLeftItemChange(idx, 'unit', e.target.value)}
                    >
                      <option value="किग्रा">किग्रा</option>
                      <option value="ग्राम">ग्राम</option>
                      <option value="पीस">पीस</option>
                      <option value="पैकेट">पैकेट</option>
                      <option value="मीटर">मीटर</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
            <div className="p-[10px] bg-[#f8f9fa] border-t border-[#dddfe2]">
              <button
                onClick={() => setLeftItems([...leftItems, { name: '', quantity: '', unit: 'किग्रा', isCustom: true }])}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-[#e8f5e9] text-[#056608] rounded-[8px] font-bold text-[13px] active:bg-[#c8e6c9]"
              >
                <Plus size={16} /> नया सामान (Add Custom Item)
              </button>
            </div>
          </div>

          <div className="bg-[#ffffff] rounded-[12px] shadow-sm border border-[#dddfe2] overflow-hidden">
            <h3 className="bg-[#f8f9fa] text-[#056608] font-bold p-[12px] border-b-2 border-[#dddfe2]">
              लिस्ट पार्ट 2 (List 2)
            </h3>
            <div className="max-h-[50vh] overflow-y-auto">
              {rightItems.map((item, idx) => (
                <div key={idx} className="flex border-b border-[#eee] last:border-b-0 p-[8px] px-[12px] items-center">
                  <div className="w-1/2 font-semibold text-[#1c1e21] text-[14px]">
                    {item.isCustom ? (
                      <input 
                        type="text" 
                        placeholder="सामान का नाम" 
                        className="w-[95%] border border-[#dddfe2] bg-[#fafafa] rounded-[4px] p-[6px] text-[13px] outline-none focus:border-[#056608]"
                        value={item.name}
                        onChange={(e) => handleRightItemChange(idx, 'name', e.target.value)}
                      />
                    ) : (
                      item.name
                    )}
                  </div>
                  <div className="w-1/2 flex items-center gap-2">
                    <input 
                      type="number" 
                      placeholder="मात्रा" 
                      className="w-full border border-[#dddfe2] bg-[#fafafa] rounded-[4px] p-[8px] text-center text-[14px] outline-none focus:border-[#056608]"
                      value={item.quantity}
                      onChange={(e) => handleRightItemChange(idx, 'quantity', e.target.value)}
                    />
                    <select
                      className="border border-[#dddfe2] bg-[#fafafa] rounded-[4px] p-[8px] text-[14px] outline-none focus:border-[#056608]"
                      value={item.unit}
                      onChange={(e) => handleRightItemChange(idx, 'unit', e.target.value)}
                    >
                      <option value="किग्रा">किग्रा</option>
                      <option value="ग्राम">ग्राम</option>
                      <option value="पीस">पीस</option>
                      <option value="पैकेट">पैकेट</option>
                      <option value="मीटर">मीटर</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
            <div className="p-[10px] bg-[#f8f9fa] border-t border-[#dddfe2]">
              <button
                onClick={() => setRightItems([...rightItems, { name: '', quantity: '', unit: 'किग्रा', isCustom: true }])}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-[#e8f5e9] text-[#056608] rounded-[8px] font-bold text-[13px] active:bg-[#c8e6c9]"
              >
                <Plus size={16} /> नया सामान (Add Custom Item)
              </button>
            </div>
          </div>

          <button 
            onClick={() => setStep(3)}
            className="w-full bg-[#056608] text-white font-bold text-[16px] py-[16px] rounded-[10px] mt-[10px] flex items-center justify-center gap-2 sticky bottom-4 shadow-lg z-10 active:opacity-90"
          >
            भुगतान दर्ज करें (Next to Payment) <ChevronRight size={20} />
          </button>
        </div>
      )}

      {step === 3 && (
        <div className="bg-[#ffffff] p-[20px] rounded-[12px] border border-[#dddfe2] flex flex-col shadow-sm">
          <div className="font-bold text-[18px] text-[#056608] border-b-2 border-[#f0f2f5] pb-[10px] mb-[15px]">
            भुगतान (Payment)
          </div>

          <div className="mb-[12px]">
            <label className="block text-[13px] font-semibold text-[#65676b] mb-[4px]">मजदूरी / सर्विस चार्ज (Service Charge) *</label>
            <div className="relative">
              <span className="absolute left-[12px] top-[14px] text-[#65676b] font-bold">₹</span>
              <input 
                type="number" 
                className="w-full border border-[#dddfe2] rounded-[8px] py-[12px] pl-[30px] pr-[12px] text-[18px] font-bold bg-[#fafafa] outline-none focus:border-[#056608]"
                value={serviceCharge}
                onChange={(e) => setServiceCharge(e.target.value)}
                placeholder="0" 
              />
            </div>
          </div>

          <div className="mb-[12px]">
            <label className="block text-[13px] font-semibold text-[#65676b] mb-[4px]">एडवांस दिया (Advance Paid)</label>
            <div className="relative">
              <span className="absolute left-[12px] top-[14px] text-[#056608] font-bold">₹</span>
              <input 
                type="number" 
                className="w-full border border-[#056608] rounded-[8px] py-[12px] pl-[30px] pr-[12px] text-[18px] font-bold bg-[#f1f8f1] outline-none focus:border-[#056608] text-[#056608]"
                value={advancePaid}
                onChange={(e) => setAdvancePaid(e.target.value)}
                placeholder="0" 
              />
            </div>
          </div>

          <div className="bg-[#f1f8f1] p-[15px] rounded-[8px] border border-[#c8e6c9] flex justify-between items-center mt-[10px]">
            <span className="text-[#1c1e21] font-bold text-[15px]">बाकी राशि (Balance):</span>
            <span className="text-[20px] font-[800] text-[#d32f2f]">
              ₹ {((parseFloat(serviceCharge) || 0) - (parseFloat(advancePaid) || 0)).toLocaleString('en-IN')}
            </span>
          </div>

          <button 
            onClick={handleUpdate}
            className="w-full bg-[#056608] text-white font-bold text-[16px] py-[16px] rounded-[10px] mt-[20px] flex items-center justify-center gap-2 transition-colors active:opacity-90"
          >
            <Save size={20} />
            अपडेट करें (Update Booking)
          </button>
        </div>
      )}
    </div>
  );
}
