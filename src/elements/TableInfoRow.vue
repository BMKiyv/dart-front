<template>
  <ul :style="computedGrid" class="table__content">
    <li
      :class="{
        'item__content-main': item.level == 'main',
        'item__content-sub': item.level == 'sub',
        'item__content-sub-sub': item.level == 'subsub',
      }"
      class="item__content-title"
    >
      {{ item.title }}
    </li>
    <li
      :class="{
        'item__content-bold': item.level == 'main',
      }"
      class="item__content"
    >
      {{ sumValue() }}
    </li>
    <li
      v-for="(value, id) in item.values"
      :key="id"
      :class="{
        'item__content-bold': item.level == 'main',
      }"
      class="item__content"
    >
      <div v-if="!item.rowsToSum">
        <input v-model="item.values[id]" type="text" @input="changeValue()" />
      </div>
      <div v-else>{{ item.values[id] }}</div>
    </li>
  </ul>
</template>

<script>
export default {
  props: {
    item: {
      type: Object,
      require,
    },
    rowNumber: {
      type: Number,
      require,
    },
  },
  data() {
    return {};
  },
  computed: {
    computedGrid() {
      let grid = `grid-template-columns: 40% repeat(${
        this.item.values.length + 1
      }, minmax(0, 1fr))`;
      return grid;
    },
  },
  methods: {
    cleanedValue(val) {
      return val ? val : '';
    },
    changeValue() {
      this.$store.dispatch('changingValueTable');
      this.$forceUpdate();
    },
    sumValue() {
      let sumValue = this.item.values.reduce(
        (a, b) => parseInt(a) + parseInt(b),
        0
      );
      return sumValue ? sumValue : '';
    },
  },
};
</script>

<style lang="sass" scoped>
.table__content
  display: grid
  // grid-template-columns: 40% 20% 20% 20%
  grid-gap: 1px
  background-color: #E4F0FF

.item__content
  padding: 21px 0
  background-color: white
  width: 100%
  height: 100%
  text-align: center
  border-right: 1px solid #F2F8FF

.item__content-title
  padding: 21px 0
  background-color: white
  width: 100%
  height: 100%
  text-align: left

.item__content-main
  font-weight: 700
  padding-left: 20px
  color: #232323

.item__content-sub
  font-weight: 500
  padding-left: 40px
  color: #232323

.item__content-sub-sub
  font-weight: 500
  padding-left: 60px
  color: #232323
  &::before
    content: "- "

.item__content-bold
  font-weight: 700
</style>
