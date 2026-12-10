import * as React from "react";
import type { Root } from "react-dom/client";
import { createRoot } from "react-dom/client";

import { Button } from "@/components/ui/shadcn/button";
import { HalcyonChatAvatar } from "@/components/ui/shared/chat-avatar";
import { UiIcon } from "@/components/ui/shared/icon";
import { Equal, Search } from "@/components/ui/shared/icons";
import { withHalcyonErrorBoundary } from "@/packages/core/runtime/HalcyonErrorBoundary";
import { markHalcyonUiRoot } from "@/packages/core/runtime/uiScope";
import {
	HalcyonMainInterface,
	HalcyonMainInterfaceScopeStrip,
	resolveHalcyonMainInterfaceScopeTitle,
	type HalcyonMainInterfaceSectionValue,
} from "@/packages/features/halcyon-main-interface";
import {
	createChatCatalogStore,
	type ChatCatalogStore,
} from "@/packages/core/st/chat-catalog";
import {
	createCurrentChatIdentityStore,
	type CurrentChatIdentitySnapshot,
	type CurrentChatIdentityStore,
} from "@/packages/core/st/chat-identity";
import {
	createFavoriteChatEntitiesStore,
	type FavoriteChatEntitiesSnapshot,
	type FavoriteChatEntitiesStore,
} from "@/packages/core/st/favorite-chat-entities";
import {
	createScopedChatCatalogStore,
	type ScopedChatCatalogStore,
} from "@/packages/core/st/current-chat-catalog";
import { translateHalcyon } from "@/packages/core/i18n";
import {
	HALCYON_MAIN_INTERFACE_PANEL_ID,
	HALCYON_MAIN_INTERFACE_SECONDARY_TABS_AFTER_FRAME_ID,
	HALCYON_MAIN_INTERFACE_SECONDARY_TABS_LIST_FRAME_ID,
	HALCYON_MAIN_INTERFACE_TRIGGER_ID,
	MobileHalcyonMainInterfacePanel,
} from "@/app/mobile/halcyon-main-interface-panel";
import {
	HALCYON_CHAT_TOP_BAR_HOST_ID,
	HALCYON_CHAT_SESSION_SHELL_ID,
	HALCYON_CHAT_TOP_BAR_ACTIONS_ID,
} from "@/app/mobile/top-bar/contracts/dom";
import { createDefaultChatMessageSearchStore } from "@/packages/core/st/chatMessageSearch";
import {
	MobileChatMessageSearchPanel,
	type ChatMessageSearchStore,
	useChatMessageSearchSnapshot,
} from "@/packages/features/chat-session/message-search";
import type { SendFormSillyTavernInterfaceAdapter } from "@/packages/features/chat-session/send-form/contracts/sillyTavernInterface";

const NATIVE_SHELD_ID = "sheld";

interface MainInterfaceStores {
	chatCatalogStore: ChatCatalogStore;
	favoriteChatEntitiesStore: FavoriteChatEntitiesStore;
	scopedChatCatalogStore: ScopedChatCatalogStore;
}

export {
	HALCYON_MAIN_INTERFACE_PANEL_ID,
	HALCYON_MAIN_INTERFACE_SECONDARY_TABS_AFTER_FRAME_ID,
	HALCYON_MAIN_INTERFACE_SECONDARY_TABS_LIST_FRAME_ID,
	HALCYON_MAIN_INTERFACE_TRIGGER_ID,
} from "@/app/mobile/halcyon-main-interface-panel";
export {
	HALCYON_CHAT_TOP_BAR_HOST_ID,
	HALCYON_CHAT_SESSION_SHELL_ID,
	HALCYON_CHAT_TOP_BAR_ACTIONS_ID,
} from "@/app/mobile/top-bar/contracts/dom";

export interface MobileChatTopBarFeature {
	dispose(): void;
	mount(): void;
	unmount(): void;
}

function resolveSheld(documentRef: Document): HTMLElement | null {
	const sheld = documentRef.getElementById(NATIVE_SHELD_ID);
	return sheld instanceof HTMLElement ? sheld : null;
}

function useFavoriteChatEntitiesSnapshot(
	store: FavoriteChatEntitiesStore | null | undefined,
): FavoriteChatEntitiesSnapshot | null {
	const subscribe = React.useCallback(
		(listener: () => void) =>
			store?.subscribe(listener) ?? (() => undefined),
		[store],
	);
	const getSnapshot = React.useCallback(
		() => store?.getSnapshot() ?? null,
		[store],
	);

	return React.useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

function MobileChatTopBar({
	chatMessageSearchStore,
	currentChatIdentityStore,
	documentRef,
	sillyTavernInterface,
	snapshot,
}: {
	chatMessageSearchStore: ChatMessageSearchStore;
	currentChatIdentityStore: CurrentChatIdentityStore;
	documentRef: Document;
	sillyTavernInterface?: SendFormSillyTavernInterfaceAdapter;
	snapshot: CurrentChatIdentitySnapshot;
}) {
	const [isMainInterfaceOpen, setIsMainInterfaceOpen] = React.useState(false);
	const [hasMainInterfaceOpened, setHasMainInterfaceOpened] =
		React.useState(false);
	const [activeMainInterfaceSection, setActiveMainInterfaceSection] =
		React.useState<HalcyonMainInterfaceSectionValue>("global");
	const [
		secondaryTabsListFramePortalTarget,
		setSecondaryTabsListFramePortalTarget,
	] = React.useState<HTMLDivElement | null>(null);
	const [secondaryTabsAfterPortalTarget, setSecondaryTabsAfterPortalTarget] =
		React.useState<HTMLDivElement | null>(null);
	const mainInterfaceStores =
		React.useMemo<MainInterfaceStores | null>(() => {
			if (!hasMainInterfaceOpened) {
				return null;
			}

			const chatCatalogStore = createChatCatalogStore();
			return {
				chatCatalogStore,
				favoriteChatEntitiesStore: createFavoriteChatEntitiesStore({
					chatCatalogStore,
				}),
				scopedChatCatalogStore: createScopedChatCatalogStore(),
			};
		}, [hasMainInterfaceOpened]);
	const favoriteChatEntitiesSnapshot = useFavoriteChatEntitiesSnapshot(
		mainInterfaceStores?.favoriteChatEntitiesStore,
	);
	const mainInterfaceHeaderTitle = resolveHalcyonMainInterfaceScopeTitle({
		currentIdentitySnapshot: snapshot,
		favoriteChatEntitiesSnapshot,
		value: activeMainInterfaceSection,
	});
	const showSecondaryTabsListFrame = hasMainInterfaceOpened;
	const openMainInterfaceLabel = translateHalcyon(
		"halcyonMainInterface.open",
	);
	const searchChatMessagesLabel = translateHalcyon(
		"chatSessionSettings.topBar.searchPlaceholder",
	);
	const searchSnapshot = useChatMessageSearchSnapshot(chatMessageSearchStore);
	const avatarLabel = translateHalcyon("sendForm.mainMenu.avatar");
	const emptyStateLabel = translateHalcyon("sendForm.mainMenu.empty");
	const displayName = snapshot.hasActiveChat
		? snapshot.entityName
		: emptyStateLabel;
	React.useEffect(() => {
		if (!mainInterfaceStores) {
			return undefined;
		}

		return () => {
			mainInterfaceStores.favoriteChatEntitiesStore.dispose();
			mainInterfaceStores.scopedChatCatalogStore.dispose();
			mainInterfaceStores.chatCatalogStore.dispose();
		};
	}, [mainInterfaceStores]);

	const handleMainInterfaceOpenChange = React.useCallback(
		(nextOpen: boolean) => {
			if (nextOpen) {
				setHasMainInterfaceOpened(true);
			}

			setIsMainInterfaceOpen(nextOpen);
		},
		[],
	);

	return (
		<div
			aria-label={translateHalcyon("sendForm.mainMenu.title")}
			className="halcyon-chat-top-bar"
			data-slot="halcyon-chat-top-bar"
		>
			{searchSnapshot.isOpen ? (
				<MobileChatMessageSearchPanel
					documentRef={documentRef}
					onClose={() => {
						chatMessageSearchStore.close();
					}}
					snapshot={searchSnapshot}
				/>
			) : (
				<>
					<Button
						aria-controls={HALCYON_MAIN_INTERFACE_PANEL_ID}
						aria-expanded={isMainInterfaceOpen}
						aria-haspopup="dialog"
						aria-label={openMainInterfaceLabel}
						id={HALCYON_MAIN_INTERFACE_TRIGGER_ID}
						className="halcyon-chat-top-bar__halcyon-main-trigger"
						size="icon-sm"
						title={openMainInterfaceLabel}
						type="button"
						variant="ghost"
						onClick={() => {
							handleMainInterfaceOpenChange(true);
						}}
					>
						<UiIcon
							aria-hidden={true}
							className="halcyon-chat-top-bar__halcyon-main-trigger-icon"
							icon={Equal}
							size="sm"
						/>
					</Button>
					<div className="halcyon-chat-top-bar__identity">
						<div className="halcyon-chat-top-bar__avatar-frame">
							<HalcyonChatAvatar
								alt={avatarLabel}
								className="halcyon-chat-top-bar__avatar"
								avatarUrl={snapshot.thumbnailUrl}
								fallbackText={
									displayName.trim().charAt(0) || "?"
								}
								groupAvatarUrls={snapshot.groupAvatarUrls}
								imageClassName="halcyon-chat-top-bar__avatar-image"
								loading="eager"
							/>
						</div>
						<div
							className="halcyon-chat-top-bar__name"
							title={displayName}
						>
							{displayName}
						</div>
					</div>
					<div
						aria-label={translateHalcyon(
							"chatSessionSettings.topBar.actions",
						)}
						id={HALCYON_CHAT_TOP_BAR_ACTIONS_ID}
						className="halcyon-chat-top-bar__actions"
					>
						<Button
							aria-label={searchChatMessagesLabel}
							className="halcyon-chat-top-bar__action"
							size="icon-sm"
							title={searchChatMessagesLabel}
							type="button"
							variant="ghost"
							onClick={() => {
								handleMainInterfaceOpenChange(false);
								chatMessageSearchStore.open();
							}}
						>
							<UiIcon
								aria-hidden={true}
								className="halcyon-chat-top-bar__action-icon"
								icon={Search}
								size="sm"
							/>
						</Button>
					</div>
				</>
			)}
			<MobileHalcyonMainInterfacePanel
				bodyStart={
					showSecondaryTabsListFrame ? (
						<>
							<div
								id={
									HALCYON_MAIN_INTERFACE_SECONDARY_TABS_LIST_FRAME_ID
								}
								className="halcyon-smooth-tabs__list-frame"
								ref={setSecondaryTabsListFramePortalTarget}
							/>
							<div
								id={
									HALCYON_MAIN_INTERFACE_SECONDARY_TABS_AFTER_FRAME_ID
								}
								className="halcyon-main-interface__secondary-tabs-after-frame"
								ref={setSecondaryTabsAfterPortalTarget}
							/>
						</>
					) : null
				}
				contentScrollMode="children"
				headerTitle={mainInterfaceHeaderTitle}
				headerContent={
					<HalcyonMainInterfaceScopeStrip
						currentIdentitySnapshot={snapshot}
						favoriteChatEntitiesStore={
							mainInterfaceStores?.favoriteChatEntitiesStore
						}
						value={activeMainInterfaceSection}
						onValueChange={setActiveMainInterfaceSection}
					/>
				}
				open={isMainInterfaceOpen}
				onOpenChange={handleMainInterfaceOpenChange}
			>
				{hasMainInterfaceOpened ? (
					<HalcyonMainInterface
						activeSection={activeMainInterfaceSection}
						chatCatalogStore={mainInterfaceStores?.chatCatalogStore}
						currentChatIdentityStore={currentChatIdentityStore}
						favoriteChatEntitiesStore={
							mainInterfaceStores?.favoriteChatEntitiesStore
						}
						secondaryTabsAfterPortalTarget={
							showSecondaryTabsListFrame
								? secondaryTabsAfterPortalTarget
								: null
						}
						secondaryTabsListFramePortalTarget={
							showSecondaryTabsListFrame
								? secondaryTabsListFramePortalTarget
								: null
						}
						renderSillyTavernInterfaceRouteIcon={
							sillyTavernInterface?.renderRouteIcon
						}
						showSectionTabs={false}
						scopedChatCatalogStore={
							mainInterfaceStores?.scopedChatCatalogStore
						}
						onActiveSectionChange={setActiveMainInterfaceSection}
						onRequestClose={() => {
							handleMainInterfaceOpenChange(false);
						}}
						onSillyTavernInterfaceRouteOpen={
							sillyTavernInterface?.openRoute
						}
					/>
				) : null}
			</MobileHalcyonMainInterfacePanel>
		</div>
	);
}

function MobileChatTopBarRoot({
	chatMessageSearchStore,
	currentChatIdentityStore,
	documentRef,
	sillyTavernInterface,
}: {
	chatMessageSearchStore: ChatMessageSearchStore;
	currentChatIdentityStore: CurrentChatIdentityStore;
	documentRef: Document;
	sillyTavernInterface?: SendFormSillyTavernInterfaceAdapter;
}) {
	const snapshot = React.useSyncExternalStore(
		currentChatIdentityStore.subscribe,
		currentChatIdentityStore.getSnapshot,
		currentChatIdentityStore.getSnapshot,
	);

	return (
		<MobileChatTopBar
			chatMessageSearchStore={chatMessageSearchStore}
			currentChatIdentityStore={currentChatIdentityStore}
			documentRef={documentRef}
			sillyTavernInterface={sillyTavernInterface}
			snapshot={snapshot}
		/>
	);
}

export function createMobileChatTopBarFeature({
	chatMessageSearchStore,
	createCurrentChatIdentityStore:
		createIdentityStore = createCurrentChatIdentityStore,
	documentRef = document,
	sillyTavernInterface,
}: {
	chatMessageSearchStore?: ChatMessageSearchStore;
	createCurrentChatIdentityStore?: (args?: {
		documentRef?: Document;
	}) => CurrentChatIdentityStore;
	documentRef?: Document;
	sillyTavernInterface?: SendFormSillyTavernInterfaceAdapter;
} = {}): MobileChatTopBarFeature {
	const resolvedChatMessageSearchStore =
		chatMessageSearchStore ??
		createDefaultChatMessageSearchStore({ documentRef });
	const ownsChatMessageSearchStore = !chatMessageSearchStore;
	let currentChatIdentityStore: CurrentChatIdentityStore | null = null;
	let originalNextSibling: ChildNode | null = null;
	let originalParent: Node | null = null;
	let root: Root | null = null;
	let shell: HTMLDivElement | null = null;
	let topBarHost: HTMLDivElement | null = null;

	function mount() {
		if (root && shell?.isConnected && topBarHost?.isConnected) {
			return;
		}

		if (root || shell || topBarHost) {
			unmount();
		}

		const sheld = resolveSheld(documentRef);
		if (!sheld || !sheld.parentNode) {
			return;
		}

		if (sheld.parentElement?.id === HALCYON_CHAT_SESSION_SHELL_ID) {
			return;
		}

		const existingShell = documentRef.getElementById(
			HALCYON_CHAT_SESSION_SHELL_ID,
		);
		if (existingShell) {
			return;
		}

		originalParent = sheld.parentNode;
		originalNextSibling = sheld.nextSibling;

		shell = markHalcyonUiRoot(documentRef.createElement("div"));
		shell.id = HALCYON_CHAT_SESSION_SHELL_ID;
		shell.className = "halcyon-chat-session-shell";

		topBarHost = markHalcyonUiRoot(documentRef.createElement("div"));
		topBarHost.id = HALCYON_CHAT_TOP_BAR_HOST_ID;
		topBarHost.className = "halcyon-chat-top-bar-host";

		originalParent.insertBefore(shell, sheld);
		shell.append(topBarHost, sheld);

		currentChatIdentityStore = createIdentityStore({ documentRef });
		root = createRoot(topBarHost);
		root.render(
			withHalcyonErrorBoundary({
				children: (
					<MobileChatTopBarRoot
						chatMessageSearchStore={resolvedChatMessageSearchStore}
						currentChatIdentityStore={currentChatIdentityStore}
						documentRef={documentRef}
						sillyTavernInterface={sillyTavernInterface}
					/>
				),
				source: "mobile-chat-top-bar",
			}),
		);
	}

	function restoreSheld() {
		const sheld = resolveSheld(documentRef);
		if (!sheld || !shell?.contains(sheld)) {
			return;
		}

		if (originalParent) {
			if (
				originalNextSibling &&
				originalNextSibling.parentNode === originalParent
			) {
				originalParent.insertBefore(sheld, originalNextSibling);
				return;
			}

			originalParent.appendChild(sheld);
			return;
		}

		shell.parentNode?.insertBefore(sheld, shell);
	}

	function unmount() {
		resolvedChatMessageSearchStore.close();
		root?.unmount();
		root = null;
		currentChatIdentityStore?.dispose();
		currentChatIdentityStore = null;

		restoreSheld();
		shell?.remove();
		shell = null;
		topBarHost = null;
		originalParent = null;
		originalNextSibling = null;
	}

	function dispose() {
		unmount();
		if (ownsChatMessageSearchStore) {
			resolvedChatMessageSearchStore.dispose();
		}
	}

	return {
		dispose,
		mount,
		unmount,
	};
}
