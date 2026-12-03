import type { IServiceResponse } from "../types/service";
import type{ IUser } from "../types/user";


export async function UserUpdate(id: number, data: Partial<IUser>): Promise<IServiceResponse<IUser>>{

    const response = await fetch(`/api/users/${id}`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    });
    
    const result = await response.json();

    return {
        message: result.message,
        data: result.user,
    } 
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
    id: number,
    file: File
): Promise<IServiceResponse<IUser>> {

    const formData = new FormData();
    formData.append("avatar", file);

    const response = await fetch(`/api/users/${id}/avatar`, {
        method: "PATCH",
        credentials: "include",
        body: formData
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Erro ao atualizar foto de perfil.");
    }

    return {
        message: data.message,
        data: data.user
    };
}