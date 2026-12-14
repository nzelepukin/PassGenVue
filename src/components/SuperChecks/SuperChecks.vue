<template>
  <div class="checks">
    <label v-for="group in groups" :key="group.id" class="check" :title="group.chars">
      <input
        class="check-box"
        type="checkbox"
        :checked="group.enabled"
        @change="$emit('toggle', group.id, $event.target.checked)"
      />
      <span class="check-label">{{ group.label || "…" }}</span>
    </label>
  </div>
</template>

<script>
export default {
  name: "SuperChecks",
  props: {
    groups: { type: Array, required: true },
  },
  emits: ["toggle"],
};
</script>

<style scoped>
.checks {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 14px 36px;
}
.check {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  user-select: none;
}
.check-box {
  -webkit-appearance: none;
  appearance: none;
  flex: none;
  width: 40px;
  height: 40px;
  margin: 0;
  border: 2px solid #000;
  border-radius: 15px;
  background: #fff;
  box-shadow: inset 4px 4px 4px rgba(0, 0, 0, 0.25);
  cursor: pointer;
}
.check-box:checked {
  background: #fff url(img/check.svg) center / 40px 40px no-repeat;
}
.check-box:focus-visible {
  outline: 3px solid rgba(0, 0, 0, 0.3);
  outline-offset: 2px;
}
.check-label {
  font-size: 25px;
  line-height: 1;
  max-width: 140px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
