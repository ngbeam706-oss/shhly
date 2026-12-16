import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Home } from '@/pages/Home';
import { About } from '@/pages/About';
import { Privacy } from '@/pages/Privacy';
import { Terms } from '@/pages/Terms';
import { Contact } from '@/pages/Contact';
import { ChatRoom } from '@/pages/ChatRoom';
import { InvalidRoom } from '@/pages/InvalidRoom';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/:slug" element={<ChatRoom />} />
        <Route path="*" element={<InvalidRoom />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
