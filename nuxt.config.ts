// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
    compatibilityDate: '2025-07-15',
    devtools: {enabled: true},
    pages: true,
    modules: ['@nuxt/ui'],
    css: ['~/assets/css/main.css']
    // build: {
    //     transpile: [
    //         '@thumbmarkjs/thumbmarkjs'
    //     ],
    // }
    // plugins: [
    //     {src: '~/node_modules/@thumbmarkjs/thumbmarkjs/dist/thumbmark.esm.js', mode: 'client'}
    // ]
})
