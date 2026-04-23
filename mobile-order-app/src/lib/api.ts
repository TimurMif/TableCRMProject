const BASE_URL = "https://app.tablecrm.com/api/v1";

async function request<T>(endpoint: string, token: string, options?: RequestInit): Promise<T> {
  const url = new URL(`${BASE_URL}${endpoint}`);
  url.searchParams.append("token", token);
  const res = await fetch(url.toString(), options);
  if (!res.ok) throw new Error(await res.text());
  const data = await res.json();

  if (data && typeof data === 'object' && Array.isArray(data.result)) {
    return data.result as T;
  }
  if (Array.isArray(data)) {
    return data as T;
  }
  return data;
}

export async function getContragents(token: string, phone?: string) {
  const endpoint = phone ? `/contragents/?phone=${encodeURIComponent(phone)}` : "/contragents/";
  return request<any[]>(endpoint, token);
}

export async function createContragent(token: string, phone: string, name?: string) {
  return request<any>("/contragents/", token, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ phone, name: name || `Клиент ${phone}` }),
  });
}

export async function getWarehouses(token: string) {
  return request<any[]>("/warehouses/", token);
}

export async function getOrganizations(token: string) {
  return request<any[]>("/organizations/", token);
}

export async function getPayboxes(token: string) {
  return request<any[]>("/payboxes/", token);
}

export async function getPriceTypes(token: string) {
  return request<any[]>("/price_types/", token);
}

export async function getNomenclatures(token: string) {
  return request<any[]>("/nomenclature/", token);
}

export async function createSale(token: string, payload: any) {
  return request<any>("/docs_sales/", token, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify([payload]),
  });
}