import Head from 'next/head';
import Sidebar from './Sidebar';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/router';

export default function Layout({ children }) {
  const router = useRouter();
  
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex overflow-hidden relative transition-colors duration-500">
      <Head>
        <title>IT Unit | Pro Pyramakerz Global</title>
        <meta name="description" content="IT Asset Management Portal — Pro Pyramakerz Global" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" rel="stylesheet" />
      </Head>

      {/* Soft decorative background blobs */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-[600px] h-[600px] bg-orange-100 rounded-full blur-[100px] opacity-40" />
        <div className="absolute -bottom-40 -left-40 w-[600px] h-[600px] bg-amber-100 rounded-full blur-[100px] opacity-40" />
      </div>

      <Sidebar />

      <main className="flex-1 ml-64 p-8 overflow-x-hidden z-10 relative custom-scrollbar overflow-y-auto max-h-screen">
        <AnimatePresence mode="wait">
          <motion.div
            key={router.pathname}
            initial={{ opacity: 0, y: 16, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -16, filter: 'blur(8px)' }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="max-w-[1600px] mx-auto pb-12"
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
