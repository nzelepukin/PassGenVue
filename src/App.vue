<template>
  <main class="card">
    <h1 class="card-title">Password Generator</h1>

    <SuperInput :password="password" :hint="hint" @refresh="generate" />

    <SuperRange v-model="length" :min="min" :max="max" />

    <SuperChecks :groups="groups" @toggle="toggleGroup" />

    <CharsetEditor
      v-model:groups="groups"
      v-model:excludeSimilar="excludeSimilar"
      v-model:exclude="exclude"
      v-model:requireEach="requireEach"
      :pool-size="poolSize"
      :entropy="entropy"
      @reset="resetSettings"
    />
  </main>
</template>

<script>
import SuperChecks from "./components/SuperChecks/SuperChecks.vue";
import SuperInput from "./components/SuperInput.vue";
import SuperRange from "./components/SuperRange.vue";
import CharsetEditor from "./components/CharsetEditor.vue";
import { DEFAULT_GROUPS, effectiveSets, generatePassword, uniqueChars } from "./charsets.mjs";

const STORAGE_KEY = "passgen-settings-v1";

function defaults() {
  return {
    groups: DEFAULT_GROUPS.map((g) => ({ ...g })),
    length: 16,
    excludeSimilar: false,
    exclude: "",
    requireEach: true,
  };
}

function loadSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && Array.isArray(saved.groups)) return { ...defaults(), ...saved };
  } catch (e) {
    /* ignore broken storage */
  }
  return defaults();
}

export default {
  name: "App",
  components: { SuperChecks, SuperInput, SuperRange, CharsetEditor },
  data() {
    return {
      ...loadSettings(),
      password: "",
      min: 4,
      max: 64,
    };
  },
  computed: {
    sets() {
      return effectiveSets(this.groups, { excludeSimilar: this.excludeSimilar, exclude: this.exclude });
    },
    poolSize() {
      return uniqueChars(this.sets.join("")).length;
    },
    entropy() {
      return this.poolSize > 1 ? Math.round(this.length * Math.log2(this.poolSize)) : 0;
    },
    hint() {
      return this.poolSize ? "" : "Select at least one character set";
    },
    settings() {
      return {
        groups: this.groups,
        length: this.length,
        excludeSimilar: this.excludeSimilar,
        exclude: this.exclude,
        requireEach: this.requireEach,
      };
    },
  },
  watch: {
    settings: {
      deep: true,
      immediate: true,
      handler(value) {
        this.generate();
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
        } catch (e) {
          /* storage may be unavailable */
        }
      },
    },
  },
  methods: {
    generate() {
      this.password = generatePassword(this.length, this.sets, this.requireEach);
    },
    toggleGroup(id, enabled) {
      this.groups = this.groups.map((g) => (g.id === id ? { ...g, enabled } : g));
    },
    resetSettings() {
      Object.assign(this, defaults());
    },
  },
};
</script>

<style>
*,
*::before,
*::after {
  box-sizing: border-box;
}
html,
body {
  margin: 0;
  min-height: 100%;
}
body {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 16px;
  background: #b49b5b;
  font-family: "Indie Flower", cursive;
  color: #000;
}
#app {
  width: 100%;
  display: flex;
  justify-content: center;
}
button,
input {
  font: inherit;
  color: inherit;
}
.card {
  width: 100%;
  max-width: 650px;
  padding: 40px 50px 36px;
  display: flex;
  flex-direction: column;
  gap: 28px;
  background: #fff4d7;
  border: 2px solid #000;
  border-radius: 10px;
  box-shadow: 20px 20px 10px rgba(0, 0, 0, 0.25);
}
.card-title {
  margin: 0;
  text-align: center;
  font-family: "Luckiest Guy", cursive;
  font-weight: 400;
  font-size: 40px;
  line-height: 1.1;
}
@media (max-width: 560px) {
  .card {
    padding: 28px 20px;
    gap: 22px;
  }
  .card-title {
    font-size: 30px;
  }
}
</style>
