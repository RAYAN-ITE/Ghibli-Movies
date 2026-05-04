import { useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import MovieDetail from "./pages/MovieDetail";

/**
 * App — root component with routing and shared search state.
 * The Navbar is rendered on all pages; search state is lifted here
 * so it can be shared between Navbar and Home page.
 */
export default function App() {
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-950 text-white">
        <Navbar onSearch={setSearchQuery} searchValue={searchQuery} />
        <Routes>
          <Route
            path="/"
            element={
              <Home searchQuery={searchQuery} setSearch={setSearchQuery} />
            }
          />
          <Route path="/movie/:id" element={<MovieDetail />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
