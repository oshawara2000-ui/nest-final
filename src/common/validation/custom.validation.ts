import {
  ValidatorConstraint,
  ValidatorConstraintInterface,
  ValidationArguments,
  ValidationOptions,
  registerDecorator,
} from 'class-validator';

// ======================== custom class validate =======================================
@ValidatorConstraint({ name: 'matchtwofields', async: false })
export class matchtwofields implements ValidatorConstraintInterface {
  validate(value: string, args: ValidationArguments) {
    return value == args.object[args.constraints[0]];
  }

  defaultMessage(args: ValidationArguments) {
    return `${args.property} and ${args.constraints[0]} not matched`;
  }
}

// ============================== custom validate decorator ==============================
export function ismatched(
  constraints: string[],
  validationOptions?: ValidationOptions,
) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints,
      validator: matchtwofields,
    });
  };
}
