import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { svelteDevtools } from '@sveltejs/vite-devtools-svelte';

// https://vitejs.dev/config
const htmlInclude = () => ({
    name: "html-include",
    transformIndexHtml: {
        order: "pre",
        handler(html) {
            return html.replace(
                /<include\s+file=["']([^"']+)["']\s*\/?>|<\/include>/g,
                (match, file) =>
                    file
                        ? fs.readFileSync(
                              path.resolve(process.cwd(), file),
                              "utf-8",
                          )
                        : "",
            );
        },
    },
});

export default defineConfig({
    devtools: { apply: 'serve' },
    plugins: [
        htmlInclude(),
        svelte(), //Adds plugin that compiles Svelte back to JS code
        svelteDevtools()
    ]
});
