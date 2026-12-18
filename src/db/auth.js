import { BufferJSON, initAuthCreds, proto } from '@whiskeysockets/baileys';
import { db } from './db.js';

const auth = db.collection('auth');
const serialize = (v) => JSON.stringify(v, BufferJSON.replacer);
const deserialize = (s) => JSON.parse(s, BufferJSON.reviver);

export async function useMongoDBAuthState(session) {
  const credsId = `${session}:creds`;
  const keyId = (type, id) => `${session}:${type}:${id}`;
  
  const doc = await auth.findOne({ _id: credsId});
  const creds = doc ? deserialize(doc.value) : initAuthCreds();
  
  return {
    state: {
      creds,
      keys: {
        get: async (type, ids) => {
          const data = {};
          if (!ids.length) return;
          
          const docs = await auth.find({ _id: { $in: ids.map((id) => keyId(type, id)) }}).toArray();
          
          for (const d of docs) {
            let value = deserialize(d.value);
            if (type === 'app-state-sync-key') {
              value = proto.Message.AppStateSyncKeyData.fromObject(value);
            }
            data[d.id] = value;
          }
          return data;
        },
        
        set: async (data) => {
          const ops = [];
          for (const type in data) {
            for (const id in data[type]) {
              const value = data[type][id];
              const _id = keyId(type, id);
              
              ops.push(
                value ? {
                  updateOne: {
                    filter: { _id },
                    update: { $set: { session, type, id, value: serialize(value) } },
                    upsert: true,
                  },
                }
                : { deleteOne: { filter: { _id } } }
              );
            }
          }
          if (ops.length) await auth.bulkWrite(ops, { ordered: false });
        },
      },
    },
    
    saveCreds: async () => {
      await auth.updateOne(
        { _id: credsId },
        { $set: { session, value: serialize(creds) } },
        { upsert: true }
      );
    },
  };
}