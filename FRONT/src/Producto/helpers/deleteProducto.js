import axios from 'axios'


export const deleteProducto =async (id) => {
    await axios.delete(`/producto/${id}`)
};