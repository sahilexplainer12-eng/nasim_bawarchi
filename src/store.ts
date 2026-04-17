import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Booking } from './types';

interface AppState {
  bookings: Booking[];
  telegramChatId: string | null;
  addBooking: (booking: Booking) => void;
  updateBooking: (id: string, updatedBooking: Partial<Booking>) => void;
  deleteBooking: (id: string) => void;
  setTelegramChatId: (id: string | null) => void;
  restoreBookings: (bookings: Booking[]) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      bookings: [],
      telegramChatId: null,
      addBooking: (booking) =>
        set((state) => ({ bookings: [booking, ...state.bookings] })),
      updateBooking: (id, updatedBooking) =>
        set((state) => ({
          bookings: state.bookings.map((b) =>
            b.id === id ? { ...b, ...updatedBooking } : b
          ),
        })),
      deleteBooking: (id) =>
        set((state) => ({
          bookings: state.bookings.filter((b) => b.id !== id),
        })),
      setTelegramChatId: (id) => set({ telegramChatId: id }),
      restoreBookings: (bookings) => set({ bookings }),
    }),
    {
      name: 'nasim-bawarchi-storage',
    }
  )
);
