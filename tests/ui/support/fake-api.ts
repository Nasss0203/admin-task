import {
	AxiosError,
	AxiosHeaders,
	type AxiosAdapter,
	type AxiosResponse,
	type InternalAxiosRequestConfig,
} from "axios";

type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
type RouteKey = `${Method} /${string}`;

export interface RecordedRequest {
	route: string;
	params: Record<string, unknown>;
	body: unknown;
	authorization: string | undefined;
}

interface Reply {
	status: number;
	payload: unknown;
}

type Handler = (request: RecordedRequest) => Reply | Promise<Reply>;

let handlers = new Map<string, Handler>();
let requests: RecordedRequest[] = [];
let unexpected: string[] = [];

function toRequest(config: InternalAxiosRequestConfig): RecordedRequest {
	const url = new URL(config.url ?? "", "http://fake.test");
	const query = Object.fromEntries(url.searchParams);
	const params = Object.fromEntries(
		Object.entries({ ...query, ...config.params }).filter(
			([, value]) => value !== undefined,
		),
	);

	return {
		route: `${(config.method ?? "get").toUpperCase()} ${url.pathname}`,
		params,
		body: typeof config.data === "string" ? JSON.parse(config.data) : config.data,
		authorization: config.headers.get("Authorization")?.toString(),
	};
}

export const fakeAdapter: AxiosAdapter = async (config) => {
	const request = toRequest(config);
	requests.push(request);

	const handler = handlers.get(request.route);
	if (!handler) unexpected.push(request.route);

	const { status, payload } = handler
		? await handler(request)
		: { status: 501, payload: { statusCode: 501, message: request.route } };
	const response: AxiosResponse = {
		data: payload,
		status,
		statusText: String(status),
		headers: new AxiosHeaders(),
		config,
	};

	if (status >= 400) {
		throw new AxiosError(
			`Request failed with status code ${status}`,
			AxiosError.ERR_BAD_RESPONSE,
			config,
			undefined,
			response,
		);
	}

	return response;
};

function success(data: unknown): Reply {
	return { status: 200, payload: { statusCode: 200, message: "OK", data } };
}

export const fakeApi = {
	reset() {
		handlers = new Map();
		requests = [];
		unexpected = [];
	},

	unset(route: RouteKey): boolean {
		return !handlers.has(route);
	},

	on<T>(route: RouteKey, data: T) {
		handlers.set(route, () => success(data));
	},

	onRequest<T>(route: RouteKey, reply: (request: RecordedRequest) => T) {
		handlers.set(route, (request) => success(reply(request)));
	},

	fail(route: RouteKey, status: number, message: string, code?: string) {
		handlers.set(route, () => ({
			status,
			payload: { statusCode: status, message, code },
		}));
	},

	hang(route: RouteKey) {
		handlers.set(route, () => new Promise<Reply>(() => {}));
	},

	requests(route: RouteKey): RecordedRequest[] {
		return requests.filter((request) => request.route === route);
	},

	lastRequest(route: RouteKey): RecordedRequest | undefined {
		return requests.findLast((request) => request.route === route);
	},

	unexpectedRequests(): string[] {
		return unexpected;
	},
};
