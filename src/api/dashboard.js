import client from "./client";

export async function getPaymentsOverview() {
  const res = await client.get("/dashboard/payments");
  return res.data;
}
