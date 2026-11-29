import client from "./client";

export async function getUnits(propertyId) {
  const res = await client.get(`/properties/${propertyId}/units`);
  return res.data;
}

export async function getUnit(propertyId, unitId) {
  const res = await client.get(`/properties/${propertyId}/units/${unitId}`);
  return res.data;
}

export async function createUnit(propertyId, data) {
  const res = await client.post(`/properties/${propertyId}/units`, data);
  return res.data;
}

export async function updateUnit(propertyId, unitId, data) {
  const res = await client.put(
    `/properties/${propertyId}/units/${unitId}`,
    data,
  );
  return res.data;
}

export async function deleteUnit(propertyId, unitId) {
  await client.delete(`/properties/${propertyId}/units/${unitId}`);
}
