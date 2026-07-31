
export const serverport=process.env.PORT || 3000
export const DB_URL=process.env.DB_URL as string
export const SALT_ROUNDS=Number(process.env.SALT_ROUNDS as string)||10
export const ENCRYPTION_KEY=process.env.ENCRYPTION_KEY as string
export const TOKEN_KEY_USER_ACCESS=process.env.TOKEN_KEY_USER_ACCESS as string
export const TOKEN_KEY_ADMIN_ACCESS=process.env.TOKEN_KEY_ADMIN_ACCESS as string
export const TOKEN_KEY_USER_REFRESH=process.env.TOKEN_KEY_USER_REFRESH as string
export const TOKEN_KEY_ADMIN_REFRESH=process.env.TOKEN_KEY_ADMIN_REFRESH as string
export const CLIENT_ID=process.env.CLIENT_ID as string
export const REDIS_URL=process.env.REDIS_URL as string
export const MAIL_PASS=process.env.MAIL_PASS as string
export const MAIL_USER=process.env.MAIL_USER as string
export const accessKeyId=process.env.accessKeyId as string
export const secretAccessKey=process.env.secretAccessKey as string
export const BUCKETNAME=process.env.BUCKETNAME as string
export const APPLICATIONNAME=process.env.APPLICATIONNAME as string
