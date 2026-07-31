import z from "zod";





export const commonvilidationfields = {
  username: z
    .string()
    .min(5, { error: "too small" })
    .max(50, { error: "too large" }),
  email: z.string().email(),
  password: z.string().regex(new RegExp(/(?=.*\w)(?=.*\W).{8,16}/m)),
  age: z.number().positive(),
//   gender: z.enum(GenderEnum),
  phone: z.string().regex(new RegExp(/^(\+201|00201|01)[1,2,0,5][0-9]{8}$/m)),
  otp: z.string().regex(new RegExp(/\d{6}/)),
  id: z.string().refine(
    (value) => {
    //   return Types.ObjectId.isValid(value);
    },
    {
      message: "invalid objectid",
    },
  ),
};




export const loginschema = {
    body: z.object({
        email: commonvilidationfields.email,
        password: commonvilidationfields.password,
        fcm:z.string().optional()
    })
}


export const signupschema = {
    body: loginschema.body.extend({
        username: commonvilidationfields.username,
        phone: commonvilidationfields.phone.optional(),
        age: commonvilidationfields.age.optional(),
        // gender: commonvilidationfields.gender.optional(),
        confirmpassword: z.string()
        
    }).refine((data) => data.password === data.confirmpassword, {
        message: "Passwords do not match"
    })
}