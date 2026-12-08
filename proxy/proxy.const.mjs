//set the url of the server you want to test your code with and start the development server using the following command:
// ng serve --proxy-config ./proxy/proxy.conf.mjs
const environments = {
    'unige-sandbox': 'https://slsp-unige-psb.primo.exlibrisgroup.com:443',
};

export const PROXY_TARGET = environments['unige-sandbox'];
console.log(`[proxy] Active proxy target: ${PROXY_TARGET}`);