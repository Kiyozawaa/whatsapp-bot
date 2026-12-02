import NodeCache from '@cacheable/node-cache';

const cache = new NodeCache({ stdTTL: 5 * 60, useClones: false });

export default cache;