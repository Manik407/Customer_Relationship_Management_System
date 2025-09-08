// frontend/tailwind.config.js
module.exports = {
    content: [
        './src/pages/**/*.{js,jsx,ts,tsx}',
        './src/components/**/*.{js,jsx,ts,tsx}',
        './src/app/**/*.{js,jsx,ts,tsx}'
    ],
    theme: {
        extend: {
            colors: {
                lightAqua: '#BEE9E8',
                skyBlue: '#62B6CB',
                deepBlue: '#1B4965',
                lightSkyBlue: '#CAE9FF',
                softBlue: '#5FA8D3',
            },
        },
    },
    plugins: [],
};
