import * as React from "react";

import { ScrollArea } from "@/components/ui/halcyon/scroll-area";
import { UiIcon } from "@/components/ui/shared/icon";
import { ChevronsRight } from "@/components/ui/shared/icons";
import { MobilePagePanel } from "@/components/ui/halcyon/MobilePagePanel";
import { Button } from "@/components/ui/shadcn/button";
import { translateHalcyon } from "@/packages/core/i18n";
import {
	HALCYON_MAIN_INTERFACE_CLOSE_BUTTON_ID,
	HALCYON_MAIN_INTERFACE_CLOSE_BUTTON_WRAPPER_ID,
	HALCYON_MAIN_INTERFACE_PANEL_CONTENT_ID,
	HALCYON_MAIN_INTERFACE_PANEL_ID,
	HALCYON_MAIN_INTERFACE_TITLE_ID,
} from "@/app/mobile/halcyon-main-interface-panel/contracts/dom";

export interface MobileHalcyonMainInterfacePanelProps {
	bodyStart?: React.ReactNode;
	children?: React.ReactNode;
	contentScrollMode?: "panel" | "children";
	headerContent?: React.ReactNode;
	headerTitle?: string;
	onOpenChange(nextOpen: boolean): void;
	open: boolean;
}

export function MobileHalcyonMainInterfacePanel({
	bodyStart = null,
	children = null,
	contentScrollMode = "panel",
	headerContent = null,
	headerTitle,
	onOpenChange,
	open,
}: MobileHalcyonMainInterfacePanelProps) {
	const accessibleTitle = translateHalcyon("halcyonMainInterface.title");
	const visibleTitle = headerTitle?.trim() || accessibleTitle;
	const contentStyle: React.CSSProperties = {
		boxSizing: "border-box",
		minWidth: "0",
		width: "100%",
	};
	const content = (
		<div
			className="halcyon-main-interface-panel__content"
			id={HALCYON_MAIN_INTERFACE_PANEL_CONTENT_ID}
			style={contentStyle}
		>
			{children}
		</div>
	);

	return (
		<MobilePagePanel
			accessibleTitle={accessibleTitle}
			className="halcyon-main-interface-panel"
			forceMount={true}
			id={HALCYON_MAIN_INTERFACE_PANEL_ID}
			open={open}
			side="left"
			onOpenChange={onOpenChange}
		>
			<div className="halcyon-main-interface-panel__header">
				<div className="halcyon-main-interface-panel__header-bar">
					<div className="halcyon-main-interface-panel__header-main">
						<div
							className="halcyon-main-interface-panel__title"
							id={HALCYON_MAIN_INTERFACE_TITLE_ID}
						>
							{visibleTitle}
						</div>
					</div>
					<div
						className="halcyon-main-interface-panel__header-end"
						id={HALCYON_MAIN_INTERFACE_CLOSE_BUTTON_WRAPPER_ID}
					>
						<Button
							aria-label={translateHalcyon(
								"halcyonMainInterface.close",
							)}
							className="halcyon-main-interface-panel__close-button"
							id={HALCYON_MAIN_INTERFACE_CLOSE_BUTTON_ID}
							size="icon-sm"
							type="button"
							variant="ghost"
							onClick={() => {
								onOpenChange(false);
							}}
						>
							<UiIcon
								aria-hidden={true}
								icon={ChevronsRight}
								size="sm"
							/>
						</Button>
					</div>
				</div>
				{headerContent ? (
					<div className="halcyon-main-interface-panel__header-content">
						{headerContent}
					</div>
				) : null}
			</div>
			<div className="halcyon-main-interface-panel__body">
				{bodyStart}
				{contentScrollMode === "children" ? (
					content
				) : (
					<ScrollArea.Root
						className="halcyon-main-interface-panel__scroll-area"
						data-halcyon-scroll-affordance="surface"
					>
						<ScrollArea.Viewport className="halcyon-main-interface-panel__viewport">
							<ScrollArea.Content
								className="halcyon-main-interface-panel__content"
								id={HALCYON_MAIN_INTERFACE_PANEL_CONTENT_ID}
								style={contentStyle}
							>
								{children}
							</ScrollArea.Content>
						</ScrollArea.Viewport>
						<ScrollArea.Scrollbar
							className="halcyon-main-interface-panel__scrollbar"
							keepMounted={true}
							orientation="vertical"
						>
							<ScrollArea.Thumb />
						</ScrollArea.Scrollbar>
						<ScrollArea.Corner />
					</ScrollArea.Root>
				)}
			</div>
		</MobilePagePanel>
	);
}
