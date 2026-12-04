import type { IServiceResponse } from "../types/service";
import type{UsuarioPublico } from "../types/user";


export async function UserUpdate(data: Partial<UsuarioPublico>): Promise<IServiceResponse<UsuarioPublico>>{
    const token = sessionStorage.getItem("token");
    // ESTE MÉTODO PRECISA RECEBER ATUALIZAÇÃO PARA ACEITAR OUTROS CAMPOS
    const teste = {
        "nomeUsuario": "alterado"
    }

    const response = await fetch(`/api/perfil/`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(teste)
    });
    
    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.mensagem || "Erro ao atualizar perfil.");
    }

    return {
        message: result.mensagem,
        data: result.usuario,
    }; 
}
export async function getUserById(id: number):Promise<IServiceResponse<null>> {
    const response = await fetch(`/api/users/getById${id}`,{
        method: "GET",
        headers: 
        {
            "Content-Type": "application/json"
            
        }
    })

    const data = await response.json();

    const result: IServiceResponse<null> = {
        message: data.message,
        data: null,
    }
    return result;
}

export async function updateUserAvatar(
    file: File
): Promise<IServiceResponse<UsuarioPublico>> {

    const token = sessionStorage.getItem("token");

    const formData = new FormData();
    formData.append("avatar", file);

    const response = await fetch(`/api/perfil/avatar`, {
        method: "PUT",
        headers: {
            "Authorization": `Bearer ${token}`
        },
        body: formData
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.mensagem || "Erro ao atualizar foto de perfil.");
    }

    return {
        message: data.mensagem,
        data: data.usuario
    };
}