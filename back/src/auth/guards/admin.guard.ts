import {
  Injectable,
  CanActivate,
  ExecutionContext,
} from '@nestjs/common';
import { UserRole, type User } from '../../users/entities/user.entity.js';

@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<{
      user?: User;
    }>();

    return request.user?.role === UserRole.ADMIN;
  }
}