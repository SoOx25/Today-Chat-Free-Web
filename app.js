'use strict';

(() => {
  const $ = id => document.getElementById(id);
  const ui = {
    roomForm: $('room-form'), nick: $('nickname'),
    roomBrowser: $('room-browser'), roomList: $('room-list'), roomChoice: $('room-choice'),
    roomSearch: $('room-search'), requestRoom: $('request-room'), accountBadge: $('account-badge'),
    roomOnly: document.querySelectorAll('.room-only'),
    leaveButtons: document.querySelectorAll('.leave-room'), roomName: $('room-name'),
    nickOpen: $('nick-open'), accountOpen: $('account-open'), signOut: $('sign-out'),
    androidDownload: $('android-download'), androidDownloadStatus: $('android-download-status'),
    accountDialog: $('account-dialog'), accountClose: $('account-close'),
    loginForm: $('login-form'), loginEmail: $('login-email'), loginPassword: $('login-password'),
    registerForm: $('register-form'), registerEmail: $('register-email'),
    registerPassword: $('register-password'), registerCredentials: $('register-credentials'),
    birthDate: $('birth-date'), accountError: $('account-error'),
    nickDialog: $('nick-dialog'), nickClose: $('nick-close'), nickForm: $('nick-form'), nickEditorTitle: $('nick-editor-title'),
    nickText: $('nick-text'), nickTextLabel: $('nick-text-label'), nickPreview: $('nick-preview'),
    nickCount: $('nick-count'), nickSegments: $('nick-segments'), nickTabs: $('nick-tabs'),
    nickOptions: $('nick-options'), nickExample: $('nick-example'), nickSave: $('nick-save'), nickError: $('nick-error'),
    usersDialog: $('users-dialog'), usersClose: $('users-close'),
    userList: $('user-list'), usersError: $('users-error'),
    roomUserList: $('room-user-list'), roomUserCount: $('room-user-count'),
    userActionsDialog: $('user-actions-dialog'), userActionsTitle: $('user-actions-title'),
    userActionsList: $('user-actions-list'), userActionsClose: $('user-actions-close'), userActionsError: $('user-actions-error'),
    conversationTabs: $('conversation-tabs'), roomTab: $('room-tab'), privateTabs: $('private-tabs'), privateView: $('private-view'),
    privateStatus: $('private-status'), privateLogs: $('private-logs'),
    privateForm: $('private-form'), privateMessage: $('private-message'),
    inboxOpen: $('inbox-open'), inboxDialog: $('inbox-dialog'), inboxClose: $('inbox-close'), inboxList: $('inbox-list'), inboxError: $('inbox-error'),
    roomSettingsOpen: $('room-settings-open'), roomSettingsDialog: $('room-settings-dialog'),
    roomSettingsClose: $('room-settings-close'), roomSettingsList: $('room-settings-list'),
    roomSettingsError: $('room-settings-error'),
    roomInfo: $('room-info'), connections: document.querySelectorAll('.connection'), messages: $('messages'),
    empty: $('empty'), notice: $('notice'), messageForm: $('message-form'),
    message: $('message'), send: $('send'), suggestions: $('command-suggestions'),
    emojiOpen: $('emoji-open'), emojiPanel: $('emoji-panel'),
    textColorOpen: $('text-color-open'), textColorPalette: $('text-color-palette'),
  };
  const state = {
    client: null, user: null, profile: null, member: null, members: [], roomId: null, roomDeleted: false, selectedRoom: null, channel: null,
    lobby: null, inbox: null, onlineUsers: null, privateTarget: null, privateTabs: new Map(), pendingPrivate: new Map(),
    rooms: [], pinnedRooms: new Set(), pinBusy: false, roomCounts: null, connected: false, busy: false, commandBusy: false, messages: new Map(), sequence: 0,
    nickStyle: null, editorSegments: [], editorSelection: null, editorKind: 'nick', editorTab: 'fg',
    editorAlphabet: 'Negrita', editorCategory: 'Estrellas', editorHex: '', editorCursor: { start: 0, end: 0 }, textColor: '#000000',
  };
  const { editorColors, editorAlphabets, symbolCategories, editorEmojis } = window.TodayChatEditorOptions;
  const editorTabs = [
    { id: 'format', icon: 'B', label: 'Formato' },
    { id: 'fg', icon: 'T', label: 'Color texto' },
    { id: 'bg', icon: 'F', label: 'Color fondo' },
    { id: 'letters', icon: '§', label: 'Texto especial' },
    { id: 'symbols', icon: '✦', label: 'Símbolos' },
    { id: 'emojis', icon: '😊', label: 'Emojis' },
  ];
  const plainFormat = { bold: false, italic: false, underline: false, strike: false };
  const editorFormats = [
    { label: 'Normal', value: plainFormat },
    { label: 'Negrita', value: { ...plainFormat, bold: true }, toggle: 'bold' },
    { label: 'Cursiva', value: { ...plainFormat, italic: true }, toggle: 'italic' },
    { label: 'Subrayado', value: { ...plainFormat, underline: true }, toggle: 'underline' },
    { label: 'Tachado', value: { ...plainFormat, strike: true }, toggle: 'strike' },
    { label: 'Negrita cursiva', value: { ...plainFormat, bold: true, italic: true } },
    { label: 'Negrita subrayada', value: { ...plainFormat, bold: true, underline: true } },
    { label: 'Cursiva subrayada', value: { ...plainFormat, italic: true, underline: true } },
    { label: 'Subrayado y tachado', value: { ...plainFormat, underline: true, strike: true } },
  ];
  const textColors = [
    ['Negro', '#000000'], ['Rojo', '#b91c1c'], ['Azul', '#1d4ed8'], ['Verde', '#166534'],
    ['Morado', '#7e22ce'], ['Marrón', '#92400e'], ['Rosa', '#be185d'], ['Gris', '#475569'],
  ];
  const emojis = ['😀', '😂', '🥰', '😉', '😍', '😎', '😭', '😡', '🤔', '😘', '❤️', '💙', '🔥', '✨', '🎉', '👍', '🙏', '💬', '🌹', '☀️'];
  let downloadVersion = '1.0.7';
  let checkingDownload = false;
  const authStorageKey = 'today-chat-web-auth';
  const roomStorageKey = 'today-chat-web-room';
  window.installGuestPageCleanup(authStorageKey, roomStorageKey);
  const authStorage = {
    getItem(key) { return sessionStorage.getItem(key) ?? localStorage.getItem(key); },
    setItem(key, value) {
      const session = key === authStorageKey ? JSON.parse(value) : null;
      const persistent = session?.user && session.user.is_anonymous !== true && !!session.user.email;
      const target = persistent ? localStorage : sessionStorage;
      const other = persistent ? sessionStorage : localStorage;
      target.setItem(key, value);
      other.removeItem(key);
    },
    removeItem(key) { sessionStorage.removeItem(key); localStorage.removeItem(key); },
  };
  const clientSession = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
  const ranks = { member: 0, mod: 1, admin: 2, host2: 3, host: 4 };
  const commands = [
    { name: 'reglas', aliases: [], argument: '', description: 'Muestra las reglas a la sala', minimum: 0 },
    { name: 'comandos', aliases: ['help'], argument: '', description: 'Muestra esta ayuda', minimum: 1 },
    { name: 'mute', aliases: ['muzzle'], argument: '<nick>', description: 'Silencia a un usuario', minimum: 1 },
    { name: 'unmute', aliases: ['unmuzzle'], argument: '<nick>', description: 'Quita el silencio', minimum: 1 },
    { name: 'kick', aliases: [], argument: '<nick>', description: 'Expulsa de la sala', minimum: 1 },
    { name: 'notice', aliases: ['ann'], argument: '<texto>', description: 'Envía un aviso a la sala', minimum: 1 },
    { name: 'ban', aliases: [], argument: '<nick>', description: 'Bloquea de la sala', minimum: 2 },
    { name: 'unban', aliases: [], argument: '<nick>', description: 'Quita el bloqueo', minimum: 2 },
    { name: 'topic', aliases: [], argument: '<texto>', description: 'Cambia la bienvenida', minimum: 2 },
    { name: 'clear', aliases: [], argument: '', description: 'Limpia el chat de la sala', minimum: 2 },
    { name: 'admin', aliases: [], argument: '<nick>', description: 'Asigna administrador', minimum: 3 },
    { name: 'mod', aliases: [], argument: '<nick>', description: 'Asigna moderador', minimum: 3 },
    { name: 'member', aliases: [], argument: '<nick>', description: 'Quita el cargo', minimum: 3 },
  ];

  function notice(message) {
    ui.notice.textContent = message;
  }

  function describeError(error) {
    const message = error && typeof error.message === 'string' ? error.message : '';
    if (/nick_already_taken/i.test(message)) return 'Ese nick ya está ocupado. Prueba otro.';
    if (/network|fetch|timed.out/i.test(message)) return 'Revisa tu conexión e inténtalo de nuevo.';
    return message || 'No se pudo completar la operación. Inténtalo de nuevo.';
  }

  function compareVersions(first, second) {
    const pattern = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
    const a = first.match(pattern);
    const b = second.match(pattern);
    if (!a || !b) throw new Error('La versión de Android no es válida.');
    for (let index = 1; index <= 3; index++) {
      if (a[index].length !== b[index].length) return a[index].length > b[index].length ? 1 : -1;
      if (a[index] !== b[index]) return a[index] > b[index] ? 1 : -1;
    }
    return 0;
  }

  function isOfficialApk(value) {
    if (typeof value !== 'string') return false;
    try {
      const url = new URL(value);
      return url.protocol === 'https:' && url.hostname === 'github.com' && !url.port && !url.username && !url.password
        && !url.search && !url.hash
        && /^\/SoOx25\/today-chat-free-releases\/releases\/download\/[^/]+\/[^/]+\.apk$/i.test(url.pathname);
    } catch {
      return false;
    }
  }

  async function updateAndroidDownload() {
    if (checkingDownload || !state.client) return;
    checkingDownload = true;
    try {
      const { data, error } = await state.client.from('app_versions')
        .select('latest_version,download_url')
        .eq('app_name', 'Today_Chat_Free').eq('platform', 'android')
        .order('updated_at', { ascending: false }).order('id', { ascending: false })
        .limit(1).maybeSingle();
      if (error) throw error;
      if (!data || typeof data.latest_version !== 'string' || !isOfficialApk(data.download_url)) {
        throw new Error('No hay una versión Android válida publicada.');
      }
      if (compareVersions(data.latest_version, downloadVersion) < 0) {
        throw new Error('La versión publicada es anterior al enlace disponible.');
      }
      downloadVersion = data.latest_version;
      ui.androidDownload.href = data.download_url;
      ui.androidDownloadStatus.textContent = `Versión ${downloadVersion}`;
    } catch (error) {
      console.warn('No se pudo actualizar el enlace de Android.', describeError(error));
      ui.androidDownloadStatus.textContent = `No se pudo comprobar la versión. Enlace disponible: ${downloadVersion}.`;
    } finally {
      checkingDownload = false;
    }
  }

  function updateControls() {
    const inRoom = !!state.roomId;
    const enteringRoom = inRoom && !document.body.classList.contains('in-room');
    document.body.classList.toggle('in-room', inRoom);
    if (enteringRoom) window.scrollTo(0, 0);
    ui.leaveButtons.forEach(button => { button.disabled = state.busy || !inRoom; });
    ui.nick.disabled = state.busy || inRoom || !!state.profile;
    ui.nickOpen.disabled = state.busy || !state.user;
    ui.accountOpen.disabled = state.busy || !state.user;
    ui.accountOpen.hidden = !!state.profile;
    ui.signOut.hidden = !state.user || state.user.is_anonymous === true;
    ui.signOut.disabled = state.busy;
    ui.accountBadge.textContent = state.profile ? 'WEB · CUENTA' : 'WEB · INVITADO';
    const unread = [...state.pendingPrivate.values()].reduce((total, item) => total + item.unread, 0);
    ui.inboxOpen.hidden = !state.inbox && !state.pendingPrivate.size;
    ui.inboxOpen.textContent = unread ? `Privados (${unread})` : 'Privados';
    ui.roomBrowser.hidden = inRoom;
    ui.roomOnly.forEach(element => { element.hidden = !inRoom; });
    ui.conversationTabs.hidden = !inRoom || state.privateTabs.size === 0;
    ui.messages.hidden = !inRoom || !!state.privateTarget;
    ui.messageForm.hidden = !inRoom || !!state.privateTarget;
    ui.privateView.hidden = !inRoom || !state.privateTarget;
    ui.roomChoice.textContent = state.selectedRoom ? `Sala: ${state.selectedRoom.name}` : 'Elige una sala de la lista.';
    ui.roomList.querySelectorAll('.room-card').forEach(button => {
      button.disabled = state.busy || inRoom || !state.user;
      button.setAttribute('aria-pressed', String(button.dataset.roomId === state.selectedRoom?.id));
    });
    ui.roomList.querySelectorAll('.room-pin').forEach(button => {
      button.disabled = state.busy || state.pinBusy || !state.profile;
    });
    ui.requestRoom.disabled = state.busy || !state.profile;
    ui.requestRoom.title = state.profile ? '' : 'Inicia sesión con una cuenta para solicitar una sala.';
    const canType = inRoom && state.connected && !state.busy && !state.commandBusy;
    const canSend = canType && (!state.member?.is_muted || /^\/reglas$/i.test(ui.message.value.trim()));
    ui.message.disabled = !canType;
    ui.message.placeholder = state.member?.is_muted ? 'Silenciado: puedes usar /reglas' : 'Escribe un mensaje…';
    ui.send.disabled = !canSend;
    ui.emojiOpen.disabled = !canType || !!state.member?.is_muted;
    if (!canSend) {
      ui.emojiPanel.hidden = true;
      ui.emojiOpen.setAttribute('aria-expanded', 'false');
    }
    ui.connections.forEach(connection => {
      connection.classList.toggle('online', state.connected);
      connection.lastElementChild.textContent = state.connected ? 'En línea' : 'Desconectado';
    });
    updateSuggestions();
  }

  function validStyledText(text, maximum) {
    const length = Array.from(text).length;
    return text === text.trim() && length >= 2 && length <= maximum && !/[\u0000-\u001f\u007f-\u009f]/u.test(text);
  }

  function validNick(nick) {
    return validStyledText(nick, 32);
  }

  function nickStyle(nick) {
    return {
      version: 1,
      segments: [{ char: nick, fg: '#000000', bg: null, bold: false, italic: false, underline: false, strike: false }],
    };
  }

  function renderNick(container, nick, style) {
    if (style && style.version === 1 && Array.isArray(style.segments)
      && style.segments.every(segment => segment && typeof segment.char === 'string')
      && style.segments.map(segment => segment.char).join('') === nick) {
      for (const segment of style.segments) {
        const span = document.createElement('span');
        span.textContent = segment.char;
        if (typeof segment.fg === 'string' && /^#[0-9a-f]{6}$/i.test(segment.fg)) span.style.color = segment.fg;
        if (typeof segment.bg === 'string' && /^#[0-9a-f]{6}$/i.test(segment.bg)) span.style.backgroundColor = segment.bg;
        if (segment.bold === true) span.style.fontWeight = 'bold';
        if (segment.italic === true) span.style.fontStyle = 'italic';
        const decorations = [];
        if (segment.underline === true) decorations.push('underline');
        if (segment.strike === true) decorations.push('line-through');
        if (decorations.length) span.style.textDecoration = decorations.join(' ');
        container.append(span);
      }
      return;
    }
    container.textContent = nick;
    if (style && typeof style.textColor === 'string' && /^#[0-9a-f]{6}$/i.test(style.textColor)) container.style.color = style.textColor;
    if (style && typeof style.backgroundColor === 'string' && /^#[0-9a-f]{6}$/i.test(style.backgroundColor)) container.style.backgroundColor = style.backgroundColor;
    if (style && style.font === 'Unicode Bold') container.style.fontWeight = 'bold';
    if (style && style.font === 'Unicode Italic') container.style.fontStyle = 'italic';
    if (style && typeof style.symbols === 'string') container.textContent = `${style.symbols}${nick}${style.symbols}`;
  }

  function splitNick(value) {
    if (typeof Intl.Segmenter === 'function') {
      return [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(value)].map(item => item.segment);
    }
    return Array.from(value);
  }

  function editorSegments(value, style) {
    if (style?.version === 1 && Array.isArray(style.segments)
      && style.segments.map(item => item.char).join('') === value) {
      return style.segments.flatMap(item => splitNick(item.char).map(char => ({ ...item, char })));
    }
    return splitNick(value).map(char => ({
      char, fg: /^#[0-9a-f]{6}$/i.test(style?.textColor || '') ? style.textColor : '#000000',
      bg: /^#[0-9a-f]{6}$/i.test(style?.backgroundColor || '') ? style.backgroundColor : null,
      bold: style?.font === 'Unicode Bold', italic: style?.font === 'Unicode Italic', underline: false, strike: false,
    }));
  }

  function editorButton(label, className, onClick) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = className;
    button.textContent = label;
    button.addEventListener('click', onClick);
    return button;
  }

  function renderNickOptions() {
    const panel = ui.nickOptions;
    const selected = state.editorSegments[state.editorSelection === 'all' ? 0 : state.editorSelection];
    panel.replaceChildren();
    if (state.editorTab === 'format') {
      const grid = document.createElement('div');
      grid.className = 'nick-format-grid';
      for (const option of editorFormats) {
        const active = selected && (option.toggle ? selected[option.toggle]
          : Object.keys(option.value).every(key => selected[key] === option.value[key]));
        const button = editorButton('', 'nick-format-sample', () => updateNickFormat(option.toggle
          ? { [option.toggle]: !selected?.[option.toggle] } : option.value));
        button.setAttribute('aria-label', option.label);
        button.setAttribute('aria-pressed', String(!!active));
        const sample = document.createElement('span');
        sample.className = 'nick-format-letters';
        sample.textContent = 'Aa';
        sample.style.fontWeight = option.value.bold ? 'bold' : 'normal';
        sample.style.fontStyle = option.value.italic ? 'italic' : 'normal';
        sample.style.textDecoration = [option.value.underline && 'underline', option.value.strike && 'line-through'].filter(Boolean).join(' ') || 'none';
        const label = document.createElement('span');
        label.className = 'nick-format-label';
        label.textContent = option.label;
        button.append(sample, label);
        grid.append(button);
      }
      grid.append(editorButton('Limpiar formato', 'nick-clear', () => updateNickFormat({
        ...plainFormat, fg: '#F472B6', bg: null,
      })));
      panel.append(grid);
      return;
    }
    if (state.editorTab === 'fg' || state.editorTab === 'bg') {
      const isForeground = state.editorTab === 'fg';
      const title = document.createElement('p');
      title.className = 'nick-option-title';
      title.textContent = isForeground ? 'Color de texto' : 'Color de fondo';
      panel.append(title);
      if (!isForeground) {
        const clear = editorButton('Sin fondo', 'nick-clear', () => updateNickFormat({ bg: null }));
        clear.setAttribute('aria-pressed', String(!!selected && selected.bg === null));
        panel.append(clear);
      }
      const grid = document.createElement('div');
      grid.className = 'nick-color-grid';
      for (const color of editorColors) {
        const button = editorButton('', 'nick-swatch', () => updateNickFormat(isForeground ? { fg: color } : { bg: color }));
        button.style.backgroundColor = color;
        button.setAttribute('aria-label', `${isForeground ? 'Texto' : 'Fondo'} ${color}`);
        button.setAttribute('aria-pressed', String((isForeground ? selected?.fg : selected?.bg)?.toUpperCase() === color));
        grid.append(button);
      }
      panel.append(grid);
      const hexRow = document.createElement('div');
      hexRow.className = 'nick-hex';
      const hex = document.createElement('input');
      hex.type = 'text';
      hex.maxLength = 7;
      hex.placeholder = '#FF00AA';
      hex.setAttribute('aria-label', 'Color hexadecimal');
      hex.value = state.editorHex;
      hex.addEventListener('input', () => { state.editorHex = hex.value; });
      const apply = editorButton('Aplicar color', '', () => {
        const color = state.editorHex.trim().toUpperCase();
        if (!/^#[0-9A-F]{6}$/.test(color)) {
          ui.nickError.textContent = 'Usa un color hexadecimal como #FF00AA.';
          return;
        }
        updateNickFormat(isForeground ? { fg: color } : { bg: color });
      });
      hexRow.append(hex, apply);
      panel.append(hexRow);
      return;
    }
    if (state.editorTab === 'letters' || state.editorTab === 'symbols') {
      const letters = state.editorTab === 'letters';
      const categories = letters ? editorAlphabets : symbolCategories;
      const current = letters ? state.editorAlphabet : state.editorCategory;
      const bar = document.createElement('div');
      bar.className = 'nick-categories';
      for (const name of Object.keys(categories)) {
        const button = editorButton(name, '', () => {
          if (letters) state.editorAlphabet = name;
          else state.editorCategory = name;
          renderNickOptions();
        });
        button.setAttribute('aria-pressed', String(name === current));
        if (letters) button.title = categories[name].slice(0, 3).join('');
        bar.append(button);
      }
      panel.append(bar);
      const grid = document.createElement('div');
      grid.className = 'nick-symbol-grid';
      for (const symbol of categories[current]) {
        const button = editorButton(symbol, 'nick-symbol', () => insertEditorText(symbol));
        button.setAttribute('aria-label', `Insertar ${symbol}`);
        grid.append(button);
      }
      panel.append(grid);
      if (letters) {
        const hint = document.createElement('p');
        hint.className = 'nick-hint';
        hint.textContent = 'Los glifos disponibles dependen del dispositivo.';
        panel.append(hint);
      }
      return;
    }
    const grid = document.createElement('div');
    grid.className = 'nick-symbol-grid';
    for (const emoji of editorEmojis) {
      const button = editorButton(emoji, 'nick-symbol', () => insertEditorText(emoji));
      button.setAttribute('aria-label', `Insertar ${emoji}`);
      grid.append(button);
    }
    panel.append(grid);
  }

  function renderNickEditor() {
    const segments = state.editorSegments;
    const text = segments.map(item => item.char).join('');
    const maximum = state.editorKind === 'facade' ? 80 : 32;
    ui.nickCount.textContent = `${Array.from(text).length}/${maximum} · Toca una letra y elige su color.`;
    ui.nickPreview.replaceChildren();
    if (text) renderNick(ui.nickPreview, text, { version: 1, segments });
    else ui.nickPreview.textContent = state.editorKind === 'facade' ? 'Tu sala' : 'Tu nick';
    ui.nickSegments.replaceChildren();
    const all = editorButton('Todas', '', () => { state.editorSelection = 'all'; renderNickEditor(); });
    all.setAttribute('aria-label', 'Seleccionar todas las letras');
    all.setAttribute('aria-pressed', String(state.editorSelection === 'all'));
    ui.nickSegments.append(all);
    segments.forEach((segment, index) => {
      const button = editorButton('', '', () => {
        state.editorSelection = index;
        const position = segments.slice(0, index + 1).reduce((length, item) => length + item.char.length, 0);
        state.editorCursor = { start: position, end: position };
        ui.nickText.setSelectionRange(position, position);
        renderNickEditor();
      });
      button.setAttribute('aria-label', `Seleccionar ${segment.char}, posición ${index + 1}`);
      button.setAttribute('aria-pressed', String(state.editorSelection === index || state.editorSelection === 'all'));
      renderNick(button, segment.char, { version: 1, segments: [segment] });
      ui.nickSegments.append(button);
    });
    ui.nickTabs.replaceChildren();
    for (const tab of editorTabs) {
      const button = editorButton('', '', () => { state.editorTab = tab.id; renderNickEditor(); });
      button.setAttribute('aria-label', tab.label);
      button.setAttribute('aria-pressed', String(state.editorTab === tab.id));
      const icon = document.createElement('span');
      icon.className = 'nick-tab-icon';
      icon.textContent = tab.icon;
      const label = document.createElement('span');
      label.textContent = tab.label;
      button.append(icon, label);
      ui.nickTabs.append(button);
    }
    renderNickOptions();
  }

  function changeNickText(nextSelection) {
    const previousText = state.editorSegments.map(item => item.char).join('');
    const maximum = state.editorKind === 'facade' ? 80 : 32;
    if (Array.from(ui.nickText.value).length > maximum || /[\u0000-\u001f\u007f-\u009f]/u.test(ui.nickText.value)) {
      ui.nickText.value = previousText;
      ui.nickError.textContent = `Usa hasta ${maximum} caracteres, sin saltos de línea.`;
      return false;
    }
    const chars = splitNick(ui.nickText.value);
    const previous = state.editorSegments;
    let start = 0;
    while (start < previous.length && start < chars.length && previous[start].char === chars[start]) start++;
    let end = 0;
    while (end < previous.length - start && end < chars.length - start
      && previous[previous.length - 1 - end].char === chars[chars.length - 1 - end]) end++;
    state.editorSegments = chars.map((char, index) => {
      if (index < start) return previous[index];
      if (index >= chars.length - end) return previous[previous.length - (chars.length - index)];
      return { char, fg: '#000000', bg: null, bold: false, italic: false, underline: false, strike: false };
    });
    if (!chars.length) state.editorSelection = null;
    else if (typeof nextSelection === 'number') state.editorSelection = Math.min(nextSelection, chars.length - 1);
    else if (state.editorSelection === null) state.editorSelection = 0;
    else if (typeof state.editorSelection === 'number' && state.editorSelection >= chars.length) state.editorSelection = chars.length - 1;
    ui.nickError.textContent = '';
    renderNickEditor();
    return true;
  }

  function updateNickFormat(format) {
    if (state.editorSelection === null) {
      ui.nickError.textContent = 'Selecciona una letra o elige Todas antes de aplicar el formato.';
      return;
    }
    state.editorSegments = state.editorSegments.map((item, index) =>
      state.editorSelection === 'all' || state.editorSelection === index ? { ...item, ...format } : item);
    ui.nickError.textContent = '';
    renderNickEditor();
  }

  function rememberEditorCursor() {
    state.editorCursor = { start: ui.nickText.selectionStart ?? 0, end: ui.nickText.selectionEnd ?? 0 };
  }

  function insertEditorText(value) {
    const text = ui.nickText.value;
    const { start, end } = state.editorCursor;
    const next = text.slice(0, start) + value + text.slice(end);
    const maximum = state.editorKind === 'facade' ? 80 : 32;
    if (Array.from(next).length > maximum) {
      ui.nickError.textContent = `El máximo es ${maximum} caracteres.`;
      return;
    }
    ui.nickText.value = next;
    if (!changeNickText(splitNick(text.slice(0, start)).length)) return;
    const position = start + value.length;
    state.editorCursor = { start: position, end: position };
    ui.nickText.focus({ preventScroll: true });
    ui.nickText.setSelectionRange(position, position);
  }

  function openNickEditor(kind = 'nick') {
    state.editorKind = kind;
    const nick = kind === 'facade'
      ? state.selectedRoom?.facade_text || state.selectedRoom?.name || ''
      : state.profile?.nick_display ?? ui.nick.value;
    const style = kind === 'facade' ? state.selectedRoom?.facade_style_json : state.profile?.nick_style_json ?? state.nickStyle;
    state.editorSegments = editorSegments(nick, style);
    state.editorSelection = state.editorSegments.length ? 0 : null;
    state.editorTab = 'fg';
    state.editorAlphabet = 'Negrita';
    state.editorCategory = 'Estrellas';
    state.editorHex = '';
    state.editorCursor = { start: nick.length, end: nick.length };
    ui.nickEditorTitle.textContent = kind === 'facade' ? 'Pintar fachada' : 'Personaliza tu nick';
    ui.nickTextLabel.textContent = kind === 'facade' ? 'Nombre de la fachada' : 'Nick';
    ui.nickSave.textContent = kind === 'facade' ? 'Guardar fachada' : 'Guardar nick';
    ui.nickExample.hidden = kind === 'facade';
    ui.nickText.value = nick;
    ui.nickError.textContent = '';
    renderNickEditor();
    ui.nickDialog.showModal();
  }

  async function saveNick(event) {
    event.preventDefault();
    const nick = ui.nickText.value;
    const maximum = state.editorKind === 'facade' ? 80 : 32;
    if (!validStyledText(nick, maximum)) {
      ui.nickError.textContent = `El texto debe tener entre 2 y ${maximum} caracteres, sin espacios en los extremos ni caracteres de control.`;
      return;
    }
    const style = { version: 1, segments: state.editorSegments.map(item => ({ ...item })) };
    ui.nickError.textContent = '';
    ui.nickForm.querySelector('button[type="submit"]').disabled = true;
    try {
      if (state.editorKind === 'facade') {
        const { error } = await state.client.rpc('save_room_facade', { p_room_id: state.roomId, p_text: nick, p_style: style });
        if (error) throw error;
        state.selectedRoom.facade_text = nick;
        state.selectedRoom.facade_style_json = style;
        ui.nickDialog.close();
        try {
          const dispatch = await state.client.functions.invoke('moderation-dispatch', {
            body: { roomId: state.roomId, targetId: null, action: 'facade' },
          });
          if (dispatch.error) throw dispatch.error;
          notice('Fachada guardada.');
        } catch { notice('Fachada guardada, pero no se pudo avisar al lobby.'); }
        return;
      }
      if (state.roomId || state.profile) {
        const { data, error } = await state.client.rpc('save_my_nick', { p_nick: nick, p_style: style });
        if (error) throw error;
        if (state.profile) state.profile = data;
      }
      state.nickStyle = style;
      ui.nick.value = nick;
      ui.nickDialog.close();
      if (state.channel) {
        try {
          await refreshMember(state.channel);
          trackLobbyPresence();
          if (state.channel?.state === 'joined') {
            const result = await state.channel.track({ id: state.member.id, nick: state.member.nick, role: state.member.role, style: state.member.style });
            if (result !== 'ok') throw new Error('No se pudo actualizar la presencia de la sala.');
          }
        } catch (error) { notice(`Nick guardado, pero no se pudo actualizar la sala: ${describeError(error)}`); }
      }
    } catch (error) {
      ui.nickError.textContent = `No se pudo guardar el nick: ${describeError(error)}`;
    } finally {
      ui.nickForm.querySelector('button[type="submit"]').disabled = false;
      updateControls();
    }
  }

  function messageKey(message) {
    return message.clientId ? `${message.senderId}:${message.clientId}` : `id:${message.id}`;
  }

  function validMessage(message) {
    return message && typeof message.id === 'string' && typeof message.senderId === 'string'
      && typeof message.nick === 'string' && typeof message.text === 'string'
      && typeof message.createdAt === 'string';
  }

  function historyKey(topic, ownerId = state.user.id) {
    return `today-chat-web-history:${ownerId}:${topic}`;
  }

  function readHistory(topic) {
    const raw = localStorage.getItem(historyKey(topic));
    if (!raw) return [];
    const messages = JSON.parse(raw);
    if (!Array.isArray(messages)) throw new Error('El historial local es inválido.');
    return messages.filter(validMessage).slice(-50);
  }

  function storeHistory(topic, message) {
    try {
      const history = readHistory(topic).filter(item => messageKey(item) !== messageKey(message));
      history.push(message);
      localStorage.setItem(historyKey(topic), JSON.stringify(history.slice(-50)));
    } catch (error) {
      notice(`No se pudo guardar el historial local: ${describeError(error)}`);
    }
  }

  function loadRoomHistory(topic) {
    try {
      for (const message of readHistory(topic)) showMessage(message, true);
    } catch (error) {
      notice(`No se pudo leer el historial local: ${describeError(error)}`);
    }
  }

  function showMessage(message, confirmed) {
    if (!validMessage(message)) return;
    const follow = ui.messages.scrollHeight - ui.messages.scrollTop - ui.messages.clientHeight <= 40;
    const key = messageKey(message);
    let entry = state.messages.get(key);
    if (!entry) {
      const row = document.createElement('div');
      row.className = 'message-row';
      entry = { row, confirmed: false };
      state.messages.set(key, entry);
      ui.messages.append(row);
    }
    entry.confirmed ||= confirmed;
    entry.message = message;
    const nick = document.createElement('button');
    nick.type = 'button';
    nick.className = 'message-nick-button';
    nick.setAttribute('aria-label', `Opciones de ${message.nick}`);
    const nickContent = document.createElement('span');
    nickContent.className = 'message-nick';
    renderNick(nickContent, message.nick, message.style);
    nick.append(nickContent);
    nick.addEventListener('click', () => {
      const member = state.members.find(user => user.id === message.senderId);
      if (member && state.onlineUsers?.has(member.id)) openUserActions(member);
      else notice('Ese usuario ya no está conectado en esta sala.');
    });
    const text = document.createElement('span');
    text.textContent = `: ${message.text}`;
    if (textColors.some(([, color]) => color === message.textColor)) text.style.color = message.textColor;
    entry.row.replaceChildren(nick, text);
    if (message.status === 'error') {
      const error = document.createElement('span');
      error.className = 'message-error';
      error.textContent = 'No enviado';
      entry.row.append(error);
    }
    ui.empty.hidden = true;
    while (state.messages.size > 50) {
      const oldest = state.messages.keys().next().value;
      state.messages.get(oldest).row.remove();
      state.messages.delete(oldest);
    }
    if (follow) ui.messages.scrollTop = ui.messages.scrollHeight;
  }

  function clearMessages() {
    for (const entry of state.messages.values()) entry.row.remove();
    ui.messages.querySelectorAll('.system-message').forEach(element => element.remove());
    ui.messages.querySelectorAll('.room-rules').forEach(element => element.remove());
    state.messages.clear();
    ui.empty.hidden = false;
  }

  function showSystemMessage(text) {
    const follow = ui.messages.scrollHeight - ui.messages.scrollTop - ui.messages.clientHeight <= 40;
    const row = document.createElement('div');
    row.className = 'system-message';
    row.textContent = text;
    ui.empty.hidden = true;
    ui.messages.append(row);
    if (follow) ui.messages.scrollTop = ui.messages.scrollHeight;
  }

  function updateRoomRules() {
    let row = ui.messages.querySelector('.room-rules');
    const rules = state.selectedRoom?.rules_text || '';
    if (!rules) { row?.remove(); return; }
    if (!row) {
      const follow = ui.messages.scrollHeight - ui.messages.scrollTop - ui.messages.clientHeight <= 40;
      row = document.createElement('div');
      row.className = 'room-rules';
      row.textContent = rules;
      ui.messages.append(row);
      if (follow) ui.messages.scrollTop = ui.messages.scrollHeight;
    }
    row.textContent = rules;
    ui.empty.hidden = true;
  }

  function availableCommands() {
    const rank = ranks[state.member?.role] ?? 0;
    return commands.filter(command => rank >= command.minimum);
  }

  function showCommands() {
    const available = availableCommands();
    showSystemMessage(available.length ? available.map(command =>
      `/${command.name}${command.aliases.length ? ` (/${command.aliases.join(', /')})` : ''}${command.argument ? ` ${command.argument}` : ''} — ${command.description}`).join('\n')
      : 'No tienes comandos de moderación en esta sala.');
  }

  function updateSuggestions() {
    const text = ui.message.value;
    const available = state.roomId && !state.privateTarget && text.startsWith('/') && !/\s/.test(text)
      ? availableCommands().filter(command => [command.name, ...command.aliases].some(name => name.startsWith(text.slice(1).toLowerCase())))
      : [];
    ui.suggestions.replaceChildren();
    ui.suggestions.hidden = available.length === 0;
    for (const command of available) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = `/${command.name}`;
      button.addEventListener('click', () => {
        ui.message.value = `/${command.name}${command.argument ? ' ' : ''}`;
        updateSuggestions();
        ui.message.focus();
      });
      ui.suggestions.append(button);
    }
  }

  function runCommand(value) {
    const match = value.match(/^\/(\S+)(?:\s+([\s\S]*))?$/u);
    if (!match) { showSystemMessage('Escribe un comando después de /.'); return; }
    const name = match[1].toLowerCase();
    const command = commands.find(item => item.name === name || item.aliases.includes(name));
    if (!command) { showSystemMessage('Comando desconocido.'); return; }
    if (!availableCommands().includes(command)) { showSystemMessage('No tienes permiso para usar este comando.'); return; }
    const argument = (match[2] ?? '').trim();
    if ((command.argument && !argument) || (!command.argument && argument)) {
      showSystemMessage(`Uso: /${command.name}${command.argument ? ` ${command.argument}` : ''}`);
      return;
    }
    if (command.name === 'comandos') { showCommands(); return; }
    const roomId = state.roomId;
    state.commandBusy = true;
    updateControls();
    void state.client.functions.invoke('room-command', { body: { roomId, command: command.name, argument } })
      .then(({ data, error }) => {
        if (error) throw error;
        if (state.roomId === roomId && !data?.ok) showSystemMessage(typeof data?.error === 'string' ? data.error : 'No se pudo ejecutar el comando.');
      }).catch(error => {
        if (state.roomId === roomId) showSystemMessage(describeError(error));
      }).finally(() => {
        state.commandBusy = false;
        updateControls();
      });
  }

  async function createGuest() {
    const { data, error } = await state.client.auth.signInAnonymously();
    if (error) throw error;
    if (!data.user || !data.session) throw new Error('No se pudo iniciar la sesión de invitado.');
    await state.client.realtime.setAuth(data.session.access_token);
    state.user = data.user;
    state.profile = null;
    state.nickStyle = null;
  }

  async function cleanupGuest() {
    const { error } = await state.client.functions.invoke('cleanup-guest');
    if (error) throw error;
    state.user = null;
  }

  async function loadProfile() {
    const { data, error } = await state.client.rpc('get_my_profile');
    if (error) throw error;
    if (data?.is_banned_global) throw new Error('Tu perfil está bloqueado globalmente.');
    state.profile = data && !data.is_temporary ? data : null;
    if (data) {
      state.nickStyle = data.nick_style_json;
      ui.nick.value = data.nick_display;
    }
  }

  function clearSavedRoom() {
    try { sessionStorage.removeItem(roomStorageKey); }
    catch (error) {
      console.warn('No se pudo borrar la sala guardada.', error);
      notice('No se pudo borrar la sala guardada en este navegador.');
    }
  }

  function saveRoom() {
    try {
      sessionStorage.setItem(roomStorageKey, JSON.stringify({ roomId: state.roomId, userId: state.user.id }));
    } catch (error) {
      console.warn('No se pudo guardar la sala.', error);
      notice('No se pudo guardar la sala para recuperarla al recargar.');
    }
  }

  function deviceId() {
    let id = localStorage.getItem('today-chat-web-device-id');
    if (!id) {
      id = `${Date.now().toString(36)}-${crypto.randomUUID()}`;
      localStorage.setItem('today-chat-web-device-id', id);
    }
    return id;
  }

  function isAdult(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const [year, month, day] = value.split('-').map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return false;
    const today = new Date();
    const cutoffYear = today.getUTCFullYear() - 18;
    const cutoffMonth = today.getUTCMonth();
    const lastDay = new Date(Date.UTC(cutoffYear, cutoffMonth + 1, 0)).getUTCDate();
    return date <= new Date(Date.UTC(cutoffYear, cutoffMonth, Math.min(today.getUTCDate(), lastDay)));
  }

  function openAccount() {
    const anonymous = state.user?.is_anonymous === true;
    ui.registerCredentials.hidden = !anonymous;
    ui.registerEmail.required = anonymous;
    ui.registerPassword.required = anonymous;
    ui.accountError.textContent = '';
    ui.accountDialog.showModal();
  }

  async function login(event) {
    event.preventDefault();
    if (state.busy) return;
    if (state.roomId && !window.confirm('Para iniciar sesión saldrás de la sala actual. ¿Continuar?')) return;
    const temp = window.supabase.createClient(window.TODAY_CHAT_CONFIG.url, window.TODAY_CHAT_CONFIG.anonKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
    state.busy = true;
    ui.accountError.textContent = '';
    updateControls();
    try {
      const { data, error } = await temp.auth.signInWithPassword({
        email: ui.loginEmail.value.trim(), password: ui.loginPassword.value,
      });
      if (error) throw error;
      if (!data.session) throw new Error('No se pudo iniciar sesión.');
      const profileCheck = await temp.rpc('get_my_profile');
      if (profileCheck.error) throw profileCheck.error;
      if (profileCheck.data?.is_banned_global) throw new Error('Tu perfil está bloqueado globalmente.');
      await disconnectChannels();
      if (state.user?.is_anonymous) {
        await cleanupGuest();
      } else if (state.roomId && !state.roomDeleted) {
        const leave = await state.client.rpc('leave_room', { p_room_id: state.roomId });
        if (leave.error) throw leave.error;
      }
      clearSavedRoom();
      state.roomId = null;
      state.roomDeleted = false;
      state.member = null;
      state.connected = false;
      state.pendingPrivate.clear();
      resetPrivateTabs();
      clearMessages();
      const result = await state.client.auth.setSession({
        access_token: data.session.access_token, refresh_token: data.session.refresh_token,
      });
      if (result.error) throw result.error;
      if (!result.data.session || !result.data.user) throw new Error('No se pudo recuperar la sesión.');
      state.user = result.data.user;
      await state.client.realtime.setAuth(result.data.session.access_token);
      await loadProfile();
      connectLobby();
      if (state.profile) connectInbox();
      await loadRooms();
      ui.loginPassword.value = '';
      if (state.profile) {
        ui.accountDialog.close();
        notice('');
      } else {
        ui.registerCredentials.hidden = true;
        ui.registerEmail.required = false;
        ui.registerPassword.required = false;
        ui.registerForm.parentElement.open = true;
        ui.accountError.textContent = 'Completa tu perfil para conservar tu cuenta.';
      }
    } catch (error) {
      ui.accountError.textContent = `No se pudo iniciar sesión: ${describeError(error)}`;
    } finally {
      state.busy = false;
      updateControls();
    }
  }

  async function register(event) {
    event.preventDefault();
    if (state.busy || !state.user) return;
    const nick = ui.nick.value;
    if (!validNick(nick)) { ui.accountError.textContent = 'El nick debe tener entre 2 y 32 caracteres válidos.'; return; }
    if (!isAdult(ui.birthDate.value)) { ui.accountError.textContent = 'Debes ser mayor de 18 años.'; return; }
    state.busy = true;
    ui.accountError.textContent = '';
    updateControls();
    try {
      if (state.user.is_anonymous) {
        const { data, error } = await state.client.auth.updateUser({
          email: ui.registerEmail.value.trim(), password: ui.registerPassword.value,
        });
        if (error) throw error;
        if (!data.user || data.user.is_anonymous) throw new Error('Se requiere desactivar la confirmación de correo en Supabase.');
        state.user = data.user;
      }
      const refreshed = await state.client.auth.refreshSession();
      if (refreshed.error) throw refreshed.error;
      if (!refreshed.data.session || !refreshed.data.user) throw new Error('No se pudo actualizar la sesión.');
      state.user = refreshed.data.user;
      await state.client.realtime.setAuth(refreshed.data.session.access_token);
      const style = state.nickStyle?.segments?.map(item => item.char).join('') === nick
        ? state.nickStyle : nickStyle(nick);
      const { data, error } = await state.client.rpc('register_or_get_profile', {
        p_nick: nick, p_birth_date: ui.birthDate.value, p_device_id: deviceId(), p_style: style,
      });
      if (error) throw error;
      if (!data || data.is_temporary) throw new Error('No se pudo completar el perfil.');
      state.profile = data;
      state.nickStyle = data.nick_style_json;
      ui.nick.value = data.nick_display;
      ui.registerPassword.value = '';
      ui.accountDialog.close();
      trackLobbyPresence();
      connectInbox();
      notice('Cuenta guardada. Tu nick y cargos se conservarán.');
    } catch (error) {
      ui.accountError.textContent = `No se pudo guardar la cuenta: ${describeError(error)}`;
    } finally {
      state.busy = false;
      updateControls();
    }
  }

  async function signOut() {
    if (state.busy || !state.user || state.user.is_anonymous) return;
    if (state.roomId && !window.confirm('Para cerrar sesión saldrás de la sala actual. ¿Continuar?')) return;
    state.busy = true;
    updateControls();
    try {
      await disconnectChannels();
      if (state.roomId && !state.roomDeleted) {
        const { error } = await state.client.rpc('leave_room', { p_room_id: state.roomId });
        if (error) throw error;
      }
      const { error } = await state.client.auth.signOut();
      if (error) throw error;
      clearSavedRoom();
      state.roomId = null;
      state.roomDeleted = false;
      state.member = null;
      state.connected = false;
      state.pendingPrivate.clear();
      resetPrivateTabs();
      clearMessages();
      await createGuest();
      ui.nick.value = `Anon${Math.floor(10000 + Math.random() * 90000)}`;
      connectLobby();
      await loadRooms();
      notice('');
    } catch (error) {
      notice(`No se pudo cerrar sesión: ${describeError(error)}`);
    } finally {
      state.busy = false;
      updateControls();
    }
  }

  async function loadRooms() {
    const { data, error } = await state.client.from('rooms')
      .select('id,name,status,welcome_message,rules_text,facade_text,facade_style_json')
      .eq('status', 'approved').order('created_at', { ascending: false });
    if (error) throw error;
    if (state.profile) {
      const pins = await state.client.from('profile_pinned_rooms').select('room_id');
      if (pins.error) throw pins.error;
      state.pinnedRooms = new Set(pins.data.map(item => item.room_id));
    } else state.pinnedRooms = new Set();
    state.rooms = data;
    if (state.selectedRoom) state.selectedRoom = data.find(room => room.id === state.selectedRoom.id) || null;
    renderRooms();
  }

  function renderRooms() {
    const normalize = value => value.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const query = normalize(ui.roomSearch.value.trim());
    const data = state.rooms.filter(room => normalize(room.name).includes(query)
      || (room.facade_text && normalize(room.facade_text).includes(query)))
      .sort((a, b) => Number(state.pinnedRooms.has(b.id)) - Number(state.pinnedRooms.has(a.id)));
    ui.roomList.replaceChildren();
    if (!data.length) {
      const empty = document.createElement('p');
      empty.className = 'room-list-status';
      empty.textContent = query ? 'No se encontraron salas.' : 'No hay salas disponibles en este momento.';
      ui.roomList.append(empty);
    }

    for (const room of data) {
      const wrapper = document.createElement('div');
      wrapper.className = 'room-card-wrap';
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'room-card';
      button.dataset.roomId = room.id;
      const heading = document.createElement('span');
      heading.className = 'room-card-heading';
      const name = document.createElement('span');
      name.className = 'room-card-name';
      renderNick(name, room.facade_text || room.name, room.facade_text ? room.facade_style_json : null);
      const count = document.createElement('span');
      count.className = 'room-card-count';
      heading.append(name, count);
      const welcome = room.welcome_message || 'Selecciona esta sala para conversar.';
      const viewport = document.createElement('span');
      viewport.className = 'room-card-marquee';
      viewport.setAttribute('aria-label', welcome);
      const track = document.createElement('span');
      track.className = 'room-card-track';
      track.setAttribute('aria-hidden', 'true');
      for (let i = 0; i < 2; i++) {
        const text = document.createElement('span');
        text.className = 'room-card-description';
        text.textContent = welcome;
        track.append(text);
      }
      viewport.append(track);
      button.append(heading, viewport);
      button.addEventListener('click', () => {
        if (state.busy || state.roomId || !state.user) return;
        state.selectedRoom = room;
        void enterRoom();
      });
      const pin = document.createElement('button');
      pin.type = 'button';
      pin.className = 'room-pin';
      pin.textContent = state.pinnedRooms.has(room.id) ? '★' : '☆';
      pin.setAttribute('aria-label', `${state.pinnedRooms.has(room.id) ? 'Desanclar' : 'Anclar'} ${room.name}`);
      pin.title = state.profile ? pin.getAttribute('aria-label') : 'Inicia sesión para anclar salas.';
      pin.addEventListener('click', () => { void togglePin(room); });
      wrapper.append(button, pin);
      ui.roomList.append(wrapper);
      requestAnimationFrame(() => {
        if (!button.isConnected) return;
        const textWidth = track.firstElementChild.getBoundingClientRect().width;
        track.style.animationDuration = `${Math.max(3000, textWidth * 35)}ms`;
      });
    }
    updateRoomCounts();
    updateControls();
  }

  async function togglePin(room) {
    if (!state.profile || state.pinBusy) return;
    const profileId = state.profile.id;
    const pinned = state.pinnedRooms.has(room.id);
    state.pinBusy = true;
    updateControls();
    try {
      const query = state.client.from('profile_pinned_rooms');
      const result = pinned
        ? await query.delete().eq('profile_id', profileId).eq('room_id', room.id)
        : await query.insert({ profile_id: profileId, room_id: room.id });
      if (result.error) throw result.error;
      if (state.profile?.id !== profileId) return;
      if (pinned) state.pinnedRooms.delete(room.id);
      else state.pinnedRooms.add(room.id);
      renderRooms();
    } catch (error) { notice(`No se pudo actualizar la sala anclada: ${describeError(error)}`); }
    finally { state.pinBusy = false; updateControls(); }
  }

  async function requestRoom() {
    if (!state.profile || state.busy) return;
    const name = window.prompt('Nombre de la sala que deseas solicitar:');
    if (name === null) return;
    if (!name.trim()) { notice('Escribe un nombre para la sala.'); return; }
    state.busy = true;
    updateControls();
    try {
      const { error } = await state.client.rpc('request_room', { p_name: name.trim() });
      if (error) throw error;
      notice('Solicitud enviada. La sala aparecerá cuando sea aprobada.');
    } catch (error) { notice(`No se pudo solicitar la sala: ${describeError(error)}`); }
    finally { state.busy = false; updateControls(); }
  }

  function showRoomLoadError() {
    ui.roomList.replaceChildren();
    const message = document.createElement('p');
    message.className = 'room-list-status';
    message.textContent = 'No se pudieron cargar las salas.';
    ui.roomList.append(message);
  }

  function updateRoomCounts() {
    ui.roomList.querySelectorAll('.room-card').forEach(button => {
      const count = state.roomCounts === null ? '—' : state.roomCounts.get(button.dataset.roomId) ?? 0;
      button.querySelector('.room-card-count').textContent = `${count} en línea`;
    });
  }

  function syncLobbyCounts(channel) {
    const users = new Map();
    for (const presence of Object.values(channel.presenceState()).flat()) {
      if (typeof presence.id === 'string') {
        users.set(presence.id, typeof presence.roomId === 'string' ? presence.roomId : null);
      }
    }
    state.roomCounts = new Map();
    for (const roomId of users.values()) {
      if (roomId) state.roomCounts.set(roomId, (state.roomCounts.get(roomId) ?? 0) + 1);
    }
    updateRoomCounts();
  }

  function privateTopic(first, second) {
    return `dm:${[first, second].sort().join(':')}`;
  }

  function updatePrivateStatus() {
    if (!state.privateTarget) return;
    const online = state.onlineUsers?.has(state.privateTarget.id) === true;
    ui.privateStatus.textContent = online ? 'Conectado' : 'Desconectado: los mensajes no se guardan en el servidor.';
    ui.privateMessage.disabled = !online || state.inbox?.state !== 'joined';
    ui.privateForm.querySelector('button').disabled = ui.privateMessage.disabled;
  }

  function showPrivateMessage(tab, message, confirmed) {
    if (!validMessage(message)) return;
    const key = messageKey(message);
    let entry = tab.rows.get(key);
    if (!entry) {
      entry = { row: document.createElement('div'), confirmed: false };
      entry.row.className = 'message-row';
      tab.rows.set(key, entry);
      tab.log.append(entry.row);
    }
    entry.confirmed ||= confirmed;
    const nick = document.createElement('span');
    nick.className = 'message-nick';
    renderNick(nick, message.nick, message.style);
    entry.row.replaceChildren(nick, document.createTextNode(`: ${message.text}`));
    if (message.status === 'error') {
      const error = document.createElement('span');
      error.className = 'message-error';
      error.textContent = 'No enviado';
      entry.row.append(error);
    }
    while (tab.rows.size > 50) {
      const oldest = tab.rows.keys().next().value;
      tab.rows.get(oldest).row.remove();
      tab.rows.delete(oldest);
    }
    tab.log.scrollTop = tab.log.scrollHeight;
  }

  function ensurePrivateTab(member) {
    let tab = state.privateTabs.get(member.id);
    if (tab) {
      tab.member = { ...tab.member, ...member };
      if (state.privateTarget?.id === member.id) state.privateTarget = tab.member;
      return tab;
    }
    const log = document.createElement('div');
    log.className = 'private-messages';
    log.setAttribute('role', 'log');
    log.setAttribute('aria-live', 'polite');
    log.hidden = true;
    tab = { member, rows: new Map(), log, draft: '' };
    state.privateTabs.set(member.id, tab);
    ui.privateLogs.append(log);
    try {
      for (const message of readHistory(privateTopic(state.user.id, member.id))) showPrivateMessage(tab, message, true);
    } catch (error) { notice(`No se pudo leer el historial privado: ${describeError(error)}`); }
    return tab;
  }

  function renderPrivateTabs() {
    ui.roomTab.setAttribute('aria-pressed', String(!state.privateTarget));
    ui.privateTabs.replaceChildren();
    for (const [id, tab] of state.privateTabs) {
      const wrapper = document.createElement('div');
      wrapper.className = 'private-tab';
      const select = document.createElement('button');
      select.type = 'button';
      const unread = state.pendingPrivate.get(id)?.unread || 0;
      select.textContent = `${tab.member.nick}${unread ? ` (${unread})` : ''}`;
      select.setAttribute('aria-pressed', String(state.privateTarget?.id === id));
      select.addEventListener('click', () => selectConversation(id));
      const close = document.createElement('button');
      close.type = 'button';
      close.className = 'private-tab-close';
      close.setAttribute('aria-label', `Cerrar conversación con ${tab.member.nick}`);
      close.textContent = '×';
      close.addEventListener('click', () => {
        const wasActive = state.privateTarget?.id === id;
        tab.log.remove();
        state.privateTabs.delete(id);
        if (wasActive) {
          selectConversation(null);
        } else {
          renderPrivateTabs();
          updateControls();
        }
      });
      wrapper.append(select, close);
      ui.privateTabs.append(wrapper);
    }
  }

  function selectConversation(id) {
    if (state.privateTarget) {
      const previous = state.privateTabs.get(state.privateTarget.id);
      if (previous) previous.draft = ui.privateMessage.value;
    }
    const tab = id ? state.privateTabs.get(id) : null;
    state.privateTarget = tab?.member ?? null;
    for (const item of state.privateTabs.values()) item.log.hidden = item !== tab;
    ui.privateMessage.value = tab?.draft ?? '';
    const pending = id && state.pendingPrivate.get(id);
    if (pending) pending.unread = 0;
    if (pending && ![...state.pendingPrivate.values()].some(item => item.unread)
      && ui.notice.textContent.startsWith('Nuevo mensaje privado de ')) notice('');
    renderPrivateTabs();
    updateControls();
    updatePrivateStatus();
    if (tab) {
      tab.log.scrollTop = tab.log.scrollHeight;
      if (!ui.privateMessage.disabled) ui.privateMessage.focus();
    } else {
      ui.messages.scrollTop = ui.messages.scrollHeight;
    }
  }

  function openPrivate(member) {
    if (!state.roomId) {
      const message = 'Entra en una sala para abrir la conversación privada.';
      if (ui.inboxDialog.open) ui.inboxError.textContent = message;
      else notice(message);
      return;
    }
    ensurePrivateTab(member);
    if (ui.usersDialog.open) ui.usersDialog.close();
    if (ui.inboxDialog.open) ui.inboxDialog.close();
    selectConversation(member.id);
  }

  function openInbox() {
    ui.inboxError.textContent = '';
    ui.inboxList.replaceChildren();
    if (!state.pendingPrivate.size) ui.inboxList.textContent = 'Todavía no hay mensajes privados recibidos.';
    for (const [id, item] of state.pendingPrivate) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'room-setting';
      button.textContent = `${item.nick}${item.unread ? ` · ${item.unread} sin leer` : ''}`;
      button.addEventListener('click', () => openPrivate({ id, nick: item.nick }));
      ui.inboxList.append(button);
    }
    ui.inboxDialog.showModal();
  }

  function resetPrivateTabs() {
    state.privateTarget = null;
    state.privateTabs.clear();
    ui.privateLogs.replaceChildren();
    ui.privateMessage.value = '';
    renderPrivateTabs();
  }

  function sendPrivate(event) {
    event.preventDefault();
    const target = state.privateTarget;
    const value = ui.privateMessage.value.trim();
    if (!target || !value || !state.onlineUsers?.has(target.id) || state.inbox?.state !== 'joined') return;
    const inbox = state.inbox;
    const topic = privateTopic(state.user.id, target.id);
    const clientId = `${clientSession}-${++state.sequence}`;
    const optimistic = {
      id: `local-${clientId}`, clientId, senderId: state.user.id, recipientId: target.id,
      nick: state.profile?.nick_display ?? ui.nick.value,
      style: state.profile?.nick_style_json ?? state.nickStyle,
      text: value, createdAt: new Date().toISOString(), status: 'sent',
    };
    const tab = state.privateTabs.get(target.id);
    if (!tab) return;
    showPrivateMessage(tab, optimistic, false);
    ui.privateMessage.value = '';
    tab.draft = '';
    void state.client.functions.invoke('realtime-send', { body: { topic, text: value, clientId } })
      .then(({ data, error }) => {
        if (error) throw error;
        if (!validMessage(data)) throw new Error('El servidor devolvió un mensaje inválido.');
        if (state.inbox !== inbox) return;
        const confirmed = { ...data, clientId: data.clientId || clientId, status: 'sent' };
        storeHistory(topic, confirmed);
        const current = state.privateTabs.get(target.id);
        if (current) showPrivateMessage(current, confirmed, true);
      }).catch(error => {
        if (state.inbox !== inbox) return;
        const current = state.privateTabs.get(target.id);
        const entry = current?.rows.get(messageKey(optimistic));
        if (entry && !entry.confirmed) {
          showPrivateMessage(current, { ...optimistic, status: 'error' }, false);
        }
        notice(`No se pudo enviar el privado a ${target.nick}: ${describeError(error)}`);
      });
  }

  function connectInbox() {
    if (state.inbox) return;
    const userId = state.user.id;
    const channel = state.client.channel(`inbox:${userId}`, {
      config: { private: true, presence: { key: userId, enabled: true }, broadcast: { self: false, ack: false } },
    });
    state.inbox = channel;
    channel.on('broadcast', { event: 'message' }, ({ payload }) => {
      if (state.inbox !== channel || !validMessage(payload) || payload.recipientId !== userId) return;
      const message = { ...payload, status: 'sent' };
      storeHistory(privateTopic(userId, message.senderId), message);
      if (state.roomId && state.privateTarget?.id === message.senderId) {
        const tab = ensurePrivateTab({ id: message.senderId, nick: message.nick });
        showPrivateMessage(tab, message, true);
      } else {
        const previous = state.pendingPrivate.get(message.senderId);
        state.pendingPrivate.set(message.senderId, { nick: message.nick, unread: (previous?.unread || 0) + 1 });
        if (state.roomId) {
          const tab = ensurePrivateTab({ id: message.senderId, nick: message.nick });
          showPrivateMessage(tab, message, true);
          renderPrivateTabs();
        }
        notice(`Nuevo mensaje privado de ${message.nick}.`);
        updateControls();
      }
    });
    channel.subscribe(status => {
      if (state.inbox !== channel) return;
      if (status === 'SUBSCRIBED') {
        void channel.track({ id: userId }).then(result => {
          if (state.inbox === channel && result !== 'ok') notice('No se pudo actualizar el buzón privado.');
          updatePrivateStatus();
        }).catch(error => {
          if (state.inbox === channel) notice(`No se pudo conectar el buzón privado: ${describeError(error)}`);
        });
      } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
        notice('Se perdió la conexión con el buzón privado.');
        updatePrivateStatus();
      }
    });
  }

  function roomUserActions(member) {
    if (member.id === state.user.id) return [];
    const actions = ['private', 'report'];
    const ownRank = ranks[state.member?.role] ?? 0;
    if ((ranks[member.role] ?? 0) >= ownRank) return actions;
    if (ownRank >= 1) actions.push('kick', member.is_muted ? 'unmute' : 'mute');
    if (ownRank >= 2) actions.push('ban', 'nick');
    if (ownRank >= 3) actions.push('role');
    return actions;
  }

  async function moderateUser(member, action) {
    const labels = { kick: 'Expulsar de la sala', mute: 'Silenciar', unmute: 'Quitar silencio', ban: 'Bloquear', nick: 'Cambiar nick visible', role: 'Cambiar cargo' };
    let value = null;
    if (action === 'nick' || action === 'role') {
      value = window.prompt(action === 'nick' ? 'Nuevo nick visible:' : state.member?.role === 'host' ? 'Nuevo cargo: host2, admin, mod o member' : 'Nuevo cargo: admin, mod o member');
      if (value === null) return;
      value = value.trim();
      if (!value) { ui.userActionsError.textContent = 'Indica un valor.'; return; }
      if (!window.confirm(`${labels[action]} de ${member.nick} a «${value}»?`)) return;
    } else if (!window.confirm(`${labels[action]} a ${member.nick}?`)) return;
    ui.userActionsError.textContent = '';
    try {
      const { error } = await state.client.rpc('moderate_room', {
        p_room_id: state.roomId, p_target: member.id, p_action: action, p_value: value, p_style: null,
      });
      if (error) throw error;
      try {
        const dispatch = await state.client.functions.invoke('moderation-dispatch', {
          body: { roomId: state.roomId, targetId: member.id, action },
        });
        if (dispatch.error) throw dispatch.error;
      } catch {
        ui.userActionsError.textContent = 'La acción se guardó, pero no se pudo notificar a la sala.';
      }
      try { await refreshMember(state.channel); }
      catch { ui.userActionsError.textContent = 'La acción se guardó, pero no se pudo actualizar la lista de usuarios.'; }
    } catch (error) { ui.userActionsError.textContent = `No se pudo realizar la acción: ${describeError(error)}`; }
  }

  async function moderateRoom(action) {
    const labels = { name: 'Cambiar nombre', welcome: 'Editar bienvenida', rules: 'Editar reglas', delete_room: 'Eliminar sala' };
    let value = null;
    if (action === 'delete_room') {
      if (window.prompt('Escribe ELIMINAR para borrar permanentemente la sala:') !== 'ELIMINAR') return;
    } else {
      const current = action === 'name' ? state.selectedRoom.name
        : action === 'welcome' ? state.selectedRoom.welcome_message : state.selectedRoom.rules_text;
      value = window.prompt(`${labels[action]}:`, current || '');
      if (value === null) return;
    }
    ui.roomSettingsError.textContent = '';
    try {
      const roomId = state.roomId;
      const { error } = await state.client.rpc('moderate_room', {
        p_room_id: roomId, p_target: state.user.id, p_action: action, p_value: value, p_style: null,
      });
      if (error) throw error;
      try {
        const result = await state.client.functions.invoke('moderation-dispatch', {
          body: { roomId, targetId: state.user.id, action },
        });
        if (result.error) throw result.error;
      } catch { ui.roomSettingsError.textContent = 'La acción se guardó, pero no se pudo notificar a la sala.'; }
      if (action === 'delete_room') {
        ui.roomSettingsDialog.close();
        state.roomDeleted = true;
        await leaveRoom();
        return;
      }
      const updated = await state.client.from('rooms')
        .select('id,name,status,welcome_message,rules_text,facade_text,facade_style_json')
        .eq('id', roomId).single();
      if (updated.error) {
        ui.roomSettingsError.textContent = 'La acción se guardó, pero no se pudo actualizar la sala.';
        return;
      }
      state.selectedRoom = updated.data;
      ui.roomName.textContent = updated.data.name;
      ui.roomInfo.textContent = updated.data.welcome_message || 'Bienvenido a la sala.';
      updateRoomRules();
    } catch (error) { ui.roomSettingsError.textContent = `No se pudo realizar la acción: ${describeError(error)}`; }
  }

  function openRoomSettings() {
    ui.roomSettingsList.replaceChildren();
    ui.roomSettingsError.textContent = '';
    for (const [label, open] of [
      ['Usuarios conectados', () => { ui.usersError.textContent = ''; renderUsers(); ui.usersDialog.showModal(); }],
      ['Comandos', showCommands],
    ]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'room-setting';
      button.textContent = label;
      button.addEventListener('click', () => { ui.roomSettingsDialog.close(); open(); });
      ui.roomSettingsList.append(button);
    }
    const role = state.member?.role;
    const options = role === 'host' ? ['name', 'facade', 'welcome', 'rules', 'delete_room']
      : role === 'host2' ? ['welcome'] : [];
    const labels = { name: 'Cambiar nombre', facade: 'Pintar fachada', welcome: 'Editar bienvenida', rules: 'Editar reglas', delete_room: 'Eliminar sala permanentemente' };
    for (const action of options) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'room-setting';
      button.textContent = labels[action];
      button.addEventListener('click', () => {
        if (action === 'facade') {
          ui.roomSettingsDialog.close();
          openNickEditor('facade');
        } else void moderateRoom(action);
      });
      ui.roomSettingsList.append(button);
    }
    ui.roomSettingsDialog.showModal();
  }

  async function reportUser(member) {
    const reason = window.prompt(`Motivo para reportar a ${member.nick}:`);
    if (reason === null || !reason.trim()) return;
    try {
      const evidence = [...state.messages.values()].map(entry => entry.message).filter(validMessage).slice(-10);
      const { error } = await state.client.rpc('submit_report', {
        p_target: member.id, p_room_id: state.roomId, p_reason: reason.trim(), p_evidence: evidence,
      });
      if (error) throw error;
      ui.userActionsError.textContent = 'Reporte enviado.';
    } catch (error) { ui.userActionsError.textContent = `No se pudo enviar el reporte: ${describeError(error)}`; }
  }

  function openUserActions(member) {
    ui.userActionsTitle.textContent = member.nick;
    ui.userActionsError.textContent = '';
    ui.userActionsList.replaceChildren();
    const labels = { leave: 'Salir de la sala', private: 'Privado', report: 'Reportar', kick: 'Expulsar', mute: 'Silenciar', unmute: 'Quitar silencio', ban: 'Bloquear', nick: 'Cambiar nick', role: 'Cambiar cargo' };
    const actions = member.id === state.user.id ? ['leave'] : roomUserActions(member);
    for (const action of actions) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'room-setting';
      button.textContent = labels[action];
      button.addEventListener('click', () => {
        if (action === 'leave') {
          ui.userActionsDialog.close();
          if (ui.usersDialog.open) ui.usersDialog.close();
          void leaveRoom();
        } else if (action === 'private') {
          ui.userActionsDialog.close();
          openPrivate(member);
        } else if (action === 'report') void reportUser(member);
        else void moderateUser(member, action);
      });
      ui.userActionsList.append(button);
    }
    ui.userActionsDialog.showModal();
  }

  function renderUsers() {
    const users = state.members.filter(member => state.onlineUsers?.has(member.id));
    ui.roomUserCount.textContent = String(users.length);
    for (const list of [ui.userList, ui.roomUserList]) {
      list.replaceChildren();
      if (!users.length) {
        list.textContent = state.onlineUsers ? 'No hay usuarios conectados disponibles.' : 'Esperando usuarios conectados.';
        continue;
      }
      for (const member of users) {
        const row = document.createElement('div');
        row.className = 'user-row';
        const name = document.createElement('button');
        name.type = 'button';
        name.className = 'user-select';
        const nick = document.createElement('span');
        nick.className = 'message-nick';
        renderNick(nick, member.nick, member.style);
        name.append(nick, document.createTextNode(` · ${member.role}${member.is_muted ? ' · silenciado' : ''}`));
        name.addEventListener('click', () => openUserActions(member));
        row.append(name);
        list.append(row);
      }
    }
  }

  function syncRoomPresence(channel) {
    const next = new Map();
    for (const member of Object.values(channel.presenceState()).flat()) {
      if (typeof member.id === 'string' && typeof member.nick === 'string') next.set(member.id, member.nick);
    }
    if (state.onlineUsers) {
      for (const [id, nick] of next) {
        if (id !== state.user.id && !state.onlineUsers.has(id)) showSystemMessage(`${nick} Entró a la sala...`);
      }
      for (const [id, nick] of state.onlineUsers) {
        if (id !== state.user.id && !next.has(id)) showSystemMessage(`${nick} ha salido de la sala...`);
      }
    }
    state.onlineUsers = next;
    renderUsers();
    updatePrivateStatus();
    void refreshMember(channel).catch(error => notice(`No se pudieron actualizar los usuarios: ${describeError(error)}`));
  }

  async function refreshMember(channel) {
    const { data, error } = await state.client.rpc('get_room_members', { p_room_id: state.roomId });
    if (error) throw error;
    if (state.channel !== channel) return;
    state.members = data;
    const member = data.find(item => item.id === state.user.id);
    if (!member) throw new Error('Ya no perteneces a esta sala.');
    state.member = member;
    renderUsers();
    updateControls();
  }

  function handleModeration(channel, event) {
    if (state.channel !== channel || !event) return;
    const target = event.target_profile_id ?? event.target_id;
    const actor = typeof event.actor_nick === 'string' ? event.actor_nick : null;
    const targetNick = state.members.find(member => member.id === target)?.nick ?? 'un usuario';
    const descriptions = {
      welcome: 'Cambió el mensaje de bienvenida de la sala.',
      topic: 'Cambió el mensaje de bienvenida de la sala.',
      name: 'Cambió el nombre de la sala.',
      rules: 'Cambió las reglas de la sala.',
      facade: 'Cambió la fachada de la sala.',
      kick: `Expulsó a ${targetNick}.`,
      mute: `Silenció a ${targetNick}.`,
      unmute: `Quitó el silencio a ${targetNick}.`,
      ban: `Bloqueó a ${targetNick}.`,
      unban: `Desbloqueó a ${targetNick}.`,
      nick: `Cambió el nick de ${targetNick}.`,
      role: `Cambió el cargo de ${targetNick}.`,
      clear: 'Limpió los mensajes de la sala.',
    };
    if (event.action === 'clear') {
      try { localStorage.removeItem(historyKey(`room:${state.roomId}`)); }
      catch (error) { notice(`No se pudo limpiar el historial local: ${describeError(error)}`); }
      clearMessages();
      updateRoomRules();
      if (actor) showSystemMessage(`<${actor}> ${descriptions.clear}`);
      return;
    }
    if (actor && descriptions[event.action]) showSystemMessage(`<${actor}> ${descriptions[event.action]}`);
    if (event.action === 'delete_room' || (target === state.user.id && ['kick', 'ban', 'global_ban'].includes(event.action))) {
      if (event.action === 'delete_room') state.roomDeleted = true;
      clearSavedRoom();
      state.connected = false;
      notice('Ya no puedes permanecer en esta sala. Pulsa «Salir de la sala».');
      updateControls();
      return;
    }
    if (target === state.user.id && (event.action === 'mute' || event.action === 'unmute')) {
      state.member.is_muted = event.action === 'mute';
      notice(state.member.is_muted ? 'Estás silenciado en esta sala.' : 'Ya puedes escribir en esta sala.');
      updateControls();
    }
    if (event.action === 'notice' && typeof event.value === 'string') {
      showSystemMessage(`Aviso${typeof event.actor_nick === 'string' ? ` de ${event.actor_nick}` : ''}: ${event.value}`);
    }
    if (['topic', 'welcome', 'rules', 'name'].includes(event.action) && typeof event.value === 'string') {
      if (event.action === 'name') {
        state.selectedRoom.name = event.value;
        ui.roomName.textContent = event.value;
      } else {
        const key = event.action === 'rules' ? 'rules_text' : 'welcome_message';
        state.selectedRoom[key] = event.value;
        ui.roomInfo.textContent = state.selectedRoom.welcome_message || 'Bienvenido a la sala.';
        if (event.action === 'rules') updateRoomRules();
      }
    }
    void refreshMember(channel).catch(error => notice(`No se pudo actualizar tu perfil: ${describeError(error)}`));
  }

  function trackLobbyPresence() {
    const channel = state.lobby;
    const member = state.member || (state.profile && {
      id: state.profile.id, nick: state.profile.nick_display,
      role: 'member', style: state.profile.nick_style_json,
    });
    if (!channel || channel.state !== 'joined' || !member) return;
    void channel.track({ id: member.id, nick: member.nick, role: member.role, style: member.style, roomId: state.roomId })
      .then(result => {
        if (state.lobby === channel && result !== 'ok') notice('No se pudo actualizar tu presencia en el lobby.');
      }).catch(error => {
        if (state.lobby === channel) notice(`No se pudo actualizar tu presencia: ${describeError(error)}`);
      });
  }

  function connectLobby() {
    const channel = state.client.channel('lobby-presence', {
      config: { private: true, presence: { key: state.user.id, enabled: true } },
    });
    state.lobby = channel;
    channel.on('presence', { event: 'sync' }, () => {
      if (state.lobby === channel) syncLobbyCounts(channel);
    });
    channel.on('broadcast', { event: 'room_facade' }, () => {
      if (state.lobby === channel) void loadRooms().catch(error => notice(`No se pudieron actualizar las salas: ${describeError(error)}`));
    });
    channel.subscribe(status => {
      if (state.lobby !== channel) return;
      if (status === 'SUBSCRIBED') {
        trackLobbyPresence();
      } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
        state.roomCounts = null;
        updateRoomCounts();
        notice('No se pudo conectar la presencia del lobby.');
      }
    });
  }

  function connectRoom(member, roomId) {
    const channel = state.client.channel(`room:${roomId}`, {
      config: { private: true, presence: { key: state.user.id, enabled: true }, broadcast: { self: false, ack: false } },
    });
    state.channel = channel;
    channel.on('broadcast', { event: 'message' }, ({ payload }) => {
      if (state.channel === channel && validMessage(payload)) {
        const message = { ...payload, status: 'sent' };
        showMessage(message, true);
        storeHistory(`room:${roomId}`, message);
      }
    });
    channel.on('presence', { event: 'sync' }, () => {
      if (state.channel === channel) syncRoomPresence(channel);
    });
    for (const event of ['moderation', 'mod_action']) {
      channel.on('broadcast', { event }, ({ payload }) => handleModeration(channel, payload));
    }
    channel.subscribe(status => {
      if (state.channel !== channel) return;
      if (status === 'SUBSCRIBED') {
        void channel.track({ id: member.id, nick: member.nick, role: member.role, style: member.style })
          .then(result => {
            if (state.channel !== channel) return;
            if (result !== 'ok') throw new Error('No se pudo actualizar tu presencia.');
            state.connected = true;
            notice(state.member.is_muted ? 'Estás silenciado en esta sala.' : '');
            updateControls();
            if (!state.member.is_muted) ui.message.focus();
          }).catch(error => {
            if (state.channel !== channel) return;
            state.connected = false;
            notice(`No se pudo conectar: ${describeError(error)}`);
            updateControls();
          });
      } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
        state.connected = false;
        state.onlineUsers = null;
        renderUsers();
        notice('Se perdió la conexión con la sala.');
        updateControls();
      }
    });
  }

  function openRoom(room, members) {
    const member = members.find(item => item.id === state.user.id);
    if (!member) throw new Error('No se encontró tu perfil en la sala.');
    state.roomId = room.id;
    state.roomDeleted = false;
    state.selectedRoom = { ...state.selectedRoom, ...room };
    state.members = members;
    state.member = member;
    ui.roomName.textContent = room.name;
    ui.roomInfo.textContent = room.welcome_message || 'Bienvenido a la sala.';
    clearMessages();
    loadRoomHistory(`room:${room.id}`);
    updateRoomRules();
    connectRoom(member, room.id);
    connectInbox();
    trackLobbyPresence();
    saveRoom();
  }

  async function restoreRoom() {
    let saved;
    try {
      const value = sessionStorage.getItem(roomStorageKey);
      if (!value) return;
      saved = JSON.parse(value);
    } catch (error) {
      console.warn('No se pudo leer la sala guardada.', error);
      notice('No se pudo recuperar la sala guardada.');
      return;
    }
    if (!saved || typeof saved.roomId !== 'string' || saved.userId !== state.user.id) {
      clearSavedRoom();
      notice('La sesión anterior terminó. Selecciona una sala para entrar.');
      return;
    }
    const room = state.rooms.find(item => item.id === saved.roomId);
    if (!room) {
      clearSavedRoom();
      notice('La sala anterior ya no está disponible.');
      return;
    }
    try {
      const roster = await state.client.rpc('get_room_members', { p_room_id: room.id });
      if (roster.error) throw roster.error;
      openRoom(room, roster.data);
      ui.messages.scrollTop = ui.messages.scrollHeight;
    } catch (error) {
      notice(`No se pudo recuperar la sala: ${describeError(error)} Selecciona una sala para intentarlo de nuevo.`);
    }
  }

  async function enterRoom() {
    if (state.busy || state.roomId || !state.user) return;
    const nick = ui.nick.value;
    if (!validNick(nick)) {
      notice('El nick debe tener entre 2 y 32 caracteres, sin espacios en los extremos ni caracteres de control.');
      return;
    }
    const roomId = state.selectedRoom?.id;
    if (!roomId) return;
    state.busy = true;
    updateControls();
    notice('');
    try {
      const session = await state.client.auth.getSession();
      if (session.error) throw session.error;
      if (!session.data.session) {
        if (!state.user.is_anonymous || state.profile) {
          throw new Error('Tu sesión terminó. Recarga la página e inicia sesión de nuevo.');
        }
        await disconnectChannels();
        try {
          await createGuest();
        } catch (error) {
          state.user = null;
          throw new Error(`No se pudo recuperar la sesión de invitado. Recarga la página. ${describeError(error)}`);
        }
        state.pendingPrivate.clear();
        resetPrivateTabs();
        connectLobby();
      } else if (session.data.session.user.id !== state.user.id) {
        throw new Error('La sesión cambió en otra pestaña. Recarga la página antes de entrar.');
      }
      const { data: room, error } = await state.client.rpc('join_room', {
        p_room_id: roomId, p_guest_nick: state.profile ? null : nick,
      });
      if (error) throw error;
      state.roomId = roomId;
      state.roomDeleted = false;
      const savedNick = room.guest_nick || nick;
      if (!state.profile) {
        const style = state.nickStyle?.segments?.map(item => item.char).join('') === savedNick
          ? state.nickStyle : nickStyle(savedNick);
        const saved = await state.client.rpc('save_my_nick', { p_nick: savedNick, p_style: style });
        if (saved.error) throw saved.error;
        state.nickStyle = style;
      }
      const roster = await state.client.rpc('get_room_members', { p_room_id: roomId });
      if (roster.error) throw roster.error;
      ui.nick.value = savedNick;
      openRoom(room, roster.data);
    } catch (error) {
      notice(`No se pudo entrar: ${describeError(error)}${state.roomId ? ' Pulsa «Salir de la sala» para limpiar la sesión.' : ''}`);
    } finally {
      state.busy = false;
      updateControls();
      if (state.roomId) ui.messages.scrollTop = ui.messages.scrollHeight;
    }
  }

  async function disconnectChannels() {
    for (const key of ['channel', 'lobby', 'inbox']) {
      if (state[key]) {
        const channel = state[key];
        state[key] = null;
        if (key === 'channel') state.connected = false;
        if (key === 'lobby') {
          state.roomCounts = null;
          updateRoomCounts();
        }
        const result = await state.client.removeChannel(channel);
        if (result !== 'ok') throw new Error('No se pudo desconectar el canal.');
      }
    }
  }

  async function leaveRoom() {
    if (state.busy || !state.roomId) return;
    state.busy = true;
    state.connected = false;
    updateControls();
    notice('');
    try {
      await disconnectChannels();
      if (state.user.is_anonymous) {
        await cleanupGuest();
        state.pendingPrivate.clear();
      } else if (!state.roomDeleted) {
        const { error } = await state.client.rpc('leave_room', { p_room_id: state.roomId });
        if (error) throw error;
      }
      clearSavedRoom();
      state.roomId = null;
      state.roomDeleted = false;
      state.member = null;
      state.members = [];
      state.onlineUsers = null;
      renderUsers();
      resetPrivateTabs();
      if (ui.usersDialog.open) ui.usersDialog.close();
      if (ui.userActionsDialog.open) ui.userActionsDialog.close();
      if (ui.roomSettingsDialog.open) ui.roomSettingsDialog.close();
      if (ui.inboxDialog.open) ui.inboxDialog.close();
      clearMessages();
      ui.roomName.textContent = 'Elige una sala';
      ui.roomInfo.textContent = 'Entra con un nick para comenzar a conversar.';
      ui.message.value = '';
      if (!state.user) await createGuest();
      connectLobby();
      if (state.profile) connectInbox();
      await loadRooms();
    } catch (error) {
      if (!state.roomId) showRoomLoadError();
      notice(`No se pudo salir o iniciar una nueva sesión: ${describeError(error)}`);
    } finally {
      state.busy = false;
      updateControls();
    }
  }

  function sendMessage(event) {
    event.preventDefault();
    const text = ui.message.value.trim();
    if (!text || !state.connected || !state.channel || (state.member?.is_muted && !/^\/reglas$/i.test(text))) return;
    if (text.startsWith('/')) {
      ui.message.value = '';
      updateSuggestions();
      runCommand(text);
      return;
    }
    const channel = state.channel;
    const topic = `room:${state.roomId}`;
    const clientId = `${clientSession}-${++state.sequence}`;
    const optimistic = {
      id: `local-${clientId}`, clientId, senderId: state.user.id, nick: state.member.nick,
      style: state.member.style, text, textColor: state.textColor, createdAt: new Date().toISOString(), status: 'sent',
    };
    showMessage(optimistic, false);
    ui.message.value = '';
    updateSuggestions();
    notice('');
    void state.client.functions.invoke('realtime-send', { body: { topic, text, clientId, textColor: state.textColor } })
      .then(({ data, error }) => {
        if (error) throw error;
        if (!validMessage(data)) throw new Error('El servidor devolvió un mensaje inválido.');
        if (state.channel !== channel) return;
        showMessage({ ...data, clientId: data.clientId || clientId, status: 'sent' }, true);
        storeHistory(topic, { ...data, clientId: data.clientId || clientId, status: 'sent' });
        if (data.mentionWarning) notice('El mensaje se envió, pero no se pudo avisar al administrador.');
      }).catch(error => {
        if (state.channel !== channel) return;
        const entry = state.messages.get(messageKey(optimistic));
        if (entry && !entry.confirmed) {
          showMessage({ ...optimistic, status: 'error' }, false);
          notice(`No se pudo confirmar el envío: ${describeError(error)}`);
        }
      });
  }

  async function start() {
    try {
      if (!window.supabase?.createClient || !window.TODAY_CHAT_CONFIG?.url || !window.TODAY_CHAT_CONFIG?.anonKey) {
        throw new Error('No se pudo cargar Supabase o falta la configuración pública.');
      }
      state.client = window.supabase.createClient(window.TODAY_CHAT_CONFIG.url, window.TODAY_CHAT_CONFIG.anonKey, {
        auth: { storage: authStorage, storageKey: authStorageKey },
      });
      void updateAndroidDownload();
      window.setInterval(updateAndroidDownload, 5 * 60 * 1000);
      const { data, error } = await state.client.auth.getSession();
      if (error) throw error;
      if (data.session) {
        state.user = data.session.user;
        await state.client.realtime.setAuth(data.session.access_token);
        await loadProfile();
        if (!state.user.is_anonymous && !state.profile) notice('Completa tu perfil desde Cuenta para conservar el nick.');
      } else {
        await createGuest();
      }
      connectLobby();
      if (state.profile) connectInbox();
      await loadRooms();
      await restoreRoom();
    } catch (error) {
      if (!state.client) ui.androidDownloadStatus.textContent = `No se pudo comprobar la versión. Enlace disponible: ${downloadVersion}.`;
      showRoomLoadError();
      notice(`No se pudo iniciar: ${describeError(error)} Recarga la página para reintentar.`);
    } finally {
      state.busy = false;
      updateControls();
    }
  }

  ui.nick.value = `Anon${Math.floor(10000 + Math.random() * 90000)}`;
  state.busy = true;
  updateControls();
  ui.roomForm.addEventListener('submit', event => { event.preventDefault(); });
  ui.leaveButtons.forEach(button => button.addEventListener('click', () => { void leaveRoom(); }));
  ui.nick.addEventListener('input', () => { state.nickStyle = null; });
  ui.roomSearch.addEventListener('input', renderRooms);
  ui.requestRoom.addEventListener('click', () => { void requestRoom(); });
  ui.accountOpen.addEventListener('click', openAccount);
  ui.accountClose.addEventListener('click', () => { if (!state.busy) ui.accountDialog.close(); });
  ui.loginForm.addEventListener('submit', event => { void login(event); });
  ui.registerForm.addEventListener('submit', event => { void register(event); });
  ui.signOut.addEventListener('click', () => { void signOut(); });
  ui.nickOpen.addEventListener('click', () => openNickEditor());
  ui.nickClose.addEventListener('click', () => ui.nickDialog.close());
  ui.nickText.addEventListener('input', () => { changeNickText(); rememberEditorCursor(); });
  ui.nickText.addEventListener('select', rememberEditorCursor);
  ui.nickText.addEventListener('click', rememberEditorCursor);
  ui.nickText.addEventListener('keyup', rememberEditorCursor);
  ui.nickExample.addEventListener('click', () => {
    const example = '★•𝙏𝘰𝘥𝗼𝙋𝘰𝙙𝗲𝗋𝗼𝘀𝙤•★';
    ui.nickText.value = example;
    if (changeNickText(0)) state.editorCursor = { start: example.length, end: example.length };
  });
  ui.nickForm.addEventListener('submit', event => { void saveNick(event); });
  ui.messageForm.addEventListener('submit', sendMessage);
  ui.message.addEventListener('input', updateControls);
  for (const emoji of emojis) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = emoji;
    button.setAttribute('aria-label', emoji);
    button.addEventListener('click', () => {
      const start = ui.message.selectionStart;
      const end = ui.message.selectionEnd;
      if (ui.message.value.length - (end - start) + emoji.length > ui.message.maxLength) {
        notice('El mensaje no puede superar los 2000 caracteres.');
        return;
      }
      ui.message.setRangeText(emoji, start, end, 'end');
      ui.emojiPanel.hidden = true;
      ui.emojiOpen.setAttribute('aria-expanded', 'false');
      updateSuggestions();
      ui.message.focus();
    });
    ui.emojiPanel.append(button);
  }
  ui.emojiOpen.addEventListener('click', () => {
    ui.emojiPanel.hidden = !ui.emojiPanel.hidden;
    ui.emojiOpen.setAttribute('aria-expanded', String(!ui.emojiPanel.hidden));
  });
  document.addEventListener('click', event => {
    if (!ui.emojiOpen.contains(event.target) && !ui.emojiPanel.contains(event.target)) {
      ui.emojiPanel.hidden = true;
      ui.emojiOpen.setAttribute('aria-expanded', 'false');
    }
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !ui.emojiPanel.hidden) {
      ui.emojiPanel.hidden = true;
      ui.emojiOpen.setAttribute('aria-expanded', 'false');
      ui.emojiOpen.focus();
    }
  });
  ui.usersClose.addEventListener('click', () => ui.usersDialog.close());
  ui.userActionsClose.addEventListener('click', () => ui.userActionsDialog.close());
  ui.roomTab.addEventListener('click', () => selectConversation(null));
  ui.privateForm.addEventListener('submit', sendPrivate);
  ui.inboxOpen.addEventListener('click', openInbox);
  ui.inboxClose.addEventListener('click', () => ui.inboxDialog.close());
  ui.roomSettingsOpen.addEventListener('click', openRoomSettings);
  ui.roomSettingsClose.addEventListener('click', () => ui.roomSettingsDialog.close());
  for (const [label, color] of textColors) {
    const button = document.createElement('button');
    button.type = 'button';
    button.style.backgroundColor = color;
    button.setAttribute('aria-label', label);
    button.setAttribute('aria-pressed', String(color === state.textColor));
    button.addEventListener('click', () => {
      state.textColor = color;
      for (const option of ui.textColorPalette.children) option.setAttribute('aria-pressed', String(option === button));
      ui.textColorPalette.hidden = true;
      ui.textColorOpen.setAttribute('aria-expanded', 'false');
      ui.message.focus();
    });
    ui.textColorPalette.append(button);
  }
  ui.textColorOpen.addEventListener('click', () => {
    ui.textColorPalette.hidden = !ui.textColorPalette.hidden;
    ui.textColorOpen.setAttribute('aria-expanded', String(!ui.textColorPalette.hidden));
  });
  void start();
})();
