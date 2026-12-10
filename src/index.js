import { bootstrapMobileApp } from "@/app/mobile/runtime/bootstrapMobileApp";
import "./styles/globals.css";

const HALCYON_RUNTIME_KEY = "__halcyonRuntime";
const runtimeTarget = globalThis;

function bootstrapRuntime() {
	runtimeTarget[HALCYON_RUNTIME_KEY]?.dispose?.();
	runtimeTarget[HALCYON_RUNTIME_KEY] = bootstrapMobileApp();
}

if (document.readyState === "loading") {
	document.addEventListener("DOMContentLoaded", bootstrapRuntime, {
		once: true,
	});
} else {
	bootstrapRuntime();
}
