const BROWSERS: Array<[RegExp, string]> = [
	[/Edg\//, "Edge"],
	[/OPR\/|Opera/, "Opera"],
	[/Firefox\//, "Firefox"],
	[/Chrome\//, "Chrome"],
	[/Safari\//, "Safari"],
];

const SYSTEMS: Array<[RegExp, string]> = [
	[/Android/, "Android"],
	[/iPhone|iPad|iPod/, "iOS"],
	[/Windows/, "Windows"],
	[/Mac OS X|Macintosh/, "macOS"],
	[/Linux/, "Linux"],
];

function firstMatch(value: string, patterns: Array<[RegExp, string]>) {
	return patterns.find(([pattern]) => pattern.test(value))?.[1] ?? null;
}

export interface UserAgentText {
	unknown: string;
	other: string;
}

export function describeUserAgent(userAgent: string | null, text: UserAgentText) {
	if (!userAgent) {
		return text.unknown;
	}

	const browser = firstMatch(userAgent, BROWSERS);
	const system = firstMatch(userAgent, SYSTEMS);

	if (!browser && !system) {
		return text.other;
	}

	return [browser, system].filter(Boolean).join(" · ");
}
