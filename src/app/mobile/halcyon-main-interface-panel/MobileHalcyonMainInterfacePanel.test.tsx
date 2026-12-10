import * as React from "react";
import {
	cleanup,
	fireEvent,
	render,
	screen,
	waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { ensureHalcyonUiInfrastructure } from "@/packages/core/runtime/uiScope";
import {
	HALCYON_MAIN_INTERFACE_PANEL_CONTENT_ID,
	HALCYON_MAIN_INTERFACE_PANEL_ID,
	HALCYON_MAIN_INTERFACE_TITLE_ID,
	MobileHalcyonMainInterfacePanel,
} from "@/app/mobile/halcyon-main-interface-panel";

describe("MobileHalcyonMainInterfacePanel", () => {
	beforeEach(() => {
		ensureHalcyonUiInfrastructure({ documentRef: document });
	});

	afterEach(() => {
		cleanup();
	});

	test("renders the left-side mobile main interface shell with stable ids", async () => {
		const onOpenChange = vi.fn();

		render(
			<MobileHalcyonMainInterfacePanel
				bodyStart={
					<div data-testid="halcyon-main-interface-body-start">
						Body start
					</div>
				}
				headerContent={
					<div data-testid="halcyon-main-interface-header-content">
						Header controls
					</div>
				}
				open={true}
				onOpenChange={onOpenChange}
			>
				<div>Future main interface content</div>
			</MobileHalcyonMainInterfacePanel>,
		);

		const panel = await screen.findByRole("dialog", { name: "Main UI" });

		expect(panel).toHaveAttribute("id", HALCYON_MAIN_INTERFACE_PANEL_ID);
		expect(panel).toHaveAttribute("data-side", "left");
		expect(panel).toHaveClass("halcyon-main-interface-panel");
		expect(
			document.getElementById(HALCYON_MAIN_INTERFACE_TITLE_ID),
		).toHaveTextContent("Main UI");
		expect(
			document.getElementById(HALCYON_MAIN_INTERFACE_PANEL_CONTENT_ID),
		).toHaveTextContent("Future main interface content");
		expect(
			panel.querySelector(".halcyon-main-interface-panel__header"),
		).toBeInTheDocument();
		const headerBar = panel.querySelector(
			".halcyon-main-interface-panel__header-bar",
		);
		expect(headerBar).toBeInTheDocument();
		expect(headerBar).toContainElement(
			panel.querySelector(".halcyon-main-interface-panel__header-main"),
		);
		expect(headerBar).toContainElement(
			panel.querySelector(".halcyon-main-interface-panel__header-end"),
		);
		expect(
			panel.querySelector(".halcyon-main-interface-panel__header"),
		).toContainElement(
			screen.getByTestId("halcyon-main-interface-header-content"),
		);
		expect(headerBar).not.toContainElement(
			screen.getByTestId("halcyon-main-interface-header-content"),
		);
		expect(
			panel.querySelector(".halcyon-main-interface-panel__body"),
		).toBeInTheDocument();
		expect(
			panel.querySelector(".halcyon-main-interface-panel__scroll-area"),
		).toHaveAttribute("data-halcyon-scroll-affordance", "surface");
		expect(
			panel.querySelector(".halcyon-main-interface-panel__content"),
		).toHaveAttribute("id", HALCYON_MAIN_INTERFACE_PANEL_CONTENT_ID);
		expect(
			panel.querySelector(".halcyon-main-interface-panel__body")
				?.firstElementChild,
		).toBe(screen.getByTestId("halcyon-main-interface-body-start"));
		expect(
			document.getElementById(HALCYON_MAIN_INTERFACE_PANEL_CONTENT_ID),
		).not.toContainElement(
			screen.getByTestId("halcyon-main-interface-body-start"),
		);
		expect(
			panel.querySelector(".halcyon-mobile-page-panel__body-header"),
		).toBeNull();

		const closeButton = screen.getByRole("button", { name: "Back" });
		expect(
			panel.querySelector(".halcyon-main-interface-panel__header-end"),
		).toContainElement(closeButton);
		expect(
			document.getElementById(
				"halcyon-main-interface-close-button-wrapper",
			),
		).toContainElement(closeButton);
		expect(closeButton.querySelector('[data-slot="ui-icon"]')).toHaveClass(
			"lucide-chevrons-right",
		);

		fireEvent.click(closeButton);

		await waitFor(() => {
			expect(onOpenChange).toHaveBeenCalledWith(false);
		});
	});

	test("uses headerTitle for visible title without changing the dialog name", async () => {
		const onOpenChange = vi.fn();

		render(
			<MobileHalcyonMainInterfacePanel
				headerTitle="SillyTavern"
				open={true}
				onOpenChange={onOpenChange}
			>
				<div>Future main interface content</div>
			</MobileHalcyonMainInterfacePanel>,
		);

		const panel = await screen.findByRole("dialog", { name: "Main UI" });

		expect(panel).toBeInTheDocument();
		expect(
			document.getElementById(HALCYON_MAIN_INTERFACE_TITLE_ID),
		).toHaveTextContent("SillyTavern");
	});

	test("preserves the viewport scroll position when closed and reopened", async () => {
		function PanelHarness() {
			const [open, setOpen] = React.useState(true);

			return (
				<>
					<button type="button" onClick={() => setOpen(true)}>
						Open main interface
					</button>
					<MobileHalcyonMainInterfacePanel
						open={open}
						onOpenChange={setOpen}
					>
						<div style={{ height: "2400px" }}>
							Scrollable content
						</div>
					</MobileHalcyonMainInterfacePanel>
				</>
			);
		}

		render(<PanelHarness />);

		const panel = await screen.findByRole("dialog", { name: "Main UI" });
		const viewport = panel.querySelector<HTMLElement>(
			".halcyon-main-interface-panel__viewport",
		);
		expect(viewport).not.toBeNull();

		viewport!.scrollTop = 128;
		fireEvent.scroll(viewport!);
		fireEvent.click(screen.getByRole("button", { name: "Back" }));

		await waitFor(() => {
			expect(
				document.getElementById(HALCYON_MAIN_INTERFACE_PANEL_ID),
			).toHaveAttribute("data-state", "closed");
			expect(
				document.getElementById(HALCYON_MAIN_INTERFACE_PANEL_ID),
			).toHaveAttribute("inert");
		});
		expect(
			document.getElementById(HALCYON_MAIN_INTERFACE_PANEL_ID),
		).not.toHaveAttribute("aria-hidden");

		fireEvent.click(
			screen.getByRole("button", { name: "Open main interface" }),
		);

		const reopenedPanel = await screen.findByRole("dialog", {
			name: "Main UI",
		});
		const reopenedViewport = reopenedPanel.querySelector<HTMLElement>(
			".halcyon-main-interface-panel__viewport",
		);

		expect(reopenedViewport).toBe(viewport);
		expect(reopenedViewport?.scrollTop).toBe(128);
	});

	test("supports child-owned scrolling while preserving body-start order", async () => {
		const onOpenChange = vi.fn();

		render(
			<MobileHalcyonMainInterfacePanel
				bodyStart={
					<div data-testid="halcyon-main-interface-body-start">
						Body start
					</div>
				}
				contentScrollMode="children"
				open={true}
				onOpenChange={onOpenChange}
			>
				<div data-testid="halcyon-main-interface-child-scroll">
					Child scroll owner
				</div>
			</MobileHalcyonMainInterfacePanel>,
		);

		const panel = await screen.findByRole("dialog", { name: "Main UI" });
		const body = panel.querySelector(".halcyon-main-interface-panel__body");
		const content = document.getElementById(
			HALCYON_MAIN_INTERFACE_PANEL_CONTENT_ID,
		);

		expect(
			panel.querySelector(".halcyon-main-interface-panel__scroll-area"),
		).not.toBeInTheDocument();
		expect(content).toHaveClass("halcyon-main-interface-panel__content");
		expect(content).toContainElement(
			screen.getByTestId("halcyon-main-interface-child-scroll"),
		);
		expect(body?.firstElementChild).toBe(
			screen.getByTestId("halcyon-main-interface-body-start"),
		);
		expect(body?.lastElementChild).toBe(content);
		expect(content).not.toContainElement(
			screen.getByTestId("halcyon-main-interface-body-start"),
		);
	});
});
