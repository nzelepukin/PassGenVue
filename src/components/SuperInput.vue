<template>
  <div class="pw-row">
    <div class="pw-box">
      <input
        ref="field"
        class="pw-field"
        :class="{ 'pw-field--hint': !password }"
        :value="password || hint"
        readonly
        aria-label="Generated password"
        @focus="$event.target.select()"
      />
      <button class="icon-btn pw-refresh" type="button" title="Generate again" @click="$emit('refresh')">
        <svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="#A7A4A4" stroke-width="2"
          stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M5.07,8A8,8,0,0,1,20,12" />
          <path d="M18.93,16A8,8,0,0,1,4,12" />
          <polyline points="5 3 5 8 10 8" />
          <polyline points="19 21 19 16 14 16" />
        </svg>
      </button>
    </div>

    <button class="icon-btn pw-copy" type="button" :title="copied ? 'Copied!' : 'Copy'" :disabled="!password" @click="copy">
      <svg viewBox="0 0 64 64" width="50" height="50" fill="#000" aria-hidden="true">
        <path d="M53.98,9.14H50.01c-.08,0-.16.03-.23.05V5.02C49.78,2.25,47.47,0,44.64,0H10.22C7.38,0,5.08,2.25,5.08,5.02V51.87c0,2.77,2.3,5.02,5.14,5.02h6.04v2.27C16.25,61.83,18.47,64,21.2,64H53.98c2.73,0,4.94-2.17,4.94-4.84V13.99C58.92,11.32,56.7,9.14,53.98,9.14ZM7.11,51.87V5.02c0-1.65,1.39-2.99,3.11-2.99H44.64c1.71,0,3.11,1.34,3.11,2.99V51.87c0,1.65-1.39,2.99-3.11,2.99H10.22C8.5,54.86,7.11,53.51,7.11,51.87ZM56.89,59.16c0,1.55-1.31,2.81-2.91,2.81H21.2c-1.6,0-2.91-1.26-2.91-2.81V56.89H44.64c2.83,0,5.14-2.25,5.14-5.02V11.13c.08.02.15.05.23.05h3.97c1.6,0,2.91,1.26,2.91,2.81Z" />
        <path d="M38.6,13.21H16.25a1.02,1.02,0,0,0,0,2.03H38.6a1.02,1.02,0,0,0,0-2.03Z" />
        <path d="M38.6,21.33H16.25a1.02,1.02,0,0,0,0,2.03H38.6a1.02,1.02,0,0,0,0-2.03Z" />
        <path d="M38.6,29.46H16.25a1.02,1.02,0,0,0,0,2.03H38.6a1.02,1.02,0,0,0,0-2.03Z" />
        <path d="M28.44,37.59H16.25a1.02,1.02,0,0,0,0,2.03H28.44a1.02,1.02,0,0,0,0-2.03Z" />
      </svg>
      <span class="pw-copied" :class="{ 'pw-copied--show': copied }">Copied!</span>
    </button>
  </div>
</template>

<script>
export default {
  name: "SuperInput",
  props: {
    password: { type: String, default: "" },
    hint: { type: String, default: "" },
  },
  emits: ["refresh"],
  data() {
    return { copied: false, timer: null };
  },
  beforeUnmount() {
    clearTimeout(this.timer);
  },
  methods: {
    async copy() {
      if (!this.password) return;
      let ok = false;
      try {
        await navigator.clipboard.writeText(this.password);
        ok = true;
      } catch (e) {
        // Fallback for non-secure contexts (plain http on a non-localhost host).
        const el = this.$refs.field;
        el.select();
        try {
          ok = document.execCommand("copy");
        } catch (err) {
          ok = false;
        }
        el.setSelectionRange(0, 0);
        el.blur();
      }
      if (!ok) {
        // Leave the text selected so the user can copy it manually.
        this.$refs.field.select();
        return;
      }
      this.copied = true;
      clearTimeout(this.timer);
      this.timer = setTimeout(() => (this.copied = false), 1200);
    },
  },
};
</script>

<style scoped>
.pw-row {
  display: flex;
  align-items: center;
  gap: 16px;
}
.pw-box {
  flex: 1;
  min-width: 0;
  height: 70px;
  display: flex;
  align-items: center;
  padding: 0 12px 0 20px;
  background: #fff;
  border: 2px solid #000;
  border-radius: 15px;
}
.pw-field {
  flex: 1;
  min-width: 0;
  height: 100%;
  padding: 0;
  border: 0;
  outline: 0;
  background: transparent;
  font-size: 30px;
  text-align: center;
  text-overflow: ellipsis;
}
.pw-field--hint {
  font-size: 20px;
  color: #8a8a8a;
}
.icon-btn {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
}
.icon-btn:active:not(:disabled) {
  filter: drop-shadow(1px 2px 1px rgb(110, 109, 109));
  transform: translateY(1px);
}
.icon-btn:disabled {
  opacity: 0.4;
  cursor: default;
}
.pw-refresh:hover svg {
  stroke: #6f6c6c;
}
.pw-copy {
  position: relative;
}
.pw-copied {
  position: absolute;
  top: 100%;
  left: 50%;
  transform: translate(-50%, -4px);
  font-size: 16px;
  white-space: nowrap;
  opacity: 0;
  transition: opacity 0.2s, transform 0.2s;
  pointer-events: none;
}
.pw-copied--show {
  opacity: 1;
  transform: translate(-50%, 2px);
}
@media (max-width: 560px) {
  .pw-row {
    gap: 10px;
  }
  .pw-box {
    height: 58px;
    padding: 0 8px 0 12px;
  }
  .pw-field {
    font-size: 22px;
  }
}
</style>
