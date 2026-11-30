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
    
}

export type Credentials = {
    email: string;
    password: string;
}

interface IAuthContext{
    logged: IUser | null;
    onLogin: (credentials: Credentials)=>Promise<void>;
    onLogout: ()=> void;
}

export const AuthContext = createContext<IAuthContext | null>(null);


interface IAuthProviderProps{
    children: React.ReactNode;
}

export function AuthProvider({children}: IAuthProviderProps){
    const [logged, setLogged] = useState<IUser | null>(null);
   
    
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
    const onLogout = async ()=>{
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

    return(
        <AuthContext.Provider value={{logged, onLogin, onLogout}}>
            {children}
        </AuthContext.Provider>
    );
}