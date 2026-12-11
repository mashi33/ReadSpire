// Jest mock for react-native-mmkv (native module unavailable in tests)
const store = new Map();

const mmkvInstance = {
  getString: (key) => (store.has(key) ? store.get(key) : undefined),
  set: (key, value) => store.set(key, value),
  delete: (key) => store.delete(key),
  contains: (key) => store.has(key),
  getAllKeys: () => Array.from(store.keys()),
  clearAll: () => store.clear(),
  getNumber: () => undefined,
  getBoolean: (key) => {
    const v = store.get(key);
    return typeof v === 'boolean' ? v : undefined;
  },
  remove: (key) => store.delete(key),
};

module.exports = {
  createMMKV: jest.fn(() => mmkvInstance),
  MMKV: jest.fn(() => mmkvInstance),
};
