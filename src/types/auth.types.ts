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
