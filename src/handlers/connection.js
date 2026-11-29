import { DisconnectReason } from '@whiskeysockets/baileys'
import { state } from './../state.js';
import { config } from './../config.js';
import { setTimeout } from 'timers/promises';

export async function handleConnection({ sock, reconnect }, event) {
  const { connection, lastDisconnect, qr } = event;
  if (qr && !sock.authState.creds.registered && !state.pairingRequested) {
    try {
      state.pairingRequest = true;
      const code = await sock.requestPairingCode(config.number);
      console.log('Pairing code:', code);
    } catch (err) {
      state.pairingRequest = false;
      console.log('Unable to get pairing code:', err);
    }
  }
  
  if (connection === 'close') {
    const status = lastDisconnect?.error?.output?.statusCode;
    
    if (status === DisconnectReason.loggedOut) {
      console.log(`Account was logged out. Please delete the ${config.authFolder} and restart to login again.`);
      return;
    }
    
    if (status !== DisconnectReason.loggedOut) {
      try {
        await setTimeout(config.delay * 1000);
        config.delay += 5;
        await reconnect();
      } catch (err) {
        console.log('Failed to reconnect:', err);
      }
    }
  }
  
  if (connection === 'open') {
    state.delay = 0;
    console.log('Connection open.');
  }
}