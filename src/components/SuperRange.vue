<template>
  <div class="range">
    <button class="circle-btn" type="button" aria-label="Shorter" :disabled="modelValue <= min" @click="step(-1)">−</button>

    <div class="range-track" :style="{ '--pct': pct }">
      <input
        class="range-input"
        type="range"
        :min="min"
        :max="max"
        step="1"
        :value="modelValue"
        aria-label="Password length"
        @input="$emit('update:modelValue', Number($event.target.value))"
      />
      <output class="range-value">{{ modelValue }}</output>
    </div>

    <button class="circle-btn" type="button" aria-label="Longer" :disabled="modelValue >= max" @click="step(1)">+</button>
  </div>
</template>

<script>
export default {
  name: "SuperRange",
  props: {
    modelValue: { type: Number, required: true },
    min: { type: Number, default: 4 },
    max: { type: Number, default: 64 },
  },
  emits: ["update:modelValue"],
  computed: {
    pct() {
      return (this.modelValue - this.min) / (this.max - this.min);
    },
  },
  methods: {
    step(delta) {
      const next = Math.min(this.max, Math.max(this.min, this.modelValue + delta));
      this.$emit("update:modelValue", next);
    },
  },
};
</script>

<style scoped>
.range {
  --thumb: 44px;
  display: flex;
  align-items: center;
  gap: 8px;
}
.range-track {
  position: relative;
  flex: 1;
  height: var(--thumb);
  display: flex;
  align-items: center;
}
.range-input {
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  height: 8px;
  margin: 0;
  border: 2px solid #000;
  border-radius: 10px;
  background: #fff;
  cursor: pointer;
  outline: none;
}
.range-input::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: var(--thumb);
  height: var(--thumb);
  border: 2px solid #000;
  border-radius: 50%;
  background: #fff;
}
.range-input::-moz-range-thumb {
  width: var(--thumb);
  height: var(--thumb);
  border: 2px solid #000;
  border-radius: 50%;
  background: #fff;
  box-sizing: border-box;
}
.range-input:focus-visible::-webkit-slider-thumb {
  box-shadow: 0 0 0 3px rgba(0, 0, 0, 0.2);
}
/* Number drawn on top of the thumb; position compensates for the thumb width. */
.range-value {
  position: absolute;
  top: 0;
  left: calc(var(--pct) * (100% - var(--thumb)));
  width: var(--thumb);
  height: var(--thumb);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
  pointer-events: none;
  user-select: none;
}
.circle-btn {
  flex: none;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 0 2px;
  border: 2px solid #000;
  border-radius: 50%;
  background: #fff;
  font-size: 22px;
  line-height: 1;
  cursor: pointer;
  user-select: none;
}
.circle-btn:active:not(:disabled) {
  filter: drop-shadow(1px 2px 1px rgb(110, 109, 109));
}
.circle-btn:disabled {
  opacity: 0.4;
  cursor: default;
}
</style>
