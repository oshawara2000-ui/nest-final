
import { PipeTransform, Injectable, ArgumentMetadata, BadRequestException } from '@nestjs/common';
import { ZodType } from 'zod';

@Injectable()
export class ValidationPipe implements PipeTransform {

    constructor(private _schema:ZodType){}
  transform(value: string, metadata: ArgumentMetadata) {

const {success,error,data}=this._schema.safeParse(value)

  if (!success) {
      throw new BadRequestException({
        message: 'Validation failed',
        errors: error.issues.map((err) => ({
          field: err.path.join('.'),
          message: err.message,
        })),
      });
  }
  return data
}
}
