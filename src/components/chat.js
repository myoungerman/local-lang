        const container = document.querySelector('.dropdown-submenus');
        const dropdown = container.querySelector('wa-dropdown');
        const audioInputs = document.getElementById('audio-inputs');
        const audioOutputs = document.getElementById('audio-outputs');
        let inputs = [];
        let outputs = [];

        function logMe() {
            console.log('im loaded');
        }

        dropdown.addEventListener('wa-select', event => {
            console.log(event.detail.item.value);
        });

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
                        console.log(inputs);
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
        listAudioDevices();
