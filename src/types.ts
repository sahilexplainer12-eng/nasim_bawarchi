export type ItemRow = {
  name: string;
  quantity: string;
  unit: string;
};

export type Booking = {
  id: string;
  customerName: string;
  mobile: string;
  address: string;
  functionType: string;
  functionDate: string;
  numberOfPeople: number | string;
  leftItems: ItemRow[];
  rightItems: ItemRow[];
  serviceCharge: number;
  advancePaid: number;
  status: 'Pending' | 'Confirmed' | 'Completed';
  createdAt: string;
};
