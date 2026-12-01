export async function getGroupData(ctx, jid) {
  if (!ctx || !jid) return null;
  
  try {
    const metadata = await ctx.sock.groupMetadata(jid);
    return metadata;
  } catch (err) {
    console.log('Error retrieving group data:', jid);
    return null;
  }
}

export async function getParticipants(ctx, jid) {
  if (!ctx || !jid) return null;
  try {
    const participants = await ctx.sock.groupFetchAllParticipating();
    return participants;
  } catch (err) {
    console.log('Error retrieving group participants:', jid);
    return null;
  }
}