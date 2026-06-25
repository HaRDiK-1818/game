import { Routes, Route, Navigate } from 'react-router-dom';
import MainMenu from './components/ui/MainMenu';
import LobbyBrowser from './components/ui/LobbyBrowser';
import Game from './components/game/Game';

export default function App() {
  return (
    <div className="w-full h-full bg-surface-dark">
      <Routes>
        <Route path="/" element={<MainMenu />} />
        <Route path="/lobby" element={<LobbyBrowser />} />
        <Route path="/game/:matchId" element={<Game />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}
