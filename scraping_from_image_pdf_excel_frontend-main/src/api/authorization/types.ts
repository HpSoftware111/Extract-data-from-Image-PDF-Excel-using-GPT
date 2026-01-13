export type TLoginParams = {
  email: string;
  password: string;
};

type TUser = {
  id: number;
  username: string;
  firstname: string;
  lastname: string;
  picture: string;
  authstep: number;
  plan: string;
  email: string;
  provider: string;
  confirmed: boolean;
  blocked: boolean;
  apiKey: any;
}

export type TRegisterParams = {
  email: string;
  password: string;
  username: string;
};

export type TLoginResponse = {
  jwt: string;
  user: TUser;
};

export type TResetPassword = {
  email: string;
};

export type TConfirmResetPassword = {
  password: string;
  passwordConfirmation: string;
  code: string;
};

export type TResendEmailConfirmation = {
  email: string;
};
