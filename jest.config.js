module.exports = {
  preset: '@react-native/jest-preset',
  transformIgnorePatterns: [
    'node_modules/(?!(react-native|@react-native|react-redux|@reduxjs|immer|redux|@react-navigation|react-native-vector-icons|react-native-safe-area-context|react-native-mmkv|react-native-keychain|@react-native-async-storage)/)',
  ],
};
