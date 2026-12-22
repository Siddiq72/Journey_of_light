import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import BismillahSplash from './pages/BismillahSplash';
import GamePlayer from './pages/GamePlayer';
import HomeHub from './pages/HomeHub';
import Welcome from './pages/Welcome';

const APP_BG_VIDEO = '/videos/bg-3.mp4';

export default function App() {
  return (
    <AppProvider>
      <div className="relative isolate min-h-screen overflow-x-hidden">
        {/* Full-Page Fixed Ambient Background Video */}
        <video
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 -z-20 h-full w-full object-cover motion-reduce:hidden"
        >
          <source src={APP_BG_VIDEO} type="video/mp4" />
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
