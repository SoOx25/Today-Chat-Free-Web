'use strict';

window.installGuestPageCleanup = function installGuestPageCleanup(authKey, roomKey) {
  let guestPageClosed = false;

  try {
    const stored = sessionStorage.getItem(authKey);
    if (stored && JSON.parse(stored)?.user?.is_anonymous === true) {
      sessionStorage.removeItem(authKey);
      sessionStorage.removeItem(roomKey);
    }
  } catch (error) {
    console.warn('No se pudo descartar la sesión anterior de invitado.', error);
  }

  window.addEventListener('pagehide', () => {
    let session;
    try {
      const stored = sessionStorage.getItem(authKey);
      if (!stored) return;
      session = JSON.parse(stored);
      if (session?.user?.is_anonymous !== true) return;
      guestPageClosed = true;
      sessionStorage.removeItem(authKey);
      sessionStorage.removeItem(roomKey);
    } catch (error) {
      console.warn('No se pudo borrar la sesión de invitado al cerrar la página.', error);
      return;
    }

    const config = window.TODAY_CHAT_CONFIG;
    if (!session.access_token || !config?.url || !config?.anonKey) {
      console.warn('No se pudo solicitar la eliminación del invitado: faltan credenciales.');
      return;
    }
    try {
      fetch(`${config.url.replace(/\/+$/, '')}/functions/v1/cleanup-guest`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${session.access_token}`,
          apikey: config.anonKey,
          'Content-Type': 'application/json',
        },
        body: '{}',
        keepalive: true,
      }).then(response => {
        if (!response.ok) console.warn('No se pudo eliminar el usuario invitado en Supabase.', response.status);
      }).catch(error => {
        console.warn('No se pudo eliminar el usuario invitado en Supabase.', error);
      });
    } catch (error) {
      console.warn('No se pudo solicitar la eliminación del usuario invitado.', error);
    }
  });

  window.addEventListener('pageshow', event => {
    if (event.persisted && guestPageClosed) window.location.reload();
  });
};
