const browserAPI = typeof browser !== 'undefined' ? browser : chrome;

browserAPI.runtime.onInstalled.addListener(() => {
    console.log('AI Chat Navigator Installed and Ready.');
});