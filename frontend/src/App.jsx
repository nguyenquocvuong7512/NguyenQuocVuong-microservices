import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import MenuListPage from "./pages/client/MenuListPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/menu" replace />} />
        <Route path="/menu" element={<MenuListPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;