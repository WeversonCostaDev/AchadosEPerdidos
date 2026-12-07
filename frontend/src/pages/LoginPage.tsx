import { useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../contexts/AuthContext";
import AuthContent from "../components/auth/AuthContent";
import "./LoginPage.css";
//adicionado modificacao

function LoginPage() {
    const context = useContext(AuthContext);
    const navigate = useNavigate();

    if (!context) {
        throw new Error("LoginPage precisa estar dentro de AuthProvider.");
    }

    useEffect(() => {
        if (context.logged) {
            navigate("/");
        }
    }, [context.logged, navigate]);

    return (
        <section className="auth-container">
            <AuthContent />
        </section>
    );
}

export default LoginPage;