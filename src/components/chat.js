const container = document.querySelector('.dropdown-submenus');
const dropdown = container.querySelector('wa-dropdown');
const audioInputs = document.getElementById('audio-inputs');
const audioOutputs = document.getElementById('audio-outputs');
const chatModal = document.getElementById('chat-modal');
const config = { attributes: true, attributeFilter: ['hidden'], attributeOldValue: true };
let inputs = [];
let outputs = [];

const listAudioDevices = () => {
        if (!navigator.mediaDevices?.enumerateDevices) {
            console.log("enumerateDevices() not supported.");
        } else {
            // List cameras and microphones.
            navigator.mediaDevices
                .enumerateDevices()
                .then((devices) => {
                    devices.forEach((device) => {
                        if (device.kind == 'audioinput') {
                            inputs.push(device);
                        }
                        if (device.kind == 'audiooutput') {
                            outputs.push(device);
                        }
                    });
                }).then(() => renderAudioDevicesList())
                .catch((err) => {
                    console.error(`${err.name}: ${err.message}`);
                });
        }
    };

const renderAudioDevicesList = () => {
    inputs?.forEach((el) => {
        // change this to use insertAdjacentElement
        audioInputs.insertAdjacentHTML('beforeend', `<wa-dropdown-item slot="submenu" type="checkbox" value="${el.deviceId}">${el.label}</wa-dropdown-item>`);
    });
    outputs.forEach((el) => {
        audioOutputs.insertAdjacentHTML('beforeend', `<wa-dropdown-item slot="submenu" type="checkbox" value="${el.deviceId}">${el.label}</wa-dropdown-item>`);
    });
};

// Callback function to execute when mutations are observed
const callback = (mutationList, observer) => {
  for (const mutation of mutationList) {
    if (mutation.type === "attributes") {
      console.log(`The ${mutation.attributeName} attribute was modified.`);
    console.log(`Previous value was: ${mutation.attributeOldValue}`);
    }
  }
};

// Create an observer instance linked to the callback function
const observer = new MutationObserver(callback);

// Start observing the target node for configured mutations
observer.observe(chatModal, config);

listAudioDevices();
