
import { useContext, useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { getCurrentUser } from "../services/authService";
import { AuthContext } from "../contexts/AuthContext";

type StatusVerificacao = "verificando" | "autorizado" | "negado" | "nao-autenticado" | "erro";

function AdminRoute() {
    const context = useContext(AuthContext);
    const [status, setStatus] = useState<StatusVerificacao>("verificando");

    useEffect(() => {
        async function verificarAcesso() {
            if(!context) throw new Error("AdminRoute precisa estar dentro de um AuthContext.");

            try {
                const usuario = await getCurrentUser();

                if (!usuario) {
                    setStatus("nao-autenticado");
                    return;
                }
                
                context.setUser(usuario);

                if (usuario.perfil === "admin") {
                    setStatus("autorizado");
                } else {
                    setStatus("negado");
                }
            } catch (error) {
                console.error("Erro ao verificar acesso administrativo:", error);
                setStatus("erro");
            }
        }

        verificarAcesso();
    }, []);

    if (status === "verificando") {
        return <p>Verificando acesso...</p>;
    }

    if (status === "nao-autenticado") {
        return <Navigate to="/login" replace />;
    }

    if (status === "negado") {
        return <Navigate to="/" replace />;
    }

    if (status === "erro") {
        return <p>Não foi possível verificar seu acesso. Tente novamente.</p>;
    }

    return <Outlet />;
}

export default AdminRoute;
