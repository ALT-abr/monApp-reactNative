export type User = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  image: string;
  age?: number;
  phone?: string;
  company?: { title?: string; name?: string; department?: string };
  address?: { city?: string };
};

export const userName = (user: User) => `${user.firstName} ${user.lastName}`;
