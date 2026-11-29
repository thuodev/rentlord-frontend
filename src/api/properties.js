import client from "./client";

export async function getProperties() {
  const res = await client.get("/properties");
  return res.data;
}

export async function getProperty(id) {
  const res = await client.get(`/properties/${id}`);
  return res.data;
}

export async function createProperty(data) {
  const res = await client.post("/properties", data);
  return res.data;
}

export async function updateProperty(id, data) {
  const res = await client.put(`/properties/${id}`, data);
  return res.data;
}

export async function deleteProperty(id) {
  await client.delete(`/properties/${id}`);
}
