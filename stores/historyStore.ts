import { create } from "zustand";
import { MaintenanceHistoryWithType } from "@/database/models/MaintenanceHistoryModel";

interface MaintenanceHistoryStore {
  // keyed by pieceId for easy lookup
  historyByPiece: Record<number, MaintenanceHistoryWithType[]>;
  addHistoryEntry: (pieceId: number, entry: MaintenanceHistoryWithType) => void;
  setHistoryForPiece: (
    pieceId: number,
    entries: MaintenanceHistoryWithType[],
  ) => void;
  updateHistoryEntry: (
    pieceId: number,
    updatedEntry: MaintenanceHistoryWithType,
  ) => void;
  removeOneHistoryEntryForAPiece: (pieceId: number, entryId: number) => void;
  removeAllHistoryEntriesForAPiece: (pieceId: number) => void;
}

const toTime = (date: string) => {
  const time = new Date(date.replace(" ", "T")).getTime();
  return Number.isNaN(time) ? 0 : time;
};

const sortByDate = (entries: MaintenanceHistoryWithType[]) =>
  [...entries].sort((a, b) => toTime(b.date) - toTime(a.date) || a.id - b.id);

export const useMaintenanceHistoryStore = create<MaintenanceHistoryStore>((set) => ({
  historyByPiece: {},
  setHistoryForPiece: (pieceId, entries) =>
    set((state) => ({
      historyByPiece: {
        ...state.historyByPiece,
        [pieceId]: sortByDate(entries),
      },
    })),
  addHistoryEntry: (pieceId, entry) =>
    set((state) => ({
      historyByPiece: {
        ...state.historyByPiece,
        [pieceId]: sortByDate([...(state.historyByPiece[pieceId] ?? []), entry]),
      },
    })),
  updateHistoryEntry: (pieceId, updatedEntry) =>
    set((state) => ({
      historyByPiece: {
        ...state.historyByPiece,
        [pieceId]: (state.historyByPiece[pieceId] ?? []).map((e) =>
          e.id === updatedEntry.id ? updatedEntry : e,
        ),
      },
    })),
  removeOneHistoryEntryForAPiece: (pieceId, entryId) =>
    set((state) => ({
      historyByPiece: {
        ...state.historyByPiece,
        [pieceId]: (state.historyByPiece[pieceId] ?? []).filter(
          (e) => e.id !== entryId,
        ),
      },
    })),
  removeAllHistoryEntriesForAPiece: (pieceId: number) =>
    set((state) => {
      const { [pieceId]: _, ...rest } = state.historyByPiece;
      return { historyByPiece: rest };
    }),
}));
