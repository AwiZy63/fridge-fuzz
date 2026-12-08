module.exports = {
  preset: 'jest-expo',
  moduleNameMapper: {
    '^expo-localization$': '<rootDir>/src/__mocks__/expo-localization.ts',
    '^@react-native-async-storage/async-storage$':
      '@react-native-async-storage/async-storage/jest/async-storage-mock',
  },
};
