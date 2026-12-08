import { Routes, Route } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import Home from "../pages/Home";
import Account from "../pages/account";
import Register from "../pages/Register";
import LoginPage from "../pages/LoginPage";
import AdminRoute from "./AdminRoute";
import AdminPage from "../pages/AdminPage";

// Define as rotas e quais páginas devem ser exibidas.
function AppRoutes() {
    return (
        <Routes>
            <Route element={<MainLayout />}>
                <Route path="/" element={<Home />} />
                <Route path="/Account" element={<Account />} />
                <Route path="/register" element={<Register />} />
                <Route path="/login" element={<LoginPage />} />

                <Route element={<AdminRoute/>}>
                    <Route path="/admin" element={<AdminPage />} />
                </Route>

            </Route>
        </Routes>
    );
}

export default AppRoutes;