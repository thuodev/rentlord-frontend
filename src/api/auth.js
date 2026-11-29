import client from "./client";

export async function registerLandlord(data) {
  const res = await client.post("/auth/register", data);
  return res.data;
}

export async function loginLandlord(data) {
  const res = await client.post("/auth/login", data);
  return res.data;
}
