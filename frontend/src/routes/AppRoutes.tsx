import { Routes, Route } from "react-router-dom";

import MainLayout from "../layouts/MainLayout";
import AdminLayout from "../layouts/AdminLayout";

import Home from "../pages/Home";
import Account from "../pages/account";
import Register from "../pages/Register";
import LoginPage from "../pages/LoginPage";
import AdminPage from "../pages/AdminPage";

import AdminRoute from "./AdminRoute";
import { AuthenticatedRoute } from "./AuthenticatedRoute";

function AppRoutes() {
    return (
        <Routes>
            {/* Rotas públicas */}
            <Route element={<MainLayout />}>
                <Route path="/" element={<Home />} />
                <Route path="/register" element={<Register />} />
                <Route path="/login" element={<LoginPage />} />
            </Route>

            {/* Rotas autenticadas */}
            <Route element={<MainLayout />}>
                <Route element={<AuthenticatedRoute />}>
                    <Route path="/account" element={<Account />} />
                </Route>
            </Route>

            {/* Rotas administrativas */}
            <Route element={<AdminRoute />}>
                <Route element={<AdminLayout />}>
                    <Route path="/admin" element={<AdminPage />} />
                </Route>
            </Route>
        </Routes>
    );
}

export default AppRoutes;