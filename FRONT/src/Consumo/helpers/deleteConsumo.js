import axios from 'axios'


export const deleteConsumo=async (id) => {
    await axios.delete(`/consumo/${id}`)
};