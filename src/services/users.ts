import type { User } from "../types/user";

const API_URL = "https://dummyjson.com/users";

async function readJson<T>(response: Response): Promise<T> {
  if (!response.ok) throw new Error(`Erreur serveur (${response.status})`);
  return response.json() as Promise<T>;
}

export async function fetchUsers(): Promise<User[]> {
  const response = await fetch(`${API_URL}?limit=30`);
  const data = await readJson<{ users: User[] }>(response);
  return data.users;
}

export async function fetchUser(id: string): Promise<User> {
  const response = await fetch(`${API_URL}/${encodeURIComponent(id)}`);
  return readJson<User>(response);
}

export async function createUser(firstName: string, email: string): Promise<User> {
  const response = await fetch(`${API_URL}/add`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ firstName, email }),
  });
  return readJson<User>(response);
}
