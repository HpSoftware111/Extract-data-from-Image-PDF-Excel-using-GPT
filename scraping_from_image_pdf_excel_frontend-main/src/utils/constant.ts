export const API = import.meta.env.VITE_API_BASE_URL;
export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
export const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
export const PPUUID = import.meta.env.VITE_APP_PP_UUID;
export const TCUUID = import.meta.env.VITE_APP_TC_UUID;

export const AUTH_TOKEN = "authToken";
export const REFRESH_TOKEN = "refreshToken";
export const AUTH_USER = "authUser";
export const CHECKOUT_ORIGIN = "checkout_origin";
export const EMAIL_VERIFIED='emailVerified'
export const ADMIN_GROUP_CREATED='adminGroupCreated'

export const ROLE = {
  user: 'ROLE_USER',
  admin: 'ROLE_ADMIN',
  superAdmin: 'ROLE_SUPER_ADMIN'
}