// import nuxtStorage from 'nuxt-storage';
import { v4 as uuidv4 } from 'uuid';

export function useDeviceInfo() {
  const deviceData = reactive({
    id: '',
  })

  const getDeviceId = computed(() => {
    if (import.meta.server) return;

    // deviceData.id = nuxtStorage.localStorage.getData('olushkiny-igrushki-device-id');
    deviceData.id = localStorage.getItem('olushkiny-igrushki-device-id');
    console.log('1 - deviceData.id', deviceData.id);
    if (deviceData.id == null) {
      deviceData.id = uuidv4();
      console.log('2 - deviceData.id', deviceData.id);
      // nuxtStorage.localStorage.setData('olushkiny-igrushki-device-id', deviceData.id, 1000, 'd');
      localStorage.setItem('olushkiny-igrushki-device-id', deviceData.id);
    }
    console.log('3 - deviceData.id', deviceData.id);
    return deviceData.id;
  })

  // const incCount = (amount: number) => {
  //   deviceData.count += amount
  // }
  //
  // const reset = () => {
  //   deviceData.count = 0
  // }

  // do not forget to return what you want to expose
  // use object form to allow convenient destructuring
  return {
    deviceData,
    getDeviceId,
    // incCount,
    // reset,
  }
}