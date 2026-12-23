import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import BismillahSplash from './pages/BismillahSplash';
import GamePlayer from './pages/GamePlayer';
import HomeHub from './pages/HomeHub';
import Welcome from './pages/Welcome';

const DESKTOP_BG_VIDEO = '/videos/bg-3.mp4';
const MOBILE_BG_VIDEO = '/videos/mob-bg-1.mp4';

export default function App() {
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 768px)').matches : true
  );

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mediaQuery = window.matchMedia('(min-width: 768px)');
    const handleChange = (event) => {
      setIsDesktop(event.matches);
    };

    setIsDesktop(mediaQuery.matches);
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  const bgVideoSrc = isDesktop ? DESKTOP_BG_VIDEO : MOBILE_BG_VIDEO;

  return (
    <AppProvider>
      <div className="relative isolate min-h-screen overflow-x-hidden">
        {/* Full-Page Fixed Ambient Background Video (loads only one source based on viewport) */}
        <video
          key={bgVideoSrc}
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 -z-20 h-full w-full object-cover motion-reduce:hidden"
        >
          <source src={bgVideoSrc} type="video/mp4" />
        </video>

        {/* App Router & Pages */}
        <div className="relative z-0">
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<BismillahSplash />} />
              <Route path="/welcome" element={<Welcome />} />
              <Route path="/home" element={<HomeHub />} />
              <Route path="/play/:gameId" element={<GamePlayer />} />
              <Route path="*" element={<Navigate to="/welcome" replace />} />
            </Routes>
          </BrowserRouter>
        </div>
      </div>
    </AppProvider>
  );
}
