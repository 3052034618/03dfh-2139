import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Sidebar from './components/layout/Sidebar';
import BoardPage from './pages/BoardPage';
import SuggestionsPage from './pages/SuggestionsPage';
import RecordsPage from './pages/RecordsPage';

function App() {
  return (
    <BrowserRouter>
      <div className="flex h-screen w-screen bg-board-bg overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-hidden">
          <Routes>
            <Route path="/" element={<BoardPage />} />
            <Route path="/suggestions" element={<SuggestionsPage />} />
            <Route path="/records" element={<RecordsPage />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
