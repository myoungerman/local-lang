<svelte:options customElement={{ tag: "custom-list" }} />

<script>
    import "@awesome.me/webawesome/dist/components/select/select.js";
    import "@awesome.me/webawesome/dist/components/option/option.js";
    import "@awesome.me/webawesome/dist/components/card/card.js";
    import "@awesome.me/webawesome/dist/components/icon/icon.js";
    import "@awesome.me/webawesome/dist/components/divider/divider.js";
    import "@awesome.me/webawesome/dist/components/dropdown/dropdown.js";
    import {items} from './fake-data.js.svelte'
    /**
     * Represents an item rendered by custom-list.
     *
     * @typedef {Object} ListItem
     * @property {string} id - Unique identifier.
     * @property {string} label - Display name.
     * @property {string} description - Supporting description.
     * @property {string} [url] - Optional destination URL.
     * @property {string} [icon] - Optional Web Awesome icon.
     * @property {boolean} [disabled=false] - Whether the item is disabled.
     * @property {Object} [metadata] - Additional application-specific data.
     */

    /** @type {string} Currently selected list presentation type. */
    let listType = $state("ul");

    /** @type {string} Currently selected sorting strategy. */
    let sortOrder = $state("az");

    /** @type {string} Currently selected partitioning strategy. */
    let partitionOrder = $state("none");

    /**
     * Available list presentation types.
     * @type {{ value: string, label: string }[]}
     */
    let listTypes = [
        { value: "ul", label: "Unordered list" },
        { value: "ol", label: "Ordered list" },
        { value: "menu", label: "Menu" },
        { value: "dl", label: "Description list" },
        { value: "cards", label: "Cards" },
        { value: "icons", label: "Icons only" },
    ];

    /** Available sorting strategies. */
    let sortOptions = {
        az: {
            label: "A–Z",
            comparator: (a, b) => a.label.localeCompare(b.label),
        },
        za: {
            label: "Z–A",
            comparator: (a, b) => b.label.localeCompare(a.label),
        },
    };

    let partitionOptions = {
        none: {
            label: "No partitioning",
            key: null,
        },
        category: {
            label: "Category",
            key: "category",
        },
        language: {
            label: "Programming language",
            key: "language",
        },
    };

    /** Items displayed by the component. */
    
    /** Number of items currently displayed. */
    let itemCount = $derived(items.length);

    /** Items sorted according to the selected comparator. */
    let sortedItems = $derived(
        [...items].sort(sortOptions[sortOrder].comparator),
    );

    /** Items grouped according to the selected partitioning strategy. */
    let partitionedItems = $derived.by(() => {
        const comparator = sortOptions[sortOrder].comparator;
        const partition = partitionOptions[partitionOrder];

        if (!partition.key) {
            return [
                {
                    label: null,
                    items: [...items].sort(comparator),
                },
            ];
        }

        const groups = Map.groupBy(
            items,
            (item) => item.metadata?.[partition.key] ?? "Other",
        );

        return [...groups.entries()]
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([label, groupItems]) => ({
                label,
                items: [...groupItems].sort(comparator),
            }));
    });
</script>

<form class="wa-stack">
    <fieldset class="wa-cluster wa-align-items-first">
        <wa-dropdown onwa-select={(e) => console.log(e.detail.item.value)}>
            <wa-button slot="trigger" with-caret>
                List Style: {listTypes.find((type) => type.value === listType)
                    ?.label}
            </wa-button>

                {#each listTypes as type}
                    <wa-dropdown-item value={type.value}>
                        {type.label}
                    </wa-dropdown-item>
                {/each}
        </wa-dropdown>
        <wa-select
            label="Sorting order"
            value={sortOrder}
            onchange={(event) => (sortOrder = event.target.value)}
        >
            {#each Object.entries(sortOptions) as [value, option]}
                <wa-option {value}>{option.label}</wa-option>
            {/each}
        </wa-select>
        <wa-select
            label="Partition by"
            value={partitionOrder}
            onchange={(event) => (partitionOrder = event.target.value)}
        >
            {#each Object.entries(partitionOptions) as [value, option]}
                <wa-option {value}>{option.label}</wa-option>
            {/each}
        </wa-select>
    </fieldset>
</form>

<wa-card>
    <h2 slot="header" class="wa-heading-l">{itemCount} items</h2>

    <div class="wa-stack">
        {#each partitionedItems as group (group.label ?? "all")}
            <div>
                {#if group.label}
                    <h3>{group.label}</h3>
                {/if}

                {#if listType === "dl"}
                    <dl>
                        {#each group.items as item (item.id)}
                            <dt>{item.label}</dt>
                            <dd>{item.description}</dd>
                        {/each}
                    </dl>
                {:else}
                    <svelte:element
                        this={listType === "cards" || listType === "icons"
                            ? "ul"
                            : listType}
                    >
                        {#each group.items as item (item.id)}
                            <li>
                                {#if listType === "cards"}
                                    <wa-card orientation="horizontal">
                                        {#if item.icon}
                                            <wa-icon
                                                slot="media"
                                                name={item.icon}
                                                class="wa-frame"
                                            ></wa-icon>
                                        {/if}
                                        <strong>{item.label}</strong>
                                        <p>{item.description}</p>
                                    </wa-card>
                                {:else if listType === "icons"}
                                    <wa-icon
                                        name={item.icon || "circle"}
                                        label={item.label}
                                    ></wa-icon>
                                {:else if item.url}
                                    <a
                                        href={item.url}
                                        aria-disabled={item.disabled ||
                                            undefined}
                                    >
                                        {item.label}
                                    </a>
                                {:else}
                                    {item.label}
                                {/if}
                            </li>
                        {/each}
                    </svelte:element>
                {/if}
            </div>

            <wa-divider></wa-divider>
        {/each}
    </div>
</wa-card>

<style>
    @import "@awesome.me/webawesome/dist/styles/webawesome.css";
    wa-select {
        /* max-width: fit-content; */
    }
</style>
