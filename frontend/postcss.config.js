import tailwind from '@tailwindcss/postcss'
import autoprefixer from 'autoprefixer'

const notoWoff2 = {
    postcssPlugin: 'noto-sc-woff2',
    Once(root) {
        root.walkDecls('src', declaration => {
            // Keep the Fontsource unicode ranges and weights while dropping the legacy fallback.
            const sources = declaration.value.split(',')
            if (sources.some(source => /noto-(sans|serif)-sc-.*\.woff2\)/.test(source))) {
                const modernSources = sources.filter(source => !/noto-(sans|serif)-sc-.*\.woff\)/.test(source))
                if (modernSources.length !== sources.length) declaration.value = modernSources.join(',')
            }
        })
    },
}

export default {
    plugins: [notoWoff2, tailwind(), autoprefixer()],
}

