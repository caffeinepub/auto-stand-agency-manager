import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface CollectionRecord {
    autoCode: string;
    markedBy: Principal;
    timestamp: Time;
    amount: number;
}
export type Time = bigint;
export interface Auto {
    autoNumber: string;
    owner: Principal;
    code: string;
    isCollected: boolean;
    driverName: string;
}
export interface UserProfile {
    isManager: boolean;
    agencyOwner?: Principal;
    name: string;
    role: string;
    lockoutExpires: Time;
    passwordHash: string;
    failedAttempts: bigint;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addAuto(code: string, driverName: string, autoNumber: string): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    changePassword(oldPassword: string, newPassword: string): Promise<void>;
    createAgencyOwner(agencyOwnerPrincipal: Principal, name: string, initialPassword: string): Promise<void>;
    createFieldStaff(fieldStaffPrincipal: Principal, name: string, initialPassword: string): Promise<void>;
    deductDailyCredits(): Promise<void>;
    editAuto(code: string, driverName: string, autoNumber: string): Promise<void>;
    getAgencyCredits(): Promise<number>;
    getAutos(): Promise<Array<Auto>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCollectionReports(): Promise<Array<CollectionRecord>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    login(password: string): Promise<boolean>;
    markCollection(autoCode: string, amount: number): Promise<void>;
    purchaseCredits(amount: number): Promise<void>;
    resetPassword(user: Principal, newPassword: string): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    setPassword(user: Principal, password: string): Promise<void>;
}
