import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { socket } from './lib/socket';
import { toast, Toaster } from 'sonner';

const queryClient = new QueryClient();

socket.on('connect', () => {
  console.log('Socket.IO connected! (from main.tsx)');
});

socket.on('disconnect', () => {
  console.log('Socket.IO disconnected. (from main.tsx)');
});

socket.on('new-alert', (value) => {
  console.log("--- NEW ALERT RECEIVED ---", value);
  if (value?.title) {
    toast.success(value.title, {
      description: value?.source ? `${value.source} • ${new Date(value.publishedAt || Date.now()).toLocaleString()}` : undefined,
      action: value?.link ? {
        label: 'Open',
        onClick: () => window.open(value.link, '_blank')
      } : undefined
    });
  }
});

createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={queryClient}>
    <App />
    <Toaster richColors position="top-right" />
  </QueryClientProvider>
);