import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { IREQUEST } from '../interface/request.interface';

export const User = createParamDecorator(
  (data: unknown, context: ExecutionContext) => {
    let req!: IREQUEST;
    const contexttype = context.getType();

    switch (contexttype) {
      case 'http':
        req = context.switchToHttp().getRequest();

        break;

      default:
        break;
    }

    return req.user;
  },
);
