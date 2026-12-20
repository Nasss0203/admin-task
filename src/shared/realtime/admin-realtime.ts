import { io } from "socket.io-client";

export type AdminRealtimeEvent = {
	type: string;
	payload?: { kind?: unknown };
};

function realtimeOrigin(): string | null {
	const url = import.meta.env.VITE_REALTIME_URL;
	if (!url) return null;
	try {
		return new URL(url).origin;
	} catch {
		return null;
	}
}

export function connectAdminRealtime(
	accessToken: string,
	onEvent: (event: AdminRealtimeEvent) => void,
	onReconnect: () => void,
): () => void {
	const origin = realtimeOrigin();
	if (!origin) return () => {};

	const socket = io(origin + "/realtime", {
		transports: ["websocket"],
		auth: { token: accessToken },
	});
	let hasConnected = false;
	socket.on("event", onEvent);
	socket.on("connect", () => {
		if (hasConnected) onReconnect();
		hasConnected = true;
	});
	return () => {
		socket.removeAllListeners();
		socket.disconnect();
	};
}
