import axios from 'axios';

export async function getPlato(id) {
  var url = `/plato/${id}`;
  const resp = await axios.get(url);
  return resp.data;
}