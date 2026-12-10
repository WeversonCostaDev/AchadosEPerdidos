import { createContext, useState, useEffect } from "react";
import { getCurrentUser } from "../services/authService";
import {login, logout} from "../services/authService";
import { toast } from "sonner";
import type {UsuarioPublico} from "../types/user";

export type Credentials = {
    email: string;
    password: string;
}

interface IAuthContext {
    logged: UsuarioPublico | null;
    setUser: (user: UsuarioPublico) => void;
    onLogin: (credentials: Credentials) => Promise<UsuarioPublico | null>;
    onLogout: () => void;
}

export const AuthContext = createContext<IAuthContext | null>(null);

interface IAuthProviderProps{
    children: React.ReactNode;
}

export function AuthProvider({children}: IAuthProviderProps){
    const [logged, setLogged] = useState<UsuarioPublico | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    
    const setUser = (user: UsuarioPublico) => {
        setLogged(user);
    }
    
    useEffect(() => {
        async function verifyUser() {
            try {
                const user = await getCurrentUser();
                setLogged(user);
            }
            catch (error) {
                console.error("Erro ao verificar autenticação:", error);
                setLogged(null);
            }
            finally{
                setLoading(false);
            }
        }

    verifyUser();
}, []);

    const onLogin = async (credentials: Credentials) => {
    try {
        const response = await login(credentials);

        setLogged(response.data);
        toast.success(response.message);

        return response.data;
    }
    catch (error) {
        if (error instanceof Error)
            toast.error(error.message);

        return null;
    }
    };
    const onLogout = () =>{
        try
        {
            const response= logout();
            setLogged(null);
            toast.success(response.message);
        }
        catch(error){
            if(error instanceof Error)
                toast.error(error.message);
        }
    }

    if(loading){
        return(<p>Carregando...</p>);
    }

    return(
        <AuthContext.Provider value={{logged, setUser, onLogin, onLogout}}>
            {children}
        </AuthContext.Provider>
    );
}