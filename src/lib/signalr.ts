import * as signalR from "@microsoft/signalr";

const BASE_URL = "https://localhost:7108";

export const connection = new signalR.HubConnectionBuilder()
  .withUrl(`${BASE_URL}/chatHub`, {
    withCredentials: true,
  })
  .withAutomaticReconnect()
  .build();