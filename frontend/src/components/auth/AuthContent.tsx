import { useState } from "react";
import Login from "../login/Login";
import Register from "../register/Register";

function AuthContent() {
    const [screen, setScreen] = useState("login");
    const [showFormLogin, setShowFormLogin] = useState(false);

    return (
        <>
            {screen === "login" ? (
                <Login
                    onRegister={() => setScreen("register")}
                    onBack={() => setShowFormLogin(false)}
                    onForm={() => setShowFormLogin(true)}
                    showForm={showFormLogin}
                />
            ) : (
                <Register
                    onLogin={() => {
                        setScreen("login");
                        setShowFormLogin(true);
                    }}
                />
            )}
        </>
    );
}

export default AuthContent;