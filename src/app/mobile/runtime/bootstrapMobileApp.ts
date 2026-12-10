import { createMobileChatSessionRuntime } from "@/app/mobile/runtime/createMobileChatSessionRuntime";
import { restoreMobileNativeUi } from "@/app/mobile/runtime/nativeUiRecovery";
import {
	initializeHalcyonRuntime,
	type HalcyonRuntime,
} from "@/packages/core/runtime/initializeHalcyonRuntime";

export function bootstrapMobileApp({
	documentRef = document,
	windowRef = window,
}: {
	documentRef?: Document;
	windowRef?: object;
} = {}): HalcyonRuntime {
	return initializeHalcyonRuntime({
		createRuntime: createMobileChatSessionRuntime,
		documentRef,
		restoreNativeUi: restoreMobileNativeUi,
		windowRef,
	});
}
