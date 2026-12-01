import type { IServiceResponse } from "./authService";

export type IUser = {
    id: string,
    name: string,
    lastName: string,
    email: string,
    phone: string,
}


export async function UserUpdate(id: string, data: Partial<IUser>): Promise<IServiceResponse<IUser>>{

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
export async function getUserById(id: string):Promise<IServiceResponse<null>> {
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