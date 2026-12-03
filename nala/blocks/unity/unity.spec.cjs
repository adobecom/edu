module.exports = {
  html: '<div class="unity"><div><div>Authored education workflow</div></div></div>',
  branches: [
    { host: 'localhost', query: '', libs: 'https://main--unity--adobecom.aem.live/unitylibs' },
    { host: 'localhost', query: '?unitylibs=feature_123', libs: 'https://feature_123--unity--adobecom.aem.live/unitylibs' },
    { host: 'localhost', query: '?unitylibs=preview--unity--example', libs: 'https://preview--unity--example.aem.live/unitylibs' },
    { host: '127.0.0.1', query: '?unitylibs=ignored', libs: '/unitylibs' },
  ],
};
