import axios from 'axios'


export const deletePlato =async (id) => {
    await axios.delete(`/plato/${id}`)
};