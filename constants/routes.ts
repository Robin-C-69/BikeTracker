// constants/routes.ts
import type { Href } from "expo-router";

export const routes = {
  bikeList: (): Href => "/",
  createBike: (): Href => "/bike/create",
  bikeDetail: (bikeId: number): Href => ({
    pathname: "/bike/[bikeId]",
    params: { bikeId: String(bikeId) },
  }),
  editBike: (bikeId: number): Href => ({
    pathname: "/bike/[bikeId]/edit",
    params: { bikeId: String(bikeId) },
  }),
  createPiece: (bikeId: number): Href => ({
    pathname: "/bike/[bikeId]/piece/create",
    params: { bikeId: String(bikeId) },
  }),
  pieceDetail: (bikeId: number, pieceId: number): Href => ({
    pathname: "/bike/[bikeId]/piece/[pieceId]",
    params: { bikeId: String(bikeId), pieceId: String(pieceId) },
  }),
  editPiece: (bikeId: number, pieceId: number): Href => ({
    pathname: "/bike/[bikeId]/piece/[pieceId]/edit",
    params: { bikeId: String(bikeId), pieceId: String(pieceId) },
  }),
  createHistory: (bikeId: number, pieceId: number): Href => ({
    pathname: "/bike/[bikeId]/piece/[pieceId]/history/create",
    params: { bikeId: String(bikeId), pieceId: String(pieceId) },
  }),
  editHistory: (bikeId: number, pieceId: number, historyId: number): Href => ({
    pathname: "/bike/[bikeId]/piece/[pieceId]/history/[historyId]/edit",
    params: {
      bikeId: String(bikeId),
      pieceId: String(pieceId),
      historyId: String(historyId),
    },
  }),
  historyDetail: (bikeId: number, pieceId: number, historyId: number): Href => ({
    pathname: "/bike/[bikeId]/piece/[pieceId]/history/[historyId]",
    params: {
      bikeId: String(bikeId),
      pieceId: String(pieceId),
      historyId: String(historyId),
    }
  })
};
