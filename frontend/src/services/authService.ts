
import type {IUser} from "../contexts/AuthContext";
import type { Credentials } from "../contexts/AuthContext";

export interface IServiceResponse<T> {
    message: string;
    data: T;
}

export async function login(credentials:Credentials): Promise<IServiceResponse<IUser>>{

    const response = await fetch ("/api/auth/login", {
       "method": "POST",
       "headers": {
            "Content-Type": "application/json"
       },
       credentials: "include",
       body: JSON.stringify(credentials)
    }); 

    const data = await response.json();

    if(!response.ok)
        throw new Error( data.message || "Falha ao realizar login");

    const serviceResponse:IServiceResponse<IUser> = {
        message: data.message,
        data: data.data,
    }
    return serviceResponse;
}

export async function getCurrentUser():Promise<IUser | null>{
    const response = await fetch("/api/auth/me", {
        method: "GET",
        credentials: "include"
    });

    if(response.status === 401)
        return null;

    if (!response.ok)
        throw new Error("Falha ao recuperar sessão");

    const user: IUser = await response.json();
    
    return user;
}

export async function logout(): Promise<IServiceResponse<null>>{
    const response = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
    });

    const data = await response.json();

    if(!response.ok) throw new Error( data.message ||"Erro ao tentar deslogar!");
    
    const serviceResponse: IServiceResponse<null> = {
        message: data.message,
        data: null,
    }    
    return serviceResponse;
}

export async function register(credentials:Credentials): Promise<IServiceResponse<IUser>>{
    const response = await fetch("/api/auth/register",{
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify(credentials),
    }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Erro ao realizar cadastro.");
    }
    
    const serviceResponse: IServiceResponse<IUser> = {
        message: data.message,
        data: data.user,
    }
    
    return serviceResponse;
}