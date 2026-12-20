import axios from 'axios';

export async function getProducto(id) {
  var url = `/producto/${id}`;
  const resp = await axios.get(url);
  return resp.data;
}