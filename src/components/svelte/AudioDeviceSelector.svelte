<svelte:options customElement={{ tag: "audio-device-selector" }} />

<script>
    import { onMount } from "svelte";

    import "@awesome.me/webawesome/dist/components/dropdown/dropdown.js";
    import "@awesome.me/webawesome/dist/components/button/button.js";

    /** @type {MediaDeviceInfo[]} */
    let inputs = $state([]);

    /** @type {MediaDeviceInfo[]} */
    let outputs = $state([]);

    let selectedInput = $state("");
    let selectedOutput = $state("");

    let error = $state("");

    async function listAudioDevices() {
        try {
            if (!navigator.mediaDevices?.enumerateDevices) {
                throw new Error("Audio device enumeration is not supported.");
            }

            const devices = await navigator.mediaDevices.enumerateDevices();

            inputs = devices.filter((device) => device.kind === "audioinput");
            outputs = devices.filter((device) => device.kind === "audiooutput");

            selectedInput ||= inputs[0]?.deviceId ?? "";
            selectedOutput ||= outputs[0]?.deviceId ?? "";
        } catch (err) {
            error = `${err.name}: ${err.message}`;
            console.error(error);
        }
    }

    onMount(() => {
        listAudioDevices();

        navigator.mediaDevices?.addEventListener(
            "devicechange",
            listAudioDevices,
        );

        return () => {
            navigator.mediaDevices?.removeEventListener(
                "devicechange",
                listAudioDevices,
            );
        };
    });
</script>

<wa-dropdown>
    <wa-button slot="trigger" with-caret>
        Microphone: {inputs.find((device) => device.deviceId === selectedInput)
            ?.label || "Select microphone"}
    </wa-button>

    {#each inputs as device}
        <wa-dropdown-item
            value={device.deviceId}
            onclick={() => (selectedInput = device.deviceId)}
        >
            {device.label || `Microphone ${inputs.indexOf(device) + 1}`}
        </wa-dropdown-item>
    {/each}
</wa-dropdown>

<wa-dropdown>
    <wa-button slot="trigger" with-caret>
        Speaker: {outputs.find((device) => device.deviceId === selectedOutput)
            ?.label || "Select speaker"}
    </wa-button>

    {#each outputs as device}
        <wa-dropdown-item
            value={device.deviceId}
            onclick={() => (selectedOutput = device.deviceId)}
        >
            {device.label || `Speaker ${outputs.indexOf(device) + 1}`}
        </wa-dropdown-item>
    {/each}
</wa-dropdown>

{#if error}
    <p role="alert">{error}</p>
{/if}
