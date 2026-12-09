/* Halcyon Theme for SillyTavern — runtime: settings, palette maths, banners, fonts. */
(() => {
	'use strict';

	const MODULE = 'halcyon';
	const FONT_PRESETS = {
		head: ['Cormorant Garamond', 'Playfair Display', 'DM Serif Display', 'Fraunces', 'Bodoni Moda', 'Cinzel', 'Lora', 'Inter', 'Space Grotesk', 'Syne', 'Unbounded', 'Caveat', 'Pacifico', 'Bebas Neue', 'Special Elite', 'UnifrakturCook'],
		body: ['', 'Inter', 'Nunito', 'Lora', 'Source Serif 4', 'Merriweather', 'IBM Plex Sans', 'Atkinson Hyperlegible', 'Literata', 'DM Sans'],
	};
	const PALETTES = {
		rose: '#e7adb9', iris: '#8b8cf0', sage: '#8fbf9f', ocean: '#5fb3d9',
		amber: '#e3b25c', coral: '#ef8a70', violet: '#b58cf0', mono: '#c9c9c9',
	};

	const DEFAULTS = {
		enabled: true,
		mode: 'auto', palette: 'rose', accent: '#e7adb9', tint: 'accent',
		radius: 18, blur: 14, surfaceAlpha: 78, density: 'cozy', chatWidth: 880,
		bgDim: 30, bgBlur: 6,
		bodyFont: '', bodyFontCustom: '', bodySize: 16, lineHeight: 1.6,
		banner: true, bannerUser: false, bannerHeight: 150, bannerPos: 30, bannerDim: 25, bannerBlur: 0, bannerQuality: 'full',
		headFont: 'Cormorant Garamond', headFontCustom: '', headFontUrl: '',
		headSize: 34, headWeight: 600, headItalic: true, headTrack: 0, headCase: 'none',
		headColor: 'char', headCustomColor: '#ffffff', headShadow: true,
		msgStyle: 'card', glow: true, avatarStyle: 'circle', avatarSize: 44, avatarMobileHide: true,
		quoteMode: 'char', quoteCustom: '#e7adb9', userColor: '#6ea8f7',
		timestamp: 'hover', meta: 'hover', actions: 'tap',
		topbar: 'always', composer: 'pill', motion: 'on',
		autoColor: true, charColors: {}, autoColors: {},
		presets: {}, customCss: '',
	};

	const LOOKS = {
		'Noir Rose': { mode: 'dark', palette: 'rose', accent: '#e7adb9', tint: 'accent', headFont: 'Cormorant Garamond', headItalic: true, headCase: 'none', msgStyle: 'card' },
		'Porcelain': { mode: 'light', palette: 'iris', accent: '#8b8cf0', tint: 'cool', headFont: 'Playfair Display', headItalic: false, headCase: 'none', msgStyle: 'card' },
		'Moss Garden': { mode: 'dark', palette: 'sage', accent: '#8fbf9f', tint: 'warm', headFont: 'Fraunces', headItalic: true, headCase: 'none', msgStyle: 'glass' },
		'Ink & Gold': { mode: 'dark', palette: 'amber', accent: '#e3b25c', tint: 'neutral', headFont: 'Cinzel', headItalic: false, headCase: 'uppercase', headTrack: 2, msgStyle: 'card' },
		'Sea Glass': { mode: 'light', palette: 'ocean', accent: '#3fa7b8', tint: 'cool', headFont: 'DM Serif Display', headItalic: false, headCase: 'none', msgStyle: 'glass' },
		'Quiet Mono': { mode: 'dark', palette: 'mono', accent: '#c9c9c9', tint: 'neutral', headFont: 'Space Grotesk', headItalic: false, headCase: 'none', msgStyle: 'flat' },
	};

	let S; // live settings
	let ctx;
	const $ = (sel, root = document) => root.querySelector(sel);
	const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
	const save = () => ctx.saveSettingsDebounced();

	/* ---------- colour helpers ---------- */
	function hexToHsl(hex) {
		const m = /^#?([0-9a-f]{6})$/i.exec((hex || '').trim());
		const n = parseInt(m ? m[1] : 'e7adb9', 16);
		let r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
		const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
		let h = 0, s = 0;
		if (d) {
			s = d / (1 - Math.abs(2 * l - 1));
			h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
			h = (h * 60 + 360) % 360;
		}
		return [Math.round(h), Math.round(s * 100), Math.round(l * 100)];
	}
	function hslToHex(h, s, l) {
		s /= 100; l /= 100;
		const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
		const f = (n) => Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))));
		return '#' + [f(0), f(8), f(4)].map((x) => x.toString(16).padStart(2, '0')).join('');
	}
	const hsl = (h, s, l, a) => (a == null ? `hsl(${h} ${s}% ${l}%)` : `hsl(${h} ${s}% ${l}% / ${a})`);
	const onColor = (hex) => {
		const n = parseInt(hex.slice(1), 16);
		const lum = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
		return lum > 0.58 ? '#111111' : '#ffffff';
	};
	const readable = (hex, mode) => {
		const [h, s, l] = hexToHsl(hex);
		return hslToHex(h, clamp(s, 30, 90), mode === 'dark' ? clamp(l, 66, 80) : clamp(l, 28, 42));
	};

	const resolveMode = () => S.mode === 'auto' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : S.mode;

	/* ---------- fonts ---------- */
	const loadedFonts = new Set();
	function loadGoogleFont(name) {
		if (!name || loadedFonts.has(name)) return;
		loadedFonts.add(name);
		const fam = encodeURIComponent(name).replace(/%20/g, '+');
		const tries = [
			`https://fonts.googleapis.com/css2?family=${fam}:ital,wght@0,400;0,600;0,700;1,400;1,600;1,700&display=swap`,
			`https://fonts.googleapis.com/css2?family=${fam}:wght@400;600;700&display=swap`,
			`https://fonts.googleapis.com/css2?family=${fam}&display=swap`,
		];
		const attempt = (i) => {
			if (i >= tries.length) return;
			const link = document.createElement('link');
			link.rel = 'stylesheet';
			link.href = tries[i];
			link.dataset.hvFont = name;
			link.onerror = () => { link.remove(); attempt(i + 1); };
			document.head.appendChild(link);
		};
		attempt(0);
	}
	function applyCustomFontUrl(url) {
		let el = $('#hv_font_custom');
		if (!url) { el?.remove(); return false; }
		if (!el) { el = document.createElement('style'); el.id = 'hv_font_custom'; document.head.appendChild(el); }
		const safe = url.replace(/["\\]/g, '');
		el.textContent = /\.css(\?|$)/i.test(safe)
			? `@import url("${safe}");`
			: `@font-face{font-family:"HV Custom Head";src:url("${safe}");font-display:swap;}`;
		return !/\.css(\?|$)/i.test(safe);
	}
	const fontStack = (name, fallback) => name ? `"${name.replace(/"/g, '')}", ${fallback}` : fallback;

	/* ---------- apply settings ---------- */
	function apply() {
		const b = document.body, st = b.style;
		b.classList.toggle('hv', !!S.enabled);
		$('#hv_tb_handle').hidden = !S.enabled;
		if (!S.enabled) { document.documentElement.removeAttribute('data-hv-mode'); decorateAll(); return; }

		const mode = resolveMode();
		document.documentElement.dataset.hvMode = mode;
		const dark = mode === 'dark';
		const [ah, as] = hexToHsl(S.accent);
		const th = { accent: ah, cool: 222, warm: 32, neutral: 0 }[S.tint] ?? ah;
		const ts = S.tint === 'neutral' ? 0 : dark ? Math.min(as, 16) : Math.min(as, 26);
		const L = dark ? { bg: 7, surface: 11, card: 13, field: 17, border: 25, text: 93, muted: 63, em: 78 }
			: { bg: 95, surface: 99, card: 100, field: 93, border: 85, text: 13, muted: 42, em: 32 };
		const a = clamp(S.surfaceAlpha, 30, 100) / 100;
		const [, , acL] = hexToHsl(S.accent);
		const accText = hslToHex(ah, clamp(as, 30, 92), dark ? Math.max(acL, 66) : Math.min(acL, 40));

		const set = (k, v) => st.setProperty(k, v);
		set('--hv-scheme', mode);
		set('--hv-accent', S.accent);
		set('--hv-accent-text', accText);
		set('--hv-on-accent', onColor(S.accent));
		set('--hv-bg', hsl(th, ts, L.bg));
		set('--hv-surface', hsl(th, ts, L.surface));
		set('--hv-panel', hsl(th, ts, L.surface, a));
		set('--hv-card', hsl(th, ts, L.card, dark ? 0.82 : 0.9));
		set('--hv-card-solid', hsl(th, ts, L.card));
		set('--hv-field', hsl(th, ts, L.field, dark ? 0.7 : 0.85));
		set('--hv-border', hsl(th, ts, L.border, dark ? 0.9 : 1));
		set('--hv-text', hsl(th, Math.min(ts, 10), L.text));
		set('--hv-muted', hsl(th, Math.min(ts, 10), L.muted));
		set('--hv-em', hsl(ah, Math.min(as, 30), L.em));
		set('--hv-shadow', dark ? 'rgb(0 0 0 / .55)' : 'rgb(40 40 60 / .22)');
		set('--hv-shade', dark ? '0 0 0' : '255 255 255');

		set('--hv-radius', `${S.radius}px`);
		set('--hv-blur', `${S.blur}px`);
		set('--hv-chat-width', `${S.chatWidth}px`);
		set('--hv-bg-blur', `${S.bgBlur}px`);
		set('--hv-bg-dim', String(S.bgDim / 100));
		set('--hv-glow', S.glow ? '45%' : '0%');

		// Body typography
		const bodyName = S.bodyFontCustom.trim() || S.bodyFont;
		loadGoogleFont(bodyName);
		set('--hv-body-font', fontStack(bodyName, 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif'));
		set('--hv-body-size', `${S.bodySize}px`);
		set('--hv-lh', String(S.lineHeight));

		// Header typography
		const isFile = applyCustomFontUrl(S.headFontUrl.trim());
		const headName = S.headFontUrl.trim() ? (isFile ? 'HV Custom Head' : (S.headFontCustom.trim() || S.headFont)) : (S.headFontCustom.trim() || S.headFont);
		if (!isFile) loadGoogleFont(headName);
		set('--hv-head-font', fontStack(headName, 'Georgia, serif'));
		set('--hv-head-size', `${S.headSize}px`);
		set('--hv-head-weight', String(S.headWeight));
		set('--hv-head-style', S.headItalic ? 'italic' : 'normal');
		set('--hv-head-track', `${S.headTrack}px`);
		set('--hv-head-case', S.headCase);
		set('--hv-head-color', { text: 'var(--hv-text)', accent: 'var(--hv-accent-text)', custom: S.headCustomColor }[S.headColor] || 'var(--hv-text)');
		set('--hv-head-shadow', S.headShadow ? `0 1px 14px ${dark ? 'rgb(0 0 0 / .65)' : 'rgb(255 255 255 / .8)'}` : 'none');

		// Banner
		set('--hv-banner-h', `${S.bannerHeight}px`);
		set('--hv-banner-pos', `${S.bannerPos}%`);
		set('--hv-banner-dim', String(S.bannerDim / 100));
		set('--hv-banner-blur', `${S.bannerBlur}px`);

		// Avatars & quotes
		set('--hv-avatar', `${S.avatarSize}px`);
		set('--hv-avatar-radius', S.avatarStyle === 'rounded' ? '12px' : '50%');
		set('--hv-quote-custom', S.quoteCustom);

		const d = b.dataset;
		d.hvBanner = S.banner ? 'on' : 'off';
		d.hvMsg = S.msgStyle; d.hvGlow = S.glow ? 'on' : 'off';
		d.hvAv = S.avatarStyle === 'hidden' ? 'hidden' : 'show';
		d.hvAvMobile = S.avatarMobileHide ? 'hide' : 'show';
		d.hvHead = S.headColor; d.hvQuote = S.quoteMode; d.hvTs = S.timestamp; d.hvMeta = S.meta; d.hvAct = S.actions;
		d.hvDensity = S.density; d.hvComposer = S.composer; d.hvTopbar = S.topbar; d.hvMotion = S.motion;

		let css = $('#hv_custom_css');
		if (!css) { css = document.createElement('style'); css.id = 'hv_custom_css'; document.head.appendChild(css); }
		css.textContent = S.customCss || '';

		decorateAll();
	}

	/* ---------- per-message banners & colours ---------- */
	const autoPending = new Set();
	function parseAvatar(img) {
		if (!img) return null;
		try {
			const u = new URL(img.getAttribute('src') || '', location.href);
			const file = u.searchParams.get('file');
			if (file) return { type: u.searchParams.get('type') || 'avatar', file };
			const m = /\/(characters|User Avatars)\/([^?#]+)/.exec(u.pathname);
			if (m) return { type: m[1] === 'characters' ? 'avatar' : 'persona', file: decodeURIComponent(m[2]) };
		} catch { /* ignore */ }
		return null;
	}
	const thumbUrl = (a) => `/thumbnail?type=${a.type}&file=${encodeURIComponent(a.file)}`;
	const fullUrl = (a) => a.type === 'persona' ? `/User Avatars/${encodeURIComponent(a.file)}` : `/characters/${encodeURIComponent(a.file)}`;

	function extractColor(url) {
		return new Promise((resolve) => {
			const img = new Image();
			img.onload = () => {
				try {
					const c = document.createElement('canvas'); c.width = c.height = 32;
					const x = c.getContext('2d', { willReadFrequently: true });
					x.drawImage(img, 0, 0, 32, 32);
					const px = x.getImageData(0, 0, 32, 32).data;
					let r = 0, g = 0, b = 0, w = 0;
					for (let i = 0; i < px.length; i += 4) {
						if (px[i + 3] < 200) continue;
						const mx = Math.max(px[i], px[i + 1], px[i + 2]), mn = Math.min(px[i], px[i + 1], px[i + 2]);
						const s = mx ? (mx - mn) / mx : 0, v = mx / 255;
						const wt = s * s * (v > 0.2 && v < 0.98 ? 1 : 0.2);
						r += px[i] * wt; g += px[i + 1] * wt; b += px[i + 2] * wt; w += wt;
					}
					if (w < 1.5) return resolve(null);
					const [h, s] = hexToHsl('#' + [r / w, g / w, b / w].map((n) => Math.round(n).toString(16).padStart(2, '0')).join(''));
					resolve(hslToHex(h, clamp(s, 40, 85), 60));
				} catch { resolve(null); }
			};
			img.onerror = () => resolve(null);
			img.src = url;
		});
	}

	function colorFor(a, isUser) {
		if (isUser) return S.userColor;
		return S.charColors[a.file] || (S.autoColor ? S.autoColors[a.file] : null) || null;
	}

	function decorate(mes) {
		if (!(mes instanceof HTMLElement) || !mes.classList.contains('mes')) return;
		if (!S.enabled) {
			mes.classList.remove('hv-banner');
			['--hv-banner-img', '--hv-char'].forEach((k) => mes.style.removeProperty(k));
			return;
		}
		const isUser = mes.getAttribute('is_user') === 'true';
		const a = parseAvatar($('.avatar img', mes));
		if (!a) return;

		const wantBanner = S.banner && (!isUser || S.bannerUser) && mes.getAttribute('is_system') !== 'true';
		mes.classList.toggle('hv-banner', wantBanner);
		if (wantBanner) {
			const url = S.bannerQuality === 'full' ? fullUrl(a) : thumbUrl(a);
			mes.style.setProperty('--hv-banner-img', `url("${url.replace(/"/g, '%22')}")`);
		}

		const col = colorFor(a, isUser);
		if (col) {
			const dark = document.documentElement.dataset.hvMode === 'dark';
			mes.style.setProperty('--hv-char', readable(col, dark ? 'dark' : 'light'));
		} else {
			mes.style.removeProperty('--hv-char');
			if (!isUser && S.autoColor && !autoPending.has(a.file) && !(a.file in S.autoColors)) {
				autoPending.add(a.file);
				extractColor(thumbUrl(a)).then((hex) => {
					autoPending.delete(a.file);
					S.autoColors[a.file] = hex || '';
					save();
					decorateAll();
				});
			}
		}
	}
	function decorateAll() { document.querySelectorAll('#chat .mes').forEach(decorate); }

	/* ---------- tucked-away behaviours ---------- */
	function wireBehaviours() {
		// Tap a message to reveal its actions
		$('#chat').addEventListener('click', (e) => {
			if (!S.enabled || S.actions !== 'tap') return;
			if (e.target.closest('a, button, input, textarea, select, summary, details, .mes_button, .mes_edit_buttons, .swipe_left, .swipe_right, .mes_img_container, .mes_media_container, video, audio')) return;
			if (String(getSelection()).length) return;
			const mes = e.target.closest('.mes');
			if (!mes) return;
			const open = !mes.classList.contains('hv-act-open');
			document.querySelectorAll('#chat .mes.hv-act-open').forEach((m) => m.classList.remove('hv-act-open'));
			mes.classList.toggle('hv-act-open', open);
		});

		// Top bar handle + drawer tracking
		const handle = document.createElement('button');
		handle.id = 'hv_tb_handle';
		handle.type = 'button';
		handle.setAttribute('aria-label', 'Show top bar');
		handle.addEventListener('click', () => document.body.classList.add('hv-tb-show'));
		document.body.appendChild(handle);
		let hideTimer;
		const syncDrawers = () => {
			const open = !!document.querySelector('.drawer-content.openDrawer, .drawer-content.pinnedOpen');
			document.body.classList.toggle('hv-drawer-open', open);
			if (!open && document.body.classList.contains('hv-tb-show')) {
				clearTimeout(hideTimer);
				hideTimer = setTimeout(() => document.body.classList.remove('hv-tb-show'), 2500);
			}
		};
		new MutationObserver(syncDrawers).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'] });
		$('#chat').addEventListener('pointerdown', () => {
			if (!document.body.classList.contains('hv-drawer-open')) document.body.classList.remove('hv-tb-show');
		});

		// Watch for new messages
		new MutationObserver((muts) => {
			for (const m of muts) m.addedNodes.forEach((n) => n instanceof HTMLElement && (n.classList?.contains('mes') ? decorate(n) : n.querySelectorAll?.('.mes').forEach(decorate)));
		}).observe($('#chat'), { childList: true });

		matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => S.mode === 'auto' && apply());

		const { eventSource, eventTypes } = ctx;
		[eventTypes.CHAT_CHANGED, eventTypes.MESSAGE_UPDATED, eventTypes.MESSAGE_SWIPED, eventTypes.CHARACTER_MESSAGE_RENDERED, eventTypes.USER_MESSAGE_RENDERED]
			.filter(Boolean).forEach((ev) => eventSource.on(ev, () => setTimeout(() => { decorateAll(); refreshCharBox?.(); }, 60)));

		// Quick light/dark switch in the wand (extensions) menu
		const menu = $('#extensionsMenu');
		if (menu && !$('#hv_menu_toggle')) {
			const item = document.createElement('div');
			item.id = 'hv_menu_toggle';
			item.className = 'list-group-item flex-container flexGap5 interactable';
			item.tabIndex = 0;
			item.innerHTML = '<div class="fa-solid fa-circle-half-stroke extensionsMenuExtensionButton"></div><span>Light / dark</span>';
			const flip = () => { S.mode = resolveMode() === 'dark' ? 'light' : 'dark'; save(); apply(); syncPanel(); };
			item.addEventListener('click', flip);
			item.addEventListener('keydown', (e) => (e.key === 'Enter' || e.key === ' ') && flip());
			menu.appendChild(item);
		}
	}

	/* ---------- settings panel ---------- */
	let refreshCharBox = null;
	const panelRefs = []; // [{key, el, type, valEl, fmt}]

	const SECTIONS = [
		{ id: 'look', icon: 'fa-palette', title: 'Look & colour', open: true, controls: [
			{ k: 'mode', t: 'seg', label: 'Mode', opts: [['light', 'Light', 'fa-sun'], ['auto', 'Auto', 'fa-circle-half-stroke'], ['dark', 'Dark', 'fa-moon']] },
			{ t: 'palette' },
			{ k: 'accent', t: 'color', label: 'Accent colour' },
			{ k: 'tint', t: 'select', label: 'Surface tint', opts: [['accent', 'Match accent'], ['neutral', 'Neutral grey'], ['cool', 'Cool blue'], ['warm', 'Warm sand']] },
			{ k: 'radius', t: 'range', label: 'Corner roundness', min: 0, max: 32, step: 1, u: 'px' },
			{ k: 'blur', t: 'range', label: 'Glass blur', min: 0, max: 40, step: 1, u: 'px' },
			{ k: 'surfaceAlpha', t: 'range', label: 'Panel opacity', min: 30, max: 100, step: 1, u: '%' },
			{ k: 'bgDim', t: 'range', label: 'Background dimming', min: 0, max: 90, step: 1, u: '%' },
			{ k: 'bgBlur', t: 'range', label: 'Background blur', min: 0, max: 30, step: 1, u: 'px' },
		] },
		{ id: 'banner', icon: 'fa-image', title: 'Banner & header font', controls: [
			{ k: 'banner', t: 'toggle', label: 'Avatar banner on messages' },
			{ k: 'bannerUser', t: 'toggle', label: 'Also on your messages' },
			{ k: 'bannerHeight', t: 'range', label: 'Banner height', min: 60, max: 320, step: 5, u: 'px' },
			{ k: 'bannerPos', t: 'range', label: 'Image focus (top ↔ bottom)', min: 0, max: 100, step: 1, u: '%' },
			{ k: 'bannerDim', t: 'range', label: 'Banner shade', min: 0, max: 85, step: 1, u: '%' },
			{ k: 'bannerBlur', t: 'range', label: 'Banner blur', min: 0, max: 24, step: 1, u: 'px' },
			{ k: 'bannerQuality', t: 'select', label: 'Banner image', opts: [['full', 'Sharp (full-size avatar)'], ['thumb', 'Fast (thumbnail)']] },
			{ t: 'hint', text: 'Header font' },
			{ k: 'headFont', t: 'select', label: 'Font preset', opts: FONT_PRESETS.head.map((f) => [f, f]) },
			{ k: 'headFontCustom', t: 'text', label: 'Or any Google Font name', ph: 'e.g. Bellefair', hint: 'Overrides the preset. Spelling must match fonts.google.com.' },
			{ k: 'headFontUrl', t: 'text', label: 'Or your own font file / stylesheet URL', ph: 'https://…/font.woff2 or a .css link', hint: 'Overrides both. A .woff2/.woff/.ttf/.otf file is used directly; for a .css link, also type that font’s family name in the box above.' },
			{ k: 'headSize', t: 'range', label: 'Size', min: 16, max: 72, step: 1, u: 'px' },
			{ k: 'headWeight', t: 'range', label: 'Weight', min: 300, max: 900, step: 100, u: '' },
			{ k: 'headTrack', t: 'range', label: 'Letter spacing', min: -2, max: 8, step: 0.5, u: 'px' },
			{ k: 'headItalic', t: 'toggle', label: 'Italic' },
			{ k: 'headCase', t: 'select', label: 'Letter case', opts: [['none', 'As written'], ['uppercase', 'UPPERCASE'], ['lowercase', 'lowercase'], ['capitalize', 'Capitalised']] },
			{ k: 'headColor', t: 'select', label: 'Name colour', opts: [['char', 'Character colour'], ['text', 'Text colour'], ['accent', 'Accent'], ['custom', 'Custom']] },
			{ k: 'headCustomColor', t: 'color', label: 'Custom name colour' },
			{ k: 'headShadow', t: 'toggle', label: 'Soft glow behind name' },
		] },
		{ id: 'type', icon: 'fa-font', title: 'Text', controls: [
			{ k: 'bodyFont', t: 'select', label: 'Reading font', opts: FONT_PRESETS.body.map((f) => [f, f || 'System default']) },
			{ k: 'bodyFontCustom', t: 'text', label: 'Or any Google Font name', ph: 'e.g. Crimson Pro' },
			{ k: 'bodySize', t: 'range', label: 'Text size', min: 12, max: 24, step: 1, u: 'px' },
			{ k: 'lineHeight', t: 'range', label: 'Line height', min: 1.2, max: 2.2, step: 0.05, u: '' },
		] },
		{ id: 'msg', icon: 'fa-comment-dots', title: 'Messages', controls: [
			{ k: 'msgStyle', t: 'select', label: 'Message style', opts: [['card', 'Card'], ['glass', 'Frosted glass'], ['flat', 'Flat, with dividers']] },
			{ k: 'density', t: 'select', label: 'Spacing', opts: [['compact', 'Compact'], ['cozy', 'Cozy'], ['roomy', 'Roomy']] },
			{ k: 'chatWidth', t: 'range', label: 'Chat width (desktop)', min: 520, max: 1400, step: 20, u: 'px' },
			{ k: 'glow', t: 'toggle', label: 'Tint card border with character colour' },
			{ k: 'avatarStyle', t: 'select', label: 'Avatar', opts: [['circle', 'Circle'], ['rounded', 'Rounded square'], ['hidden', 'Hidden']] },
			{ k: 'avatarSize', t: 'range', label: 'Avatar size', min: 28, max: 80, step: 2, u: 'px' },
			{ k: 'avatarMobileHide', t: 'toggle', label: 'Hide side avatar on phones when banner is on' },
			{ k: 'quoteMode', t: 'select', label: 'Dialogue colour', opts: [['char', 'Character colour'], ['accent', 'Accent'], ['custom', 'Custom'], ['theme', 'Same as text']] },
			{ k: 'quoteCustom', t: 'color', label: 'Custom dialogue colour' },
			{ k: 'userColor', t: 'color', label: 'Your colour (name & dialogue)' },
		] },
		{ id: 'char', icon: 'fa-user-pen', title: 'Character colour', controls: [
			{ k: 'autoColor', t: 'toggle', label: 'Pick colours from avatars automatically' },
			{ t: 'charbox' },
		] },
		{ id: 'tuck', icon: 'fa-eye-slash', title: 'Tuck-away controls', controls: [
			{ k: 'actions', t: 'select', label: 'Message buttons', opts: [['tap', 'Show when I tap a message'], ['hover', 'Show on hover / focus'], ['always', 'Always visible']] },
			{ k: 'timestamp', t: 'select', label: 'Timestamps', opts: [['hover', 'On hover / tap'], ['visible', 'Always'], ['hidden', 'Hidden']] },
			{ k: 'meta', t: 'select', label: 'Message #, timer, token count', opts: [['hover', 'On hover / tap'], ['visible', 'Always'], ['hidden', 'Hidden']] },
			{ k: 'topbar', t: 'select', label: 'Top bar', opts: [['always', 'Always visible'], ['auto', 'Auto-hide (tap the handle)']] },
			{ k: 'composer', t: 'select', label: 'Message box', opts: [['pill', 'Floating pill'], ['rounded', 'Rounded panel']] },
			{ k: 'motion', t: 'select', label: 'Animations', opts: [['on', 'On'], ['off', 'Off']] },
		] },
	];

	function mkRow(c) {
		const row = document.createElement('div');
		row.className = 'hv-row';
		const val = () => S[c.k];
		const commit = (v) => { S[c.k] = v; save(); apply(); };
		const labelEl = (extra = '') => `<label>${c.label}${extra}</label>`;

		if (c.t === 'hint') { row.innerHTML = `<div class="hv-lab"><b>${c.text}</b></div>`; return row; }

		if (c.t === 'toggle') {
			row.classList.add('hv-inline');
			row.innerHTML = `${labelEl()}<span class="hv-switch"><input type="checkbox"><span></span></span>`;
			const inp = $('input', row); inp.checked = !!val();
			inp.addEventListener('change', () => commit(inp.checked));
			panelRefs.push({ c, set: (v) => (inp.checked = !!v) });
		} else if (c.t === 'range') {
			row.innerHTML = `<label>${c.label}<span class="hv-val"></span></label><input type="range" min="${c.min}" max="${c.max}" step="${c.step}">`;
			const inp = $('input', row), out = $('.hv-val', row);
			const show = (v) => (out.textContent = `${v}${c.u}`);
			inp.value = val(); show(val());
			inp.addEventListener('input', () => { show(inp.value); S[c.k] = Number(inp.value); save(); apply(); });
			panelRefs.push({ c, set: (v) => { inp.value = v; show(v); } });
		} else if (c.t === 'select') {
			row.innerHTML = `${labelEl()}<select>${c.opts.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select>`;
			const sel = $('select', row); sel.value = val();
			sel.addEventListener('change', () => commit(sel.value));
			panelRefs.push({ c, set: (v) => (sel.value = v) });
		} else if (c.t === 'seg') {
			row.innerHTML = `<div class="hv-lab">${c.label}</div><div class="hv-seg" role="group">${c.opts.map(([v, l, i]) => `<button type="button" data-v="${v}"><i class="fa-solid ${i}"></i>${l}</button>`).join('')}</div>`;
			const btns = [...row.querySelectorAll('button')];
			const mark = (v) => btns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === v)));
			mark(val());
			btns.forEach((b) => b.addEventListener('click', () => { commit(b.dataset.v); mark(b.dataset.v); }));
			panelRefs.push({ c, set: mark });
		} else if (c.t === 'color') {
			row.classList.add('hv-inline');
			row.innerHTML = `${labelEl()}<input type="color">`;
			const inp = $('input', row); inp.value = val();
			inp.addEventListener('input', () => {
				if (c.k === 'accent') S.palette = 'custom';
				commit(inp.value);
				if (c.k === 'accent') syncPanel();
			});
			panelRefs.push({ c, set: (v) => (inp.value = v) });
		} else if (c.t === 'text') {
			row.innerHTML = `${labelEl()}<input type="text" placeholder="${c.ph || ''}" autocomplete="off" spellcheck="false">${c.hint ? `<small>${c.hint}</small>` : ''}`;
			const inp = $('input', row); inp.value = val();
			let t; inp.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => commit(inp.value), 350); });
			panelRefs.push({ c, set: (v) => (inp.value = v) });
		} else if (c.t === 'palette') {
			row.innerHTML = `<div class="hv-lab">Palette</div><div class="hv-swatches"></div>`;
			const box = $('.hv-swatches', row);
			Object.entries(PALETTES).forEach(([name, hex]) => {
				const b = document.createElement('button');
				b.type = 'button'; b.title = name; b.dataset.name = name; b.style.background = hex;
				b.addEventListener('click', () => { S.palette = name; S.accent = hex; save(); apply(); syncPanel(); });
				box.appendChild(b);
			});
			panelRefs.push({ c: { k: 'palette' }, set: (v) => box.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.name === v))) });
		} else if (c.t === 'charbox') {
			row.innerHTML = `<div class="hv-lab">Current character</div>
				<div class="hv-charbox"><span class="hv-dot"></span><span class="hv-name" style="flex:1"></span><input type="color"></div>
				<div class="hv-actions"><button type="button" class="menu_button hv-reset">Use automatic colour</button></div>
				<small>Colours the dialogue, name and card border for this character. In group chats each member uses their own.</small>`;
			const dot = $('.hv-dot', row), nm = $('.hv-name', row), inp = $('input', row), rst = $('.hv-reset', row);
			const cur = () => { const ch = ctx.characters?.[ctx.characterId]; return ch ? ch.avatar : null; };
			refreshCharBox = () => {
				const file = cur(), ch = ctx.characters?.[ctx.characterId];
				nm.textContent = ch ? ch.name : 'No character open';
				inp.disabled = rst.disabled = !file;
				const col = file ? (S.charColors[file] || S.autoColors[file] || S.accent) : S.accent;
				dot.style.background = col; inp.value = col;
			};
			inp.addEventListener('input', () => { const f = cur(); if (!f) return; S.charColors[f] = inp.value; save(); decorateAll(); refreshCharBox(); });
			rst.addEventListener('click', () => { const f = cur(); if (!f) return; delete S.charColors[f]; save(); decorateAll(); refreshCharBox(); });
			refreshCharBox();
		}
		return row;
	}

	function buildLooksSection() {
		const sec = document.createElement('details');
		sec.className = 'hv-sec';
		sec.innerHTML = `<summary><i class="fa-solid fa-swatchbook"></i>Looks, presets & custom CSS</summary><div class="hv-body"></div>`;
		const body = $('.hv-body', sec);
		const looksRow = document.createElement('div');
		looksRow.className = 'hv-row';
		looksRow.innerHTML = `<label>Built-in looks</label><select></select><div class="hv-actions"><button type="button" class="menu_button hv-apply-look">Apply look</button></div>`;
		const lsel = $('select', looksRow);
		const fillLooks = () => {
			const mine = Object.keys(S.presets);
			lsel.innerHTML = `<optgroup label="Built-in">${Object.keys(LOOKS).map((n) => `<option value="b:${n}">${n}</option>`).join('')}</optgroup>` +
				(mine.length ? `<optgroup label="Saved by you">${mine.map((n) => `<option value="u:${n}">${n}</option>`).join('')}</optgroup>` : '');
		};
		fillLooks();
		$('.hv-apply-look', looksRow).addEventListener('click', () => {
			const [kind, ...rest] = lsel.value.split(':'); const name = rest.join(':');
			Object.assign(S, structuredClone(kind === 'b' ? LOOKS[name] : S.presets[name]));
			save(); apply(); syncPanel();
		});
		body.appendChild(looksRow);

		const saveRow = document.createElement('div');
		saveRow.className = 'hv-row';
		saveRow.innerHTML = `<label>Save current settings as</label><input type="text" placeholder="Name your look"><div class="hv-actions"><button type="button" class="menu_button hv-save">Save</button><button type="button" class="menu_button hv-del">Delete selected</button></div>`;
		const nameInp = $('input', saveRow);
		$('.hv-save', saveRow).addEventListener('click', () => {
			const n = nameInp.value.trim(); if (!n) return;
			const { presets, charColors, autoColors, ...rest } = S;
			S.presets[n] = structuredClone(rest); save(); fillLooks(); lsel.value = `u:${n}`; nameInp.value = '';
		});
		$('.hv-del', saveRow).addEventListener('click', () => {
			if (!lsel.value.startsWith('u:')) return;
			delete S.presets[lsel.value.slice(2)]; save(); fillLooks();
		});
		body.appendChild(saveRow);

		const ioRow = document.createElement('div');
		ioRow.className = 'hv-row';
		ioRow.innerHTML = `<label>Backup</label><div class="hv-actions"><button type="button" class="menu_button hv-exp">Export JSON</button><button type="button" class="menu_button hv-imp">Import JSON</button><button type="button" class="menu_button hv-rst redWarningBG">Reset all</button></div><input type="file" accept="application/json" hidden>`;
		const file = $('input[type=file]', ioRow);
		$('.hv-exp', ioRow).addEventListener('click', () => {
			const blob = new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' });
			const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'halcyon-settings.json'; a.click(); URL.revokeObjectURL(a.href);
		});
		$('.hv-imp', ioRow).addEventListener('click', () => file.click());
		file.addEventListener('change', async () => {
			try { Object.assign(S, JSON.parse(await file.files[0].text())); save(); apply(); syncPanel(); fillLooks(); toastr?.success('Halcyon settings imported'); }
			catch { toastr?.error('That file is not valid Halcyon JSON'); }
			file.value = '';
		});
		$('.hv-rst', ioRow).addEventListener('click', () => {
			if (!confirm('Reset every Halcyon setting (including saved looks and character colours)?')) return;
			for (const k of Object.keys(S)) delete S[k];
			Object.assign(S, structuredClone(DEFAULTS)); save(); apply(); syncPanel(); fillLooks();
		});
		body.appendChild(ioRow);

		const cssRow = document.createElement('div');
		cssRow.className = 'hv-row';
		cssRow.innerHTML = `<label>Your own CSS</label><textarea spellcheck="false" placeholder="body.hv .mes_text { letter-spacing: .01em; }"></textarea><small>Applied last, so it wins over the theme.</small>`;
		const ta = $('textarea', cssRow); ta.value = S.customCss;
		let t; ta.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { S.customCss = ta.value; save(); apply(); }, 400); });
		panelRefs.push({ c: { k: 'customCss' }, set: (v) => (ta.value = v) });
		body.appendChild(cssRow);
		return sec;
	}

	function syncPanel() { panelRefs.forEach(({ c, set }) => set(S[c.k])); refreshCharBox?.(); }

	function buildPanel() {
		const host = $('#extensions_settings2');
		if (!host || $('#hv_settings')) return;
		const wrap = document.createElement('div');
		wrap.id = 'hv_settings';
		wrap.className = 'extension_container';
		wrap.innerHTML = `<div class="inline-drawer"><div class="inline-drawer-toggle inline-drawer-header"><b>Halcyon Theme</b><div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div></div><div class="inline-drawer-content"><div class="hv-panel"></div></div></div>`;
		const panel = $('.hv-panel', wrap);

		const master = document.createElement('div');
		master.className = 'hv-row hv-inline';
		master.style.padding = '4px 6px';
		master.innerHTML = `<label><b>Enable Halcyon</b></label><span class="hv-switch"><input type="checkbox"><span></span></span>`;
		const mi = $('input', master); mi.checked = S.enabled;
		mi.addEventListener('change', () => { S.enabled = mi.checked; save(); apply(); });
		panel.appendChild(master);

		SECTIONS.forEach((sec) => {
			const d = document.createElement('details');
			d.className = 'hv-sec'; d.open = !!sec.open;
			d.innerHTML = `<summary><i class="fa-solid ${sec.icon}"></i>${sec.title}</summary><div class="hv-body"></div>`;
			const body = $('.hv-body', d);
			sec.controls.forEach((c) => body.appendChild(mkRow(c)));
			panel.appendChild(d);
		});
		panel.appendChild(buildLooksSection());
		host.appendChild(wrap);
		syncPanel();
	}

	/* ---------- boot ---------- */
	let booted = false;
	function init() {
		if (booted) return; booted = true;
		ctx = SillyTavern.getContext();
		const store = ctx.extensionSettings;
		store[MODULE] = Object.assign(structuredClone(DEFAULTS), store[MODULE] || {});
		S = store[MODULE];
		for (const k of ['charColors', 'autoColors', 'presets']) if (!S[k] || typeof S[k] !== 'object') S[k] = {};
		wireBehaviours();
		buildPanel();
		apply();
		setTimeout(decorateAll, 400);
	}

	const boot = () => {
		const c = SillyTavern.getContext();
		c.eventSource.on(c.eventTypes.APP_READY, init);
		setTimeout(() => { if ($('#chat') && $('#extensions_settings2')) init(); }, 2500);
	};
	if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
