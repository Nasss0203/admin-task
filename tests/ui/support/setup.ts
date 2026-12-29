import "@testing-library/jest-dom/vitest";
import { cleanup, configure } from "@testing-library/react";
import axios from "axios";
import { afterEach, beforeEach, expect, vi } from "vitest";

import { fakeAdapter, fakeApi } from "./fake-api";

const createInstance = axios.create;
axios.create = (config) => {
	const instance = createInstance(config);
	instance.interceptors.request.use((request) => ({
		...request,
		adapter: fakeAdapter,
	}));
	return instance;
};

configure({ asyncUtilTimeout: 5_000 });

class ResizeObserverStub implements ResizeObserver {
	observe() {}
	unobserve() {}
	disconnect() {}
}

vi.stubGlobal("ResizeObserver", ResizeObserverStub);
window.scrollTo = vi.fn();
window.HTMLElement.prototype.scrollIntoView = vi.fn();
window.HTMLElement.prototype.hasPointerCapture = vi.fn(() => false);
window.HTMLElement.prototype.setPointerCapture = vi.fn();
window.HTMLElement.prototype.releasePointerCapture = vi.fn();

beforeEach(() => {
	localStorage.clear();
	fakeApi.reset();
});

afterEach(() => {
	cleanup();
	expect(fakeApi.unexpectedRequests()).toEqual([]);
});
