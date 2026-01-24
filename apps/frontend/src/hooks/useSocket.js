// import { io } from "socket.io-client";

// let socket = null;

// export const connectWithToken = (token) => {
//   if (!token) {
//     console.warn("connectWithToken: No token provided");
//     return null;
//   }

//   // Disconnect existing socket if open
//   if (socket && socket.connected) {
//     socket.disconnect();
//   }

//   // Create new socket connection
//   socket = io("http://localhost:5001", {
//     transports: ["websocket"],
//     query: { token },
//     withCredentials: true,
//   });

//   socket.on("connect", () => {
//     console.log("✅ Socket connected:", socket.id);
//   });

//   socket.on("disconnect", (reason) => {
//     console.warn("🔌 Socket disconnected:", reason);
//   });

//   socket.on("connect_error", (err) => {
//     console.error("❌ Socket connection error:", err.message);
//   });

//   return socket;
// };

// export const getSocket = () => socket;

// export default socket;
