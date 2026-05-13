import '@/styles/globals.css';
import { SessionProvider } from 'next-auth/react';
import { useEffect } from 'react';
import { SWRConfig } from 'swr';
import { localStorageProvider } from '@/lib/offline-sync';

// Global SWR fetcher
const fetcher = (url) => fetch(url).then((res) => res.json());

export default function App({ Component, pageProps: { session, ...pageProps } }) {
  useEffect(() => {
    // Disable Right-Click Context Menu
    const handleContextMenu = (e) => {
      e.preventDefault();
    };

    // Disable Developer Tools Shortcuts (F12, Ctrl+Shift+I, Ctrl+U, etc.)
    const handleKeyDown = (e) => {
      if (
        e.keyCode === 123 || // F12
        (e.ctrlKey && e.shiftKey && (e.keyCode === 73 || e.keyCode === 67 || e.keyCode === 74)) || // Ctrl+Shift+I, C, J
        (e.ctrlKey && e.keyCode === 85) // Ctrl+U
      ) {
        e.preventDefault();
      }
    };

    // Advanced Anti-DevTools Trap (Detects if opened from Menu)
    const antiDevTools = setInterval(() => {
      const start = performance.now();
      // Blocks DevTools immediately by pausing execution
      debugger; 
      const end = performance.now();
      
      // If paused, execution time will be significantly delayed
      if (end - start > 100) {
        document.body.innerHTML = `
          <div style="background:#0f172a;color:#ef4444;height:100vh;width:100vw;display:flex;flex-direction:column;align-items:center;justify-content:center;z-index:99999;position:fixed;top:0;left:0;">
            <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="margin-bottom:20px;"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path><path d="M12 9v4"></path><path d="M12 17h.01"></path></svg>
            <h1 style="font-family:mono, sans-serif;font-size:3rem;font-weight:900;text-transform:uppercase;letter-spacing:5px;margin:0;">Security Violation</h1>
            <p style="font-family:mono, sans-serif;font-size:1.2rem;opacity:0.8;">Developer tools are strictly prohibited. Your session is monitored.</p>
          </div>
        `;
      }
    }, 1000);

    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      clearInterval(antiDevTools);
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);
  
  return (
    <SessionProvider session={session}>
      <SWRConfig 
        value={{ 
          fetcher,
          provider: localStorageProvider,
          revalidateOnFocus: true, // Auto refetch when tab is active
          revalidateOnReconnect: true, // Auto refetch when internet comes back
        }}
      >
        <Component {...pageProps} />
      </SWRConfig>
    </SessionProvider>
  );
}
