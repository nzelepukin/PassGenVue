<template>
  <section class="editor">
    <button class="editor-toggle" type="button" :aria-expanded="open" @click="open = !open">
      <span class="editor-arrow" :class="{ 'editor-arrow--open': open }">▸</span>
      <span class="editor-title">Character dictionary</span>
      <span class="editor-stats">{{ poolSize }} {{ poolSize === 1 ? "char" : "chars" }} · ~{{ entropy }} bits</span>
    </button>

    <div v-if="open" class="editor-body">
      <div v-for="(group, i) in groups" :key="group.id" class="group">
        <input
          class="field group-label"
          :value="group.label"
          maxlength="12"
          placeholder="Name"
          aria-label="Set name"
          @input="update(i, { label: $event.target.value })"
        />
        <input
          class="field group-chars"
          :value="group.chars"
          placeholder="Characters of this set"
          aria-label="Set characters"
          spellcheck="false"
          @input="update(i, { chars: $event.target.value })"
        />
        <button
          v-if="defaultOf(group)"
          class="mini-btn"
          type="button"
          title="Restore default characters"
          :disabled="group.chars === defaultOf(group).chars && group.label === defaultOf(group).label"
          @click="update(i, { chars: defaultOf(group).chars, label: defaultOf(group).label })"
        >↺</button>
        <button v-else class="mini-btn" type="button" title="Remove set" @click="remove(i)">✕</button>
      </div>

      <button class="add-btn" type="button" @click="add">+ Add custom set</button>

      <div class="options">
        <label class="option">
          <input type="checkbox" :checked="excludeSimilar" @change="$emit('update:excludeSimilar', $event.target.checked)" />
          Exclude look-alikes <code>I l 1 | O 0 o</code>
        </label>
        <label class="option">
          <input type="checkbox" :checked="requireEach" @change="$emit('update:requireEach', $event.target.checked)" />
          At least one character from every selected set
        </label>
        <label class="option option--wide">
          Never use:
          <input
            class="field"
            :value="exclude"
            placeholder="e.g. &quot;'`\"
            spellcheck="false"
            @input="$emit('update:exclude', $event.target.value)"
          />
        </label>
      </div>

      <button class="reset-btn" type="button" @click="$emit('reset')">Reset all settings</button>
    </div>
  </section>
</template>

<script>
import { DEFAULT_GROUPS } from "../charsets.mjs";

export default {
  name: "CharsetEditor",
  props: {
    groups: { type: Array, required: true },
    excludeSimilar: Boolean,
    exclude: { type: String, default: "" },
    requireEach: Boolean,
    poolSize: { type: Number, default: 0 },
    entropy: { type: Number, default: 0 },
  },
  emits: ["update:groups", "update:excludeSimilar", "update:exclude", "update:requireEach", "reset"],
  data() {
    return { open: false };
  },
  methods: {
    defaultOf(group) {
      return DEFAULT_GROUPS.find((g) => g.id === group.id);
    },
    update(index, patch) {
      this.$emit(
        "update:groups",
        this.groups.map((g, i) => (i === index ? { ...g, ...patch } : g))
      );
    },
    remove(index) {
      this.$emit("update:groups", this.groups.filter((_, i) => i !== index));
    },
    add() {
      const id = "custom-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
      this.$emit("update:groups", [...this.groups, { id, label: "Custom", chars: "", enabled: true }]);
      this.$nextTick(() => {
        const inputs = this.$el.querySelectorAll(".group-chars");
        inputs[inputs.length - 1]?.focus();
      });
    },
  },
};
</script>

<style scoped>
.editor {
  border-top: 2px dashed rgba(0, 0, 0, 0.35);
  padding-top: 14px;
}
.editor-toggle {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0;
  border: 0;
  background: transparent;
  font-size: 22px;
  cursor: pointer;
  text-align: left;
}
.editor-arrow {
  display: inline-block;
  transition: transform 0.15s;
}
.editor-arrow--open {
  transform: rotate(90deg);
}
.editor-title {
  white-space: nowrap;
}
.editor-stats {
  margin-left: auto;
  white-space: nowrap;
  font-size: 18px;
  color: #6b5d3a;
}
.editor-body {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 14px;
}
.group {
  display: flex;
  align-items: center;
  gap: 8px;
}
.field {
  height: 38px;
  min-width: 0;
  padding: 0 10px;
  border: 2px solid #000;
  border-radius: 10px;
  background: #fff;
  font-size: 18px;
  outline: none;
}
.field:focus {
  box-shadow: 0 0 0 3px rgba(0, 0, 0, 0.15);
}
.group-label {
  flex: 0 0 90px;
  text-align: center;
}
.group-chars {
  flex: 1;
  font-family: ui-monospace, Menlo, Consolas, monospace;
  font-size: 15px;
}
.mini-btn {
  flex: none;
  width: 34px;
  height: 34px;
  border: 2px solid #000;
  border-radius: 50%;
  background: #fff;
  font-size: 16px;
  line-height: 1;
  cursor: pointer;
}
.mini-btn:disabled {
  opacity: 0.3;
  cursor: default;
}
.add-btn,
.reset-btn {
  align-self: flex-start;
  padding: 4px 14px;
  border: 2px dashed #000;
  border-radius: 10px;
  background: transparent;
  font-size: 18px;
  cursor: pointer;
}
.add-btn:hover,
.reset-btn:hover {
  background: #fff;
}
.reset-btn {
  align-self: flex-end;
  border-style: solid;
  font-size: 16px;
}
.options {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 6px;
}
.option {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 18px;
  cursor: pointer;
}
.option input[type="checkbox"] {
  width: 18px;
  height: 18px;
  margin: 0;
  accent-color: #000;
}
.option--wide .field {
  flex: 1;
  font-family: ui-monospace, Menlo, Consolas, monospace;
  font-size: 15px;
}
code {
  font-size: 14px;
  padding: 1px 6px;
  border-radius: 6px;
  background: rgba(0, 0, 0, 0.08);
}
@media (max-width: 560px) {
  .group-label {
    flex-basis: 64px;
  }
  .editor-toggle {
    flex-wrap: wrap;
    row-gap: 2px;
  }
  .editor-stats {
    font-size: 15px;
  }
}
</style>
