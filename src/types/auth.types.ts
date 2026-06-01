import type { Role } from "../generated/prisma/enums.js";

export interface ICreateUser {
    firstName: string;
    lastName: string;
    phone: string;
    email: string;
    password: string;
    preferences: string[];
}

export interface IRepoCreateUser extends ICreateUser {
    otp: number;
    otpCreatedAt: string;
}

export interface IVerifyEmail {
    email: string;
    otp: number;
}

export interface IResendOTP {
    email: string;
}

export interface ILogin {
    email: string;
    password: string;
}

export interface IChangePassword {
    verifyToken: string;
    newPassword: string;
    confirmPassword: string;
}

export interface IUserData {
    user: {
        id: string;
        email: string;
        firstName: string;
        lastName: string;
        phone: string;
        role: Role;
        isVerified: boolean;
    };
    accessToken: string;
    refreshToken: string;
}

export type ILoginData =
    | {
          success: true;
          user: {
              id: string;
              email: string;
              firstName: string;
              lastName: string;
              phone: string;
              role: Role;
              isVerified: boolean;
          };
          accessToken: string;
          refreshToken: string;
      }
    | {
          success: false;
      };
