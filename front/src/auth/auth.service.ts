import { http } from '../common/http.ts';
import type { User } from './entities/user.entity.ts';
import type { LoginDto } from './dto/login.dto.ts';
import type { RegisterDto } from './dto/register.dto.ts';

export const authService = {
    register(dto: RegisterDto) {
        return http.post<User>('/auth/register', dto);
    },

    login(dto: LoginDto) {
        return http.post<{ access_token: string }>('/auth/login', dto);
    },

    me() {
        return http.get<User>('/auth/me');
    },
};
