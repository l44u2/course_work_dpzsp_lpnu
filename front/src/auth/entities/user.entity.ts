export type UserRole = 'user' | 'admin';

export interface User {
    id: number;
    name: string;
    email: string;
    role: UserRole;
    isStudent: boolean;
    createdAt: string;
}
