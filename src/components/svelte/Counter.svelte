<svelte:options customElement={{ tag: "test-counter" }} />

<script>
    import "@awesome.me/webawesome/dist/components/button/button";
    import "@awesome.me/webawesome/dist/components/card/card";

    let count = $state(0);

    export function increment() {
        count++;
    }

    export function decrement() {
        count--;
    }

    export function reset() {
        count = 0;
    }
</script>

<wa-card>
    <h2 slot="header">Svelte Counter</h2>

    <form class="wa-cluster">
        <wa-button variant="neutral" onclick={decrement}>-</wa-button>
        <output aria-live="polite">{count}</output>
        <wa-button variant="brand" onclick={increment}>+</wa-button>
    </form>

    <wa-button slot="footer" variant="text" onclick={reset}>Reset</wa-button>
</wa-card>

<style>
    @import "@awesome.me/webawesome/dist/styles/utilities.css";
    @import '@awesome.me/webawesome/dist/styles/themes/default.css';
    
    .counter {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 1rem;
        padding: 1rem;
    }

    output {
        min-width: 3ch;
        text-align: center;
        font-size: 2rem;
        font-variant-numeric: tabular-nums;
    }
</style>
