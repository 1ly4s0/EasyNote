module.exports = {
    presets: ['module:@react-native/babel-preset'],
    plugins: [
        [
            'module-resolver',
            {
                root: ['./src'],
                extensions: ['.ios.js', '.android.js', '.js', '.ts', '.tsx', '.json'],
                alias: {
                    '@': './src',
                    '@components': './src/components',
                    '@screens': './src/screens',
                    '@navigation': './src/navigation',
                    '@services': './src/services',
                    '@storage': './src/storage',
                    '@hooks': './src/hooks',
                    '@utils': './src/utils',
                    '@types': './src/types',
                    '@theme': './src/theme',
                    '@context': './src/context',
                    '@assets': './src/assets',
                },
            },
        ],
        'react-native-reanimated/plugin',
    ],
};
