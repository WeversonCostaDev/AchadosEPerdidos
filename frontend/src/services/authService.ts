
import type {UsuarioPublico} from "../types/user";
import type { Credentials } from "../contexts/AuthContext";
import type { IServiceResponse } from "../types/service";

export async function login(credentials:Credentials): Promise<IServiceResponse<UsuarioPublico>>{

    const dataLogin = {
        email: credentials.email,
        senha: credentials.password
    }

    const response = await fetch ("/api/auth/login", {
       "method": "POST",
       "headers": {
            "Content-Type": "application/json"
       },
    
       body: JSON.stringify(dataLogin)
    }); 

    const data = await response.json();

    if(!response.ok)
        throw new Error( data.mensagem || "Falha ao realizar login");

    const serviceResponse:IServiceResponse<UsuarioPublico> = {
        message: data.mensagem,
        data: data.usuario,
    }

    sessionStorage.setItem("token",data.token);

    return serviceResponse;
}

export async function getCurrentUser():Promise<UsuarioPublico | null>{
    const token = sessionStorage.getItem("token");

    if(!token)
        return null;

    const response = await fetch("/api/auth/me", {
        method: "GET",
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

    if(response.status === 401){
        sessionStorage.removeItem("token");
        return null;
    }

    if (!response.ok)
        throw new Error("Falha ao recuperar sessão");

    const data: {usuario: UsuarioPublico} = await response.json();
    return data.usuario;
}

export function logout(): IServiceResponse<null>{
    sessionStorage.removeItem("token");

    const serviceResponse: IServiceResponse<null> = {
        message: "Logout realizado com sucesso!",
        data: null,
    }

    return serviceResponse;
}

//adicionar regras -> nome 3dig. senha min 1 letra, 1 numero e 8carcteres.
export async function register(credentials:Credentials): Promise<IServiceResponse<UsuarioPublico>>{
    const obj = {
        nomeUsuario: credentials.email.split("@")[0],
        email: credentials.email,
        senha: credentials.password,
    }
    const response = await fetch("/api/auth/register",{
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        
        body: JSON.stringify(obj),
    }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.mensagem || "Erro ao realizar cadastro.");
    }
    
    const serviceResponse: IServiceResponse<UsuarioPublico> = {
        message: data.mensagem,
        data: data.usuario,
    }
    
    return serviceResponse;
}