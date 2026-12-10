import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, test } from "vitest";

function readCss() {
	return readFileSync(
		resolve(process.cwd(), "src/app/mobile/styles/chat-send-form.css"),
		"utf8",
	);
}

function expectSelectors(css: string, selectors: string[]) {
	const searchableCss = css.replace(/\s+/gu, " ");
	for (const selector of selectors) {
		expect(searchableCss).toContain(selector.replace(/\s+/gu, " "));
	}
}

function readBlock(css: string, selector: string): string {
	const pattern = new RegExp(
		`${selector.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&")}\\s*\\{(?<body>[^}]*)\\}`,
		"u",
	);
	const match = pattern.exec(css);
	return match?.groups?.body ?? "";
}

function readSlice(
	css: string,
	startPattern: string,
	endPattern: string,
): string {
	const startIndex = css.indexOf(startPattern);
	if (startIndex === -1) {
		return "";
	}

	const endIndex = css.indexOf(endPattern, startIndex + startPattern.length);
	return endIndex === -1
		? css.slice(startIndex)
		: css.slice(startIndex, endIndex);
}

function expectSingleLineEllipsis(block: string) {
	expect(block).toContain("min-width: 0;");
	expect(block).toContain("overflow: hidden;");
	expect(block).toContain("text-overflow: ellipsis;");
	expect(block).toContain("white-space: nowrap;");
}

describe("chat-send-form.css", () => {
	test("uses the resolved mobile body class instead of a local 1000px media query", () => {
		const css = readCss();

		expect(css).not.toContain("@media screen and (max-width: 1000px)");
		expect(css).toContain("body.halcyon-mobile-layout");
		expect(css).toContain("&.no-blur #top-bar");
		expect(css).toContain("&.PWA #sheld");
	});

	test("keeps semantic mobile chat composer host selectors addressable", () => {
		const css = readCss();

		expectSelectors(css, [
			"--halcyon-mobile-visual-viewport-bottom",
			"--halcyon-mobile-safe-bottom-effective",
			"--halcyon-chat-top-bar-block-size",
			"#send_form",
			"#send_form #leftSendForm",
			"#send_form #rightSendForm",
			"#send_form #nonQRFormItems",
			"&.PWA #sheld",
			"#halcyon-chat-composer-shell",
			"#halcyon-chat-composer-shell::before",
			"#halcyon-chat-composer-shell > #form_sheld",
			"#form_sheld",
			"#halcyon-chat-composer-host",
			"#halcyon-chat-shortcuts-host",
			"#halcyon-chat-quick-replies-host",
			"#halcyon-chat-input-host",
			".halcyon-chat-input__field > #halcyon-chat-quick-replies-host",
			"#halcyon-chat-quick-replies-host > #qr--bar",
			"#send_form > #halcyon-chat-composer-host",
			".halcyon-chat-composer",
			".halcyon-chat-composer__input-region",
			".halcyon-chat-composer__shortcuts-region",
			'.halcyon-chat-composer[data-shortcuts-visible="false"]',
			'.halcyon-chat-composer[data-shortcuts-visible="false"] .halcyon-chat-composer__shortcuts-region',
			".halcyon-chat-composer__input-region > #halcyon-chat-input-host",
			".halcyon-chat-composer__shortcuts-region > #halcyon-chat-shortcuts-host",
		]);

		const composerHostBlock = readBlock(
			css,
			"#send_form > #halcyon-chat-composer-host",
		);

		expect(composerHostBlock).toContain("--halcyon-chat-spacing");
		expect(css).not.toContain(
			"#form_sheld > #halcyon-chat-quick-replies-host",
		);
		expect(css).not.toContain("halcyon-send-form-input-row");
	});

	test("keeps the bottom glass overlay masked so blur fades in with the surface", () => {
		const css = readCss();
		const overlayBlock = readBlock(
			css,
			"#halcyon-chat-composer-shell::before",
		);

		expect(overlayBlock).not.toBe("");
		expect(overlayBlock).toContain("-webkit-mask-image:");
		expect(overlayBlock).toContain("mask-image:");
	});

	test("keeps mobile send-form input row selector and token contracts addressable", () => {
		const css = readCss();

		expectSelectors(css, [
			".mobile-send-form-shortcuts",
			".mobile-send-form-shortcuts__strip",
			".mobile-send-form-shortcuts__featured-group",
			".mobile-send-form-shortcuts__regular-group",
			"#sillytavern-interface-panel-trigger",
			".mobile-send-form-shortcuts__featured-button",
			".halcyon-chat-input",
			".halcyon-chat-input__content",
			".halcyon-chat-input__avatar-button",
			".halcyon-chat-input__field",
			".halcyon-chat-input__textarea-slot",
			".halcyon-chat-input__textarea-slot[hidden]",
			".halcyon-chat-input__field > #halcyon-chat-quick-replies-host[hidden]",
			".halcyon-chat-input__toolbar",
			".halcyon-chat-input__actions",
			".halcyon-chat-input__quick-reply-toggle",
			".halcyon-chat-input__send-button",
			".halcyon-chat-input__tool-button:not(:disabled)",
			".halcyon-chat-input__tool-button:disabled",
		]);
		expect(css).toContain("--halcyon-send-form-textarea-flex-basis:");
		expect(css).toContain("--halcyon-send-form-avatar-size:");
		expect(css).not.toContain(".halcyon-chat-input__tools-composing");
		expect(css).not.toContain('[data-left-state="composing"]');
	});

	test("keeps mobile quick reply host styling scoped to Halcyon token contracts", () => {
		const css = readCss();
		const quickReplySlice = readBlock(
			css,
			".halcyon-chat-input__field > #halcyon-chat-quick-replies-host",
		);

		expectSelectors(css, [
			".halcyon-chat-input__field > #halcyon-chat-quick-replies-host",
			"#halcyon-chat-quick-replies-host > #qr--bar > .qr--buttons",
			"#halcyon-chat-quick-replies-host > #qr--bar .qr--button",
			"#halcyon-chat-quick-replies-host > #qr--bar .qr--button-expander",
		]);
		expect(quickReplySlice).toContain(
			"--halcyon-send-form-quick-reply-gap:",
		);
		expect(quickReplySlice).toContain(
			"--halcyon-send-form-quick-reply-button-padding-x:",
		);
		expect(quickReplySlice).toContain(
			"--halcyon-send-form-quick-reply-button-padding-y:",
		);
		expect(quickReplySlice).toContain(
			"--halcyon-send-form-quick-reply-button-font-size:",
		);
		expect(quickReplySlice).toContain(
			"--halcyon-send-form-quick-reply-max-block-size:",
		);
		expect(quickReplySlice).toContain(
			"--halcyon-send-form-quick-reply-expander-size:",
		);
		expect(quickReplySlice).not.toContain("!important");
		expect(quickReplySlice).not.toContain("--mobileQRsBarHeight");
		expect(quickReplySlice).not.toContain("var(--mainFontSize)");
		expect(quickReplySlice).not.toContain("var(--SmartThemeBodyColor)");
	});

	test("keeps mobile quick reply menu and popout styling on Halcyon token contracts", () => {
		const css = readCss();
		const quickReplyMenuSlice = readSlice(
			css,
			"\t& {\n\t\t--halcyon-send-form-menu-surface-padding-inline:",
			".halcyon-chat-composer {",
		);

		expectSelectors(css, [
			"& .ctx-menu",
			"& .ctx-sub-menu",
			"& .ctx-item + .ctx-header",
			"& .list-group .list-group-item.ctx-header",
			"& .list-group .list-group-item.ctx-item",
			"& .ctx-item:hover",
			"& .ctx-item .qr--button-icon",
			"& .ctx-item .qr--button-label",
			"& .ctx-item .ctx-expander",
		]);
		expect(css).toMatch(
			/&\s+#qr--popout\s*>\s*\.qr--body\s*>\s*\.qr--buttons\s*\{/u,
		);
		expect(css).toMatch(
			/&\s+#qr--popout\s*>\s*\.qr--body\s*>\s*\.qr--buttons\.qr--color\s*\{/u,
		);
		expect(quickReplyMenuSlice).toContain(
			"--halcyon-send-form-menu-surface-padding-inline:",
		);
		expect(quickReplyMenuSlice).toContain(
			"--halcyon-send-form-menu-surface-padding-block:",
		);
		expect(quickReplyMenuSlice).toContain(
			"--halcyon-send-form-menu-surface:",
		);
		expect(quickReplyMenuSlice).toContain(
			"--halcyon-send-form-menu-border-color:",
		);
		expect(quickReplyMenuSlice).toContain(
			"--halcyon-send-form-menu-section-gap:",
		);
		expect(quickReplyMenuSlice).toContain(
			"--halcyon-send-form-menu-section-separator-color:",
		);
		expect(quickReplyMenuSlice).toContain(
			"--halcyon-send-form-menu-label-padding-inline:",
		);
		expect(quickReplyMenuSlice).toContain(
			"--halcyon-send-form-menu-label-font-size:",
		);
		expect(quickReplyMenuSlice).toContain(
			"--halcyon-send-form-menu-row-height:",
		);
		expect(quickReplyMenuSlice).toContain(
			"--halcyon-send-form-menu-row-padding-inline:",
		);
		expect(quickReplyMenuSlice).toContain(
			"--halcyon-send-form-menu-row-padding-block:",
		);
		expect(quickReplyMenuSlice).toContain(
			"--halcyon-send-form-menu-row-gap:",
		);
		expect(quickReplyMenuSlice).toContain(
			"--halcyon-send-form-menu-row-radius:",
		);
		expect(quickReplyMenuSlice).toContain(
			"--halcyon-send-form-menu-row-font-size:",
		);
		expect(quickReplyMenuSlice).toContain(
			"--halcyon-send-form-menu-row-font-weight:",
		);
		expect(quickReplyMenuSlice).toContain(
			"--halcyon-send-form-menu-row-hover-surface:",
		);
		expect(quickReplyMenuSlice).not.toContain("!important");
		expect(quickReplyMenuSlice).not.toContain("--mobileQRsBarHeight");
		expect(quickReplyMenuSlice).not.toContain("var(--mainFontSize)");
		expect(quickReplyMenuSlice).not.toContain("var(--SmartThemeBodyColor)");
		expect(quickReplyMenuSlice).not.toContain("backdrop-filter");
		expect(quickReplyMenuSlice).not.toContain("-webkit-backdrop-filter");
	});

	test("keeps the inline send button on the input-row size token", () => {
		const css = readCss();
		const block = readBlock(css, ".halcyon-chat-input__send-button");

		expect(block).not.toBe("");
		expect(block).toContain(
			"var(--halcyon-send-form-inline-send-button-size)",
		);
		expect(block).toContain(
			"min-width: var(--halcyon-send-form-inline-send-button-size)",
		);
		expect(block).not.toContain("var(--halcyon-button-min-size)");
	});

	test("keeps options and extensions drawer selector contracts addressable", () => {
		const css = readCss();

		expectSelectors(css, [
			"#halcyon-send-form-options-drawer",
			"#halcyon-send-form-options-drawer-scrollable-content",
			"#halcyon-send-form-options-drawer-menu",
			".halcyon-send-form-options-drawer__scroll-area",
			".halcyon-send-form-options-drawer__group",
			".halcyon-send-form-options-drawer__group-label",
			".halcyon-send-form-options-drawer__item",
			".halcyon-send-form-options-drawer__item:not(:disabled)",
			".halcyon-send-form-options-drawer__item:disabled",
			".halcyon-send-form-options-drawer__item--destructive",
			".halcyon-send-form-options-drawer__toggle",
			".halcyon-send-form-options-drawer__toggle-label",
			"#halcyon-send-form-extensions-drawer",
			"#halcyon-send-form-extensions-drawer-scrollable-content",
			".halcyon-send-form-extensions-drawer__content",
			".halcyon-send-form-extensions-drawer__label",
			".halcyon-send-form-extensions-drawer__menu-host",
			"#halcyon-send-form-extensions-drawer #extensionsMenu",
			'.halcyon-scroll-area__scrollbar[data-orientation="vertical"]',
		]);
		expect(css).toMatch(
			/\.halcyon-send-form-options-drawer__scroll-area\s+\.halcyon-scroll-area__scrollbar\[data-orientation="vertical"\]/u,
		);
		expect(css).toMatch(
			/\.halcyon-send-form-extensions-drawer__scroll-area\s+\.halcyon-scroll-area__scrollbar\[data-orientation="vertical"\]/u,
		);
		expect(css).not.toContain(
			".halcyon-send-form-options-drawer__scroll-area .halcyon-scroll-area__thumb",
		);
		expect(css).not.toContain(
			".halcyon-send-form-extensions-drawer__scroll-area .halcyon-scroll-area__thumb",
		);
		expect(css).not.toContain(
			".halcyon-send-form-options-drawer__scroll-area .halcyon-scroll-area__scrollbar::before",
		);
		expect(css).not.toContain(
			".halcyon-send-form-extensions-drawer__scroll-area .halcyon-scroll-area__scrollbar::before",
		);
		expect(css).not.toContain(".halcyon-send-form-extensions-drawer__item");
		expect(css).not.toContain(
			".halcyon-send-form-options-drawer__toggle-switch",
		);
		expect(css).not.toContain("[data-slot='field-content']");
		expect(css).not.toContain("[data-slot='field-label']");
		expect(css).not.toContain(
			"--halcyon-send-form-drawer-content-padding:",
		);
		expect(css).not.toContain(
			"--halcyon-send-form-options-scroll-fade-size:",
		);
		expect(css).not.toContain(
			"#halcyon-send-form-options-drawer-scrollable-content:not([data-has-overflow-y])",
		);
	});

	test("keeps context usage and chat library dialog selector contracts addressable", () => {
		const css = readCss();

		expectSelectors(css, [
			".halcyon-send-form-surface-label",
			".halcyon-chat-context-usage-shortcut__trigger:not(:disabled)",
			".halcyon-chat-context-usage-shortcut__trigger:disabled",
			".halcyon-chat-context-usage-shortcut__popover-header",
			".halcyon-chat-context-usage-shortcut__header-title",
			".halcyon-chat-context-usage-shortcut__header-icon",
			".halcyon-chat-context-usage-shortcut__header-copy",
			".halcyon-chat-context-usage-shortcut__header-kicker",
			".halcyon-chat-context-usage-shortcut__header-total",
			".halcyon-chat-context-usage-shortcut__metric-grid",
			".halcyon-chat-context-usage-shortcut__metric-tile",
			".halcyon-chat-context-usage-shortcut__metric-label",
			".halcyon-chat-context-usage-shortcut__metric-icon",
			".halcyon-chat-context-usage-shortcut__metric-value",
			".halcyon-chat-context-usage-shortcut__breakdown",
			".halcyon-chat-context-usage-shortcut__breakdown-row",
			".halcyon-chat-context-usage-shortcut__breakdown-name",
			".halcyon-chat-context-usage-shortcut__breakdown-icon",
			".halcyon-chat-context-usage-shortcut__breakdown-track",
			".halcyon-chat-context-usage-shortcut__breakdown-fill",
			".halcyon-chat-context-usage-shortcut__breakdown-value",
			".halcyon-chat-context-usage-shortcut__explainer",
			".halcyon-chat-context-usage-shortcut__explainer-icon",
			".halcyon-chat-context-usage-shortcut__helper.is-alert",
			".halcyon-chat-library-missing-dialog__empty",
			".halcyon-chat-library-missing-dialog__repository-field",
			".halcyon-chat-library-missing-dialog__repository-input",
			".halcyon-chat-library-missing-dialog__copy-button:not(:disabled)",
			".halcyon-chat-library-missing-dialog__copy-button:disabled",
			".halcyon-chat-library-missing-dialog__copy-icon",
			".halcyon-chat-library-dialog-action--confirm:disabled",
			".halcyon-chat-library-dialog-action--confirm[disabled]",
			".halcyon-chat-library-dialog-footer--delete",
			".halcyon-chat-library-dialog-action--delete",
		]);
		expect(css).not.toContain("var(--SmartThemeBodyColor)");
		expect(css).not.toContain(
			".halcyon-chat-context-usage-shortcut__summary",
		);
		expect(css).not.toContain(
			".halcyon-chat-library-missing-dialog__repository-link",
		);
	});

	test("keeps current chat main-menu drawer selector contracts addressable", () => {
		const css = readCss();

		expectSelectors(css, [
			"#halcyon-chat-main-menu-drawer",
			".halcyon-chat-main-menu-drawer__header",
			".halcyon-chat-main-menu-drawer__scrollable-content",
			".halcyon-chat-main-menu-drawer__content",
			".halcyon-chat-main-menu-drawer__header-row",
			".halcyon-chat-main-menu-drawer__header-main",
			".halcyon-chat-main-menu-drawer__avatar-frame",
			".halcyon-chat-main-menu-drawer__avatar",
			".halcyon-chat-main-menu-drawer__avatar.halcyon-chat-avatar--collage",
			".halcyon-chat-main-menu-drawer__avatar .halcyon-chat-avatar__collage-image",
			".halcyon-chat-main-menu-drawer__name-stack",
			".halcyon-chat-main-menu-drawer__actions",
			".halcyon-chat-main-menu-drawer__action-button",
			".halcyon-chat-main-menu-drawer__entity-name",
			".halcyon-chat-main-menu-drawer__chat-file-name",
			".halcyon-chat-main-menu-drawer__detail-section",
			".halcyon-chat-main-menu-drawer__detail-row",
			".halcyon-chat-main-menu-drawer__detail-term",
			".halcyon-chat-main-menu-drawer__detail-definition",
			".halcyon-chat-main-menu-drawer__detail-connection-provider",
			".halcyon-chat-main-menu-drawer__detail-connection-provider-icon",
			".halcyon-chat-main-menu-drawer__detail-connection-provider-icon svg",
			".halcyon-chat-main-menu-drawer__detail-connection-provider-label",
			".halcyon-chat-main-menu-drawer__detail-connection-model",
			".halcyon-chat-main-menu-drawer__detail-helper",
			".halcyon-chat-main-menu-drawer__detail-separator",
			".halcyon-chat-main-menu-drawer__detail-context-row",
			".halcyon-chat-main-menu-drawer__detail-context-summary",
			".halcyon-chat-main-menu-drawer__detail-context-usage",
			".halcyon-chat-main-menu-drawer__detail-usage-percent",
			".halcyon-chat-main-menu-drawer__detail-usage-counts",
			".halcyon-chat-main-menu-drawer__controls-section",
			".halcyon-chat-main-menu-drawer__control",
			".halcyon-chat-main-menu-drawer__control-label",
			".halcyon-chat-main-menu-drawer__control-trigger",
			".halcyon-chat-main-menu-drawer__control-value",
			".halcyon-chat-main-menu-drawer__control-content",
			".halcyon-chat-main-menu-drawer__control-option",
			".halcyon-chat-main-menu-drawer__control-option-label",
			".halcyon-chat-main-menu-drawer__control-helper",
			".halcyon-chat-main-menu-drawer__empty-state",
			".halcyon-chat-main-menu-tabs",
			".halcyon-chat-main-menu-tabs__panel",
			".halcyon-chat-main-menu-tabs__panel--sillytavern",
			".halcyon-chat-main-menu-tabs__panel--extensions",
			".halcyon-chat-main-menu-drawer__shortcut-grid",
			".halcyon-chat-main-menu-extension-shortcuts",
			".halcyon-chat-main-menu-extension-shortcuts__content",
			".halcyon-chat-main-menu-extension-shortcuts__grid",
			".halcyon-chat-main-menu-extension-shortcuts__icon",
			".halcyon-chat-main-menu-extension-shortcuts__placeholder",
			".halcyon-chat-main-menu-drawer__tile-shell",
			".halcyon-chat-main-menu-drawer__tile",
			".halcyon-chat-main-menu-drawer__tile-title",
			".halcyon-chat-main-menu-drawer__tile-title-line",
			".halcyon-chat-main-menu-drawer__tile-icon",
			".halcyon-chat-main-menu-drawer__tile-icon.fa-solid",
			".halcyon-chat-main-menu-drawer__tile-glow",
			".halcyon-chat-main-menu-drawer__tile-fade",
			".halcyon-chat-main-menu-drawer__tile-deco-icon",
			".halcyon-chat-main-menu-drawer__tile-deco-icon.fa-solid",
			".halcyon-chat-main-menu-drawer__footer",
			".halcyon-chat-main-menu-drawer__current-user-section",
			".halcyon-chat-main-menu-drawer__current-user-card",
			".halcyon-chat-main-menu-drawer__current-user-row",
			".halcyon-chat-main-menu-drawer__current-user-main",
			".halcyon-chat-main-menu-drawer__current-user-frame",
			".halcyon-chat-main-menu-drawer__current-user-image",
			".halcyon-chat-main-menu-drawer__current-user-name-stack",
			".halcyon-chat-main-menu-drawer__current-user-actions",
			"@media (hover: hover) and (pointer: fine)",
		]);
		expect(css).toContain("--halcyon-chat-main-menu-drawer-avatar-size:");
		expect(css).toContain("var(--halcyon-avatar-size-min)");
		expect(css).toContain(
			"var(--halcyon-avatar-size-mobile-main-menu-drawer)",
		);
	});

	test("keeps main-menu drawer names constrained to single ellipsized lines", () => {
		const css = readCss();

		for (const selector of [
			".halcyon-chat-main-menu-drawer__header-row",
			".halcyon-chat-main-menu-drawer__header-main",
			".halcyon-chat-main-menu-drawer__name-stack",
			".halcyon-chat-main-menu-drawer__current-user-row",
			".halcyon-chat-main-menu-drawer__current-user-main",
			".halcyon-chat-main-menu-drawer__current-user-name-stack",
		]) {
			const block = readBlock(css, selector);

			expect(block, selector).not.toBe("");
			expect(block, selector).toContain("min-width: 0;");
			expect(block, selector).toContain("max-width: 100%;");
		}

		for (const selector of [
			".halcyon-chat-main-menu-drawer__entity-name",
			".halcyon-chat-main-menu-drawer__chat-file-name",
			".halcyon-chat-main-menu-drawer__current-user-name",
			".halcyon-chat-main-menu-drawer__current-user-subtitle",
		]) {
			const block = readBlock(css, selector);

			expect(block, selector).not.toBe("");
			expect(block, selector).toContain("display: block;");
			expect(block, selector).toContain("width: 100%;");
			expect(block, selector).toContain("max-width: 100%;");
			expectSingleLineEllipsis(block);
		}
	});

	test("routes main-menu drawer icon action sizes through the shared button token", () => {
		const css = readCss();
		const actionButtonBlock = readBlock(
			css,
			'.halcyon-chat-main-menu-drawer__action-button[data-slot="button"]',
		);
		const currentUserActionBlock = readBlock(
			css,
			".halcyon-chat-main-menu-drawer__current-user-action",
		);

		expect(actionButtonBlock).not.toBe("");
		expect(actionButtonBlock).toContain("var(--halcyon-button-min-size)");
		expect(currentUserActionBlock).not.toContain(
			"var(--halcyon-button-min-size)",
		);
	});

	test("does not keep removed main-menu drawer selector contracts", () => {
		const css = readCss();

		expect(css).not.toContain(".halcyon-chat-main-menu-sheet");
		expect(css).not.toContain(".halcyon-chat-main-menu-sheet__header");
		expect(css).not.toContain(".halcyon-chat-main-menu-sheet__header-main");
		expect(css).not.toContain(".halcyon-chat-main-menu-sheet__icon");
		expect(css).not.toContain(".halcyon-chat-main-menu-sheet__title");
		expect(css).not.toContain(".halcyon-chat-main-menu-sheet__content");
		expect(css).not.toContain(".halcyon-chat-main-menu-sheet__footer");
		expect(css).not.toContain(
			".halcyon-chat-main-menu-sheet__close-button",
		);
		expect(css).not.toContain(
			".halcyon-chat-main-menu-drawer__tile-icon-box",
		);
		expect(css).not.toContain(".halcyon-chat-main-menu-drawer__meta-row");
		expect(css).not.toContain(".halcyon-chat-main-menu-drawer__meta-stats");
		expect(css).not.toContain(".halcyon-chat-main-menu-drawer__meta-item");
		expect(css).not.toContain(".halcyon-chat-main-menu-drawer__meta-icon");
		expect(css).not.toContain(".halcyon-chat-main-menu-drawer__meta-value");
		expect(css).not.toContain(
			".halcyon-chat-main-menu-drawer__details-toggle",
		);
		expect(css).not.toContain(
			".halcyon-chat-main-menu-drawer__detail-accordion",
		);
		expect(css).not.toContain(
			".halcyon-chat-main-menu-drawer__detail-table",
		);
		expect(css).not.toContain(
			".halcyon-chat-main-menu-drawer__detail-usage-fallback",
		);
		expect(css).not.toContain(".halcyon-chat-main-menu-drawer__grid");
		expect(css).not.toContain(
			".halcyon-chat-main-menu-extension-shortcuts__toggle",
		);
		expect(css).not.toContain(
			".halcyon-chat-main-menu-extension-shortcuts__toggle-icon",
		);
	});
});
