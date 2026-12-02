import { createContext, useState, useEffect } from "react";
import { getCurrentUser } from "../services/authService";
import {login, logout} from "../services/authService";
import { toast } from "sonner";

export interface IUser {
    id: string;
    name: string;
    lastName: string,
    email: string;
    phone: string,
    avatarUrl?: string,
}

export type Credentials = {
    email: string;
    password: string;
}

interface IAuthContext{
    logged: IUser | null;
    setUser: (user: IUser) => void;
    onLogin: (credentials: Credentials)=>Promise<void>;
    onLogout: ()=> Promise<void>;
}

export const AuthContext = createContext<IAuthContext | null>(null);

interface IAuthProviderProps{
    children: React.ReactNode;
}

export function AuthProvider({children}: IAuthProviderProps){
    const [logged, setLogged] = useState<IUser | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    
    const setUser = (user: IUser) => {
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

    const onLogin = async (credentials: Credentials) =>{
        try{
            const response = await login(credentials);
            setLogged(response.data);
            console.log(logged);
            toast.success(response.message);
        }
        catch(error){
            if(error instanceof Error)
                toast.error(error.message);
        }
    }
    const onLogout = async () =>{
        try
        {
            const response= await logout();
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