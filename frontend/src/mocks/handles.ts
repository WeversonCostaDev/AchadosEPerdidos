import {http, HttpResponse} from "msw";

const users: Array<IUser> = [{id: 1, name: "zezim", lastName: "zuza", email: "zezim@gmail.com", password: "123", phone: null}];

type IUser = {
    id: number,
    name: string,
    lastName: string,
    email: string,
    phone?: string | null,
    password: string,
    avatarUrl?: string
}

export const handlers = [
    http.post("/api/auth/login", async (httpcontext) => {

        const { email, password } = await httpcontext.request.json() as {
            email: string;
            password: string;
        };

        console.log("Usuários cadastrados:", users);
        console.log("E-mail recebido:", email);
        console.log("Senha recebida:", password);

        const user = users.find(u => u.email === email && u.password === password);

        if(!user) {
            return HttpResponse.json(
                {message: "E-mail ou senha incorretos"},
                {status: 401},
            )
        }

        const token = `${String(crypto.randomUUID())}.${btoa(JSON.stringify(user))}`;
        const data = {
            id: user.id,
            name: user.name,
            lastName: user.lastName,
            email: user.email,
            phone: user.phone,
            avatarUrl: user.avatarUrl
        }

        return HttpResponse.json(
            {   message: "Login realizado com sucesso!",
                data: data,
            },
            {
                status: 200,
                headers: {
                    "Set-Cookie": `token=${token}; HttpOnly; Path=/;SameSite=Lax`
                }
            }
        );
        
    }),
    // RECUPERAÇÃO DA SESSÃO
    http.get("/api/auth/me", ({ cookies }) => {
        const token = cookies.token;

        if (!token) {
            return HttpResponse.json(
                { message: "Não autenticado" },
                { status: 401 }
            );
        }

        const [, payloadCodificado] = token.split(".");

        const payload = JSON.parse(atob(payloadCodificado));

        return HttpResponse.json(payload);
    }),

    http.post("/api/auth/logout", async ()=>{
        return HttpResponse.json(
            {
                message: "Logout realizado com sucesso!",
            },
            {
                status:200,
                headers: {
                    "Set-Cookie": "token=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0"
                }
            }
        );
    }),
    http.post("/api/auth/register", async(httpcontext)=> {
        const {email, password} = await httpcontext.request.json() as {email: string, password: string}; 
        
        const userFinded = users.find(u => u.email === email);
        
        if(userFinded){
             return HttpResponse.json(
            { message: "Já existe uma conta com este endereço de email!" },
            { status: 409 }
        );
        }

        const user: IUser = {
            id: Date.now(),
            name: "UserName",
            lastName: "UserLastName",
            email: email,
            password: password,
        }

        users.push(user);

        return HttpResponse.json({
            message: "Cadastro realizado!",
            user: user
        },
        {
            status: 201
        });
    }),
    http.patch("/api/users/:id", async(httpcontext)=> {
        const id = Number(httpcontext.params.id);
        const userData = await httpcontext.request.json() as Partial<IUser>;

        const user = users.find(u => u.id === id) as IUser;

        if(!user){
            return HttpResponse.json(
                {message: "Usuário não encontrado!"},
                {status: 404}
            );
        }

        userData.name ? user.name = userData.name : null;
        userData.email ? user.email = userData.email : null;
        userData.lastName ? user.lastName = userData.lastName : null;
        userData.phone ? user.phone = userData.phone : null;
        userData.avatarUrl ? user.avatarUrl = userData.avatarUrl : null;

        const userUpdated = {
            id: user.id,
            name: user.name,
            lastName: user.lastName,
            email: user.email,
            phone: user.phone,
            avatarUrl: user.avatarUrl,
        }

        return HttpResponse.json(
            {
                message: "Usuário atualizado com sucesso!",
                user: userUpdated
            },
            {status: 200},
        );
    }),
    http.get("/api/users/:id", async(httpcontext) => {
        const id = Number(httpcontext.params.id);
        const user = users.find(u => u.id === id);

        if(!user){
            HttpResponse.json(
                {message: "Usuário não encontrado!"},
                {status: 404}
            );
        }
        return HttpResponse.json(
            {
                message: "Usuário encontrado!",
                user: user
            },
            {status: 200}
        );
    }),

    http.patch("/api/users/:id/avatar", async (httpcontext) => {
    const id = Number(httpcontext.params.id);

    const formData = await httpcontext.request.formData();
    const avatar = formData.get("avatar");

    const user = users.find(u => u.id === id);

    if (!user) {
        return HttpResponse.json(
            { message: "Usuário não encontrado!" },
            { status: 404 }
        );
    }

    if (!(avatar instanceof File)) {
        return HttpResponse.json(
            { message: "Nenhuma imagem foi enviada!" },
            { status: 400 }
        );
    }

    // Simula a URL que seria gerada pelo backend real.
    user.avatarUrl = URL.createObjectURL(avatar);

    const userUpdated = {
        id: user.id,
        name: user.name,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        avatarUrl: user.avatarUrl
    };

    return HttpResponse.json(
        {
            message: "Foto de perfil atualizada com sucesso!",
            user: userUpdated
        },
        { status: 200 }
    );
}),
];