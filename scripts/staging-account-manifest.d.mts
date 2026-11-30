export interface StagingAccount {
  role: "customer" | "cashier" | "admin";
  email: string;
  fullName: string;
  phone?: string;
  username?: string;
}

export declare const STAGING_ID: string;
export declare const STAGING_URL: string;
export declare function assertStaging(id: string | undefined, url: string | undefined): void;
export declare function accountManifest(): StagingAccount[];