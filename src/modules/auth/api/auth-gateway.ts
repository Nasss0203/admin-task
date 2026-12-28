import axios, { AxiosError, type AxiosRequestConfig } from "axios";

import { API_CONFIG } from "@/shared/api/api-config";
import {
	createLoginRequest,
	createLogoutRequest,
	createMeRequest,
	createRefreshRequest,
} from "@/shared/api/auth-request";
import { ApiError } from "@/shared/api/api-error";
import { normalizeApiError } from "@/shared/api/normalize-api-error";
import type { ApiResponse } from "@/shared/types";

import type { AuthUser } from "../types/auth-user.types";
import type {
	LoginRequest,
	LoginResponse,
} from "../types/auth.types";

const REFRESH_RETRY_DELAYS_MS = [1_000, 3_000];

const rawAuthInstance = axios.create(API_CONFIG);

function isTemporaryFailure(error: unknown): boolean {
	if (!axios.isAxiosError(error)) {
		return false;
	}

	return error.response
		? error.response.status >= 500
		: error.code === AxiosError.ERR_NETWORK;
}

async function sendAuthRequest<T>(
	config: AxiosRequestConfig,
	retryDelays: number[],
) {
	for (const delay of retryDelays) {
		try {
			return await rawAuthInstance.request<ApiResponse<T>>(config);
		} catch (error) {
			if (!isTemporaryFailure(error)) {
				throw error;
			}
			await new Promise((resolve) => setTimeout(resolve, delay));
		}
	}

	return rawAuthInstance.request<ApiResponse<T>>(config);
}

async function executeAuthRequest<T>(
	config: AxiosRequestConfig,
	retryDelays: number[] = [],
): Promise<T> {
	const response = await sendAuthRequest<T>(config, retryDelays).catch(
		(error: unknown) => {
			throw normalizeApiError(error);
		},
	);

	if (response.status === 204) {
		return undefined as T;
	}

	const payload = response.data as unknown;

	if (!payload || typeof payload !== "object" || !("data" in payload)) {
		throw new ApiError({
			statusCode: response.status,
			code: "INVALID_RESPONSE",
			message: "The server returned an invalid response",
		});
	}

	return (payload as ApiResponse<T>).data;
}

export const authGateway = {
	login(payload: LoginRequest): Promise<LoginResponse> {
		return executeAuthRequest<LoginResponse>(createLoginRequest(payload));
	},

	refresh(): Promise<LoginResponse> {
		return executeAuthRequest<LoginResponse>(
			createRefreshRequest(),
			REFRESH_RETRY_DELAYS_MS,
		);
	},

	getMe(accessToken: string): Promise<AuthUser> {
		return executeAuthRequest<AuthUser>(createMeRequest(accessToken));
	},

	logout(): Promise<void> {
		return executeAuthRequest<void>(createLogoutRequest());
	},
};
