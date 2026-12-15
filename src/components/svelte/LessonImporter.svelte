<svelte:options
    customElement={{
        tag: "lesson-importer",
        props: {
            invalidFields: {
                type: "Number",
                attribute: "invalid-fields",
                reflect: false,
            },
        },
    }}
/>

<script>
    import "@awesome.me/webawesome/dist/components/button/button.js";
    import "@awesome.me/webawesome/dist/components/dialog/dialog.js";
    import "@awesome.me/webawesome/dist/components/icon/icon.js";
    import "@awesome.me/webawesome/dist/components/input/input.js";
    import "@awesome.me/webawesome/dist/components/callout/callout.js";
    import "@awesome.me/webawesome/dist/components/textarea/textarea.js";
    import { onMount } from "svelte";

    /** @type {boolean} */
    let open = $state(false);

    /** @type {HTMLFormElement} */
    let form;

    /** @type {Number} */
    let invalidFields = $derived(form ? countInvalidFields(form) : 1);

    function validateForm(event) {
        event?.preventDefault();
        invalidFields = countInvalidFields(form);
        logFormData();
    }

    /**
     * Returns the number of invalid form controls.
     * @param {HTMLFormElement} form
     * @returns {number}
     */
    function countInvalidFields(form) {
        return [...form.elements].filter((element) => !element.checkValidity())
            .length;
    }

    /**
     * Logs the form data as an object.
     * @param {HTMLFormElement} form
     * @returns {void}
     */
    function logFormData(form) {
        const formData = new FormData(form);

        console.log(Object.fromEntries(formData.entries()));
    }

    $effect(() => {
        $inspect(form, invalidFields);
    });

    onMount(() => {
        validateForm();
    });
</script>

<wa-button onclick={() => (open = true)}>
    <wa-icon name="file-import" slot="start"></wa-icon>
    Import lesson
</wa-button>

<wa-dialog
    label="Import your Lesson"
    light-dismiss
    {open}
    onwa-after-hide={() => (open = false)}
>
    <form
        bind:this={form}
        onsubmit={validateForm}
        oninput={validateForm}
        onchange={validateForm}
        class="wa-stack"
    >
        <wa-callout>
            <wa-icon slot="icon" name="circle-info"></wa-icon>
            Read if gay
        </wa-callout>
        <wa-input label="Lesson title" hint="What will it be called?" required
        ></wa-input>
        <wa-textarea
            label="Lesson text"
            hint="Please include at least one pixel :)"
            required
        ></wa-textarea>
        <div class="wa-cluster wa-justify-content-end">
            <wa-button
                variant="danger"
                appearance="outlined"
                onclick={() => (open = false)}
            >
                <wa-icon name="xmark" slot="start"></wa-icon>
                Cancel
            </wa-button>
            <wa-button
                disabled={invalidFields > 0}
                variant="success"
                type="submit"
            >
                <wa-icon name="file-import" slot="start"></wa-icon>
                Import
            </wa-button>
        </div>
    </form>
</wa-dialog>

<style>
    @import "@awesome.me/webawesome/dist/styles/utilities.css";
</style>
