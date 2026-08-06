function isAuthenticated(): boolean {
    const token = localStorage.getItem('olushkiny-igrushki-access-token')
    console.log('token', token)
    if (token !== null) {
    }
    return false
}

// ---cut---
export default defineNuxtRouteMiddleware((to, from) => {
    // isAuthenticated() is an example method verifying if a user is authenticated
    console.log('server', import.meta.server)
    console.log('client', import.meta.client)

    if (import.meta.server) return

    // if (import.meta.client) {
    // const {getDeviceId} = useDeviceInfo();
    // const token = localStorage.getItem('token')
    // console.log('deviceId', getDeviceId.value)
    // console.log('auth', isAuthenticated())
    // console.log('token', token)
    // if (token == null) {
    //     localStorage.setItem('token', 'Test token')
    // }
    if (!isAuthenticated()) {
        return navigateTo('/login')
    }
    // }
})
