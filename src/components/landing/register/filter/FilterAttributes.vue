<template>
  <div class="filter__attributes">
    <span class="counter" v-if="chooseOptionQuantity > 0">{{
      chooseOptionQuantity
    }}</span>
    <svg-icon v-if="active" name="arrow_black_left" class="filter__arrow" />
    <svg-icon v-else name="arrow_grey_right" class="filter__arrow" />
  </div>
</template>

<script>
export default {
  props: {
    active: {
      type: Boolean,
    },
    chooseOptionQuantity: {
      type: Number,
    },
  },
};
</script>
