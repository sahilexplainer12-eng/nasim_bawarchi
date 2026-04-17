import React from 'react';

export default function ReceiptPrint({ booking }: { booking: any }) {
  if (!booking) return null;

  return (
    <div className="p-8 bg-white text-black min-w-[800px] w-[800px] border-0 mx-0">
      <div className="text-center font-bold text-2xl border-b-2 border-black pb-4 mb-4">
        <h1 className="text-4xl mb-2 text-black">बावर्ची नसीम अख्तर</h1>
        <p className="text-sm font-normal text-black">पोलाव, चिकेन, चिल्ली, चिकेन बारा, चिकेन हरियाली, चिकेन बटर, चिकेन सीख, मटन, गोश्त, शाही बिरयानी इत्यादि बनाया जाता है।</p>
        <p className="text-sm font-normal mt-1 text-black">मिलने का पता :- ग्राम- हसनपुरवा, पो०- सरायें, जिला- सिवान (बिहार)</p>
        <p className="text-sm font-normal text-black">दुकान- स्मार्ट होटल, खालिसपुर बाजार, सिवान (बिहार)</p>
        <p className="text-lg mt-2 font-bold text-black">Mob: 9162917951</p>
      </div>

      <div className="flex justify-between mb-6 font-bold text-lg text-black">
        <div>
          <p>ग्राहक का नाम: <span className="font-normal border-b border-dashed border-gray-500 pb-1">{booking.customerName}</span></p>
          <p className="mt-2">पता: <span className="font-normal border-b border-dashed border-gray-500 pb-1">{booking.address || '...........................'}</span></p>
        </div>
        <div className="text-right">
          <p>तारीख: <span className="font-normal border-b border-dashed border-gray-500 pb-1">{booking.functionDate || '................'}</span></p>
          <p className="mt-2">मोबाईल: <span className="font-normal border-b border-dashed border-gray-500 pb-1">{booking.mobile}</span></p>
        </div>
      </div>

      {(booking.leftItems?.length > 0 || booking.rightItems?.length > 0) && (
        <div className="flex gap-4 mb-6 mt-6">
          {/* Left Table */}
          <div className="w-1/2">
            <table className="w-full border-collapse border border-black text-black">
              <thead>
                <tr className="bg-gray-100 divide-x divide-black border-b border-black">
                  <th className="py-2 px-2 text-left w-2/3 border-r border-black">मैटेरियल का नाम</th>
                  <th className="py-2 px-2 text-center w-1/3">मात्रा</th>
                </tr>
              </thead>
              <tbody>
                {booking.leftItems?.map((item: any, idx: number) => (
                  <tr key={idx} className="border-b border-black divide-x divide-black">
                    <td className="py-2 px-2 font-semibold border-r border-black">{item.name}</td>
                    <td className="py-2 px-2 text-center">{item.quantity} {item.unit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

           {/* Right Table */}
           <div className="w-1/2">
            <table className="w-full border-collapse border border-black text-black">
              <thead>
                <tr className="bg-gray-100 divide-x divide-black border-b border-black">
                  <th className="py-2 px-2 text-left w-2/3 border-r border-black">मैटेरियल का नाम</th>
                  <th className="py-2 px-2 text-center w-1/3">मात्रा</th>
                </tr>
              </thead>
              <tbody>
                {booking.rightItems?.map((item: any, idx: number) => (
                  <tr key={idx} className="border-b border-black divide-x divide-black">
                    <td className="py-2 px-2 font-semibold border-r border-black">{item.name}</td>
                    <td className="py-2 px-2 text-center">{item.quantity} {item.unit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="flex justify-between items-end mt-8 border-t-2 border-black pt-6 text-black">
        <div className="w-1/3">
          <p className="font-bold text-xl border-t border-dashed border-black pt-2 text-center">हस्ताक्षर साटातर्त्ता</p>
        </div>
        <div className="w-1/2 text-right text-lg font-bold space-y-3">
          <p>मजदूरी (Working Charge): <span className="font-bold inline-block min-w-32 border-b border-dashed border-gray-500 pb-1 text-center">₹{booking.serviceCharge || 0}</span></p>
          <p>जमा (Advance Paid): <span className="font-normal inline-block min-w-32 border-b border-dashed border-gray-500 pb-1 text-center">₹{booking.advancePaid || 0}</span></p>
          <p className="text-xl">बाकी (Balance): <span className="font-bold inline-block min-w-32 border-b border-dashed border-gray-500 pb-1 text-center text-red-600">₹{(booking.serviceCharge || 0) - (booking.advancePaid || 0)}</span></p>
        </div>
      </div>
      <div className="text-right mt-14 mb-4 pr-10 text-black">
        <p className="font-bold text-xl inline-block border-t border-dashed border-black pt-2 pr-10 pl-10 text-center">हस्ताक्षर बावर्ची</p>
      </div>
    </div>
  );
}
