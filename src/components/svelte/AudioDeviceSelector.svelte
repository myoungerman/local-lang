<svelte:options customElement={{ tag: "audio-device-selector" }} />

<script>
    import { onMount } from "svelte";

    import "@awesome.me/webawesome/dist/components/dropdown/dropdown.js";
    import "@awesome.me/webawesome/dist/components/button/button.js";
    import "@awesome.me/webawesome/dist/components/card/card.js";
    import "@awesome.me/webawesome/dist/components/icon/icon.js";
    import "@awesome.me/webawesome/dist/components/callout/callout.js";
    import "@awesome.me/webawesome/dist/components/divider/divider.js";

    /** @type {MediaDeviceInfo[]} */
    let inputs = $state([]);

    /** @type {MediaDeviceInfo[]} */
    let outputs = $state([]);

    let selectedInput = $state("");
    let selectedOutput = $state("");
    let error = $state("");

    let selectedInputDevice = $derived(
        inputs.find((device) => device.deviceId === selectedInput),
    );

    let selectedOutputDevice = $derived(
        outputs.find((device) => device.deviceId === selectedOutput),
    );

    let deviceCount = $derived(inputs.length + outputs.length);

    async function listAudioDevices() {
        try {
            const devices = await navigator.mediaDevices.enumerateDevices();

            inputs = devices.filter((device) => device.kind === "audioinput");
            outputs = devices.filter((device) => device.kind === "audiooutput");

            if (!selectedInput && inputs.length > 0) {
                selectedInput = inputs[0].deviceId;
            }

            if (!selectedOutput && outputs.length > 0) {
                selectedOutput = outputs[0].deviceId;
            }

            error = "";
        } catch (err) {
            error = `${err.name}: ${err.message}`;
            console.error(error);
        }
    }

    onMount(() => {
        listAudioDevices();

        navigator.mediaDevices.addEventListener(
            "devicechange",
            listAudioDevices,
        );

        return () => {
            navigator.mediaDevices.removeEventListener(
                "devicechange",
                listAudioDevices,
            );
        };
    });
</script>

<wa-card>
    <div slot="header" class="wa-stack">
        <div class="wa-flank: start">
            <wa-icon name="headphones" label="Audio devices"></wa-icon>
            <strong class="wa-heading-m">Audio Devices</strong>
        </div>

        <p class="wa-caption">Choose which microphone and speaker to use.</p>
    </div>

    <form class="wa-flex-wrap wa-gap-m">
        <div class="wa-cluster">
            <div class="wa-flank">
                <wa-icon name="microphone" label="Microphones"></wa-icon>
                <span>
                    <strong>Input devices</strong>
                    <wa-badge variant="neutral">
                        {inputs.length} available
                    </wa-badge>
                </span>
            </div>
            <wa-dropdown>
                <wa-button slot="trigger" with-caret>
                    {selectedInputDevice?.label || "Select microphone"}
                </wa-button>
                {#each inputs as device, i (device.deviceId)}
                    <wa-dropdown-item
                        value={device.deviceId}
                        onclick={() => (selectedInput = device.deviceId)}
                    >
                        {device.label || `Microphone ${i + 1}`}
                    </wa-dropdown-item>
                {/each}
            </wa-dropdown>
        </div>

        <div class="wa-flex-wrap">
            <div class="wa-flank">
                <wa-icon name="volume"></wa-icon>
                <span>
                    <strong>Output devices</strong>
                    <wa-badge variant="neutral">
                        {outputs.length} available
                    </wa-badge>
                </span>
            </div>
            <wa-dropdown>
                <wa-button slot="trigger" appearance="outlined" with-caret>
                    {selectedOutputDevice?.label || "Select speaker"}
                </wa-button>
                {#each outputs as device, i (device.deviceId)}
                    <wa-dropdown-item
                        value={device.deviceId}
                        onclick={() => (selectedOutput = device.deviceId)}
                    >
                        {device.label || `Speaker ${i + 1}`}
                    </wa-dropdown-item>
                {/each}
            </wa-dropdown>
        </div>

        {#if inputs.length === 0 || outputs.length === 0}
            <wa-callout variant="warning">
                <wa-icon slot="icon" name="info"></wa-icon>
                {#if inputs.length === 0}
                    No microphones were detected.
                {/if}
                {#if outputs.length === 0}
                    No speakers were detected.
                {/if}
            </wa-callout>
        {/if}

        {#if error}
            <wa-callout variant="danger">
                <wa-icon slot="icon" name="circle-exclamation"></wa-icon>
                <strong>Unable to enumerate audio devices</strong>
                <p>{error}</p>
            </wa-callout>
        {/if}
        </form>

    <div slot="footer">
        <div class="wa-cluster wa-align-items-center">
            <wa-icon name="check-circle" label="Status"></wa-icon>
            <span class="wa-caption">
                {deviceCount} audio devices detected
            </span>
            <wa-button size="small" variant="brand" onclick={listAudioDevices}>
                <wa-icon slot="start" name="refresh"></wa-icon>
                Refresh
            </wa-button>
        </div>
    </div>
</wa-card>

<style>
    @import "@awesome.me/webawesome/dist/styles/webawesome.css";
</style>
