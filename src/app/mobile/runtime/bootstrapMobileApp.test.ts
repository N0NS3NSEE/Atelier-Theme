import { describe, expect, test, vi } from "vitest";

const runtimeMocks = vi.hoisted(() => ({
	createMobileChatSessionRuntime: vi.fn(() => ({ dispose: vi.fn() })),
	initializeHalcyonRuntime: vi.fn(() => ({ dispose: vi.fn() })),
	restoreMobileNativeUi: vi.fn(),
}));

vi.mock("@/packages/core/runtime/initializeHalcyonRuntime", () => ({
	initializeHalcyonRuntime: runtimeMocks.initializeHalcyonRuntime,
}));

vi.mock("@/app/mobile/runtime/createMobileChatSessionRuntime", () => ({
	createMobileChatSessionRuntime: runtimeMocks.createMobileChatSessionRuntime,
}));

vi.mock("@/app/mobile/runtime/nativeUiRecovery", () => ({
	restoreMobileNativeUi: runtimeMocks.restoreMobileNativeUi,
}));

describe("bootstrapMobileApp", () => {
	test("injects the mobile runtime factory into the core runtime", async () => {
		const windowRef = {
			matchMedia: vi.fn(),
		};
		const coreRuntime = { dispose: vi.fn() };
		runtimeMocks.initializeHalcyonRuntime.mockReturnValueOnce(coreRuntime);
		const { bootstrapMobileApp } =
			await import("@/app/mobile/runtime/bootstrapMobileApp");

		const runtime = bootstrapMobileApp({
			documentRef: document,
			windowRef: windowRef as never,
		});

		expect(runtime).toBe(coreRuntime);
		expect(runtimeMocks.initializeHalcyonRuntime).toHaveBeenCalledWith({
			createRuntime: runtimeMocks.createMobileChatSessionRuntime,
			documentRef: document,
			restoreNativeUi: runtimeMocks.restoreMobileNativeUi,
			windowRef,
		});
	});
});
