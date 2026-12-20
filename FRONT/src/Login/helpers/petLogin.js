import axios from 'axios';


export async function createUsuario(usuarioData) {
    console.log(usuarioData)
    const url = `/register`;
    const resp = await axios.post(url, usuarioData);
    return resp.data;
}
