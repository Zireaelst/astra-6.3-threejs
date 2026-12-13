import { defineConfig } from 'vite'

// Keep engine modules cacheable across changes to the game and support subdirectory hosting.
export default defineConfig({
  base: './',
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'three-core', test: /three[.]core[.]js/ },
            { name: 'three-renderer', test: /three[.]module[.]js/ },
          ],
        },
      },
    },
  },
})
