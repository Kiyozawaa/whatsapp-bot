export async function handleCall({ sock }, event) {
  try {
    for (const call of event) {
      if (call.status === 'offer') {
        await sock.rejectCall(call.id, call.from);
        console.log('Rejected a call from', call.from);
      }
    }
  } catch {
    console.log('Something went wrong handling incoming call.');
  }
}