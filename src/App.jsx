import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import BismillahSplash from './pages/BismillahSplash';
import GamePlayer from './pages/GamePlayer';
import HomeHub from './pages/HomeHub';
import Welcome from './pages/Welcome';

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<BismillahSplash />} />
          <Route path="/welcome" element={<Welcome />} />
          <Route path="/home" element={<HomeHub />} />
          <Route path="/play/:gameId" element={<GamePlayer />} />
          <Route path="*" element={<Navigate to="/welcome" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
