import { Navigate, Route, Routes } from "react-router-dom";
import NavBar from "./components/NavBar";
import ProtectedRoute from "./components/ProtectedRoute";
import { useAuth } from "./context/AuthContext";
import LoginPage from "./pages/LoginPage";
import BookParcelPage from "./pages/BookParcelPage";
import MyParcelsPage from "./pages/MyParcelsPage";

export default function App() {
  const { customer } = useAuth();

  return <div className="container">
    {customer && <NavBar />}
    <Routes>
      <Route path="/" element={customer ? <Navigate to="/book" replace /> : <LoginPage />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/book" element={<BookParcelPage />} />
        <Route path="/my-parcels" element={<MyParcelsPage />} />
      </Route>
      <Route path="*" element={<section className="panel"><h1>404 - Page not found</h1></section>} />
    </Routes>
  </div>;
}
