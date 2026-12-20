export interface ActivationAccount {
	email: string;
	username: string;
}

export interface ActivateAdminRequest {
	token: string;
	password: string;
}
