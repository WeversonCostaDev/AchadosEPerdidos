import { useContext } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { AuthContext } from "../contexts/AuthContext";

export function AuthenticatedRoute() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("AuthenticatedRoute precisa estar dentro de AuthProvider.");
    }

    if (!context.logged) {
        return <Navigate to="/" replace />;
    }

    return <Outlet />;
}