<template>
  <div class="table__container">
    <ul :style="computedGrid" class="table__header">
      <li
        v-for="headerItem in tableReportHeaders[tableName].titles"
        :key="headerItem.title"
        :class="{
          'item__header-no-subtitle': !headerItem.hasSubtitle,
          'item__header-has-subtitle': headerItem.hasSubtitle,
          'item__header-is-subtitle': headerItem.isSubtitle,
        }"
        class="item__header"
      >
        {{ headerItem.title }}
      </li>
    </ul>
    <TableInfoRow
      v-for="rowNumber in tableReportHeaders[tableName].rows"
      :key="rowNumber"
      :rowNumber="rowNumber"
      :item="getTableReportData[rowNumber]"
    />
  </div>
</template>

<script>
// import TableInfoRow from '@/elements/TableInfoRow.vue';
// import tableReportHeaders from '@/api/TableReportHeaders.json';
import { mapGetters } from 'vuex';

export default {
  components: {
    // TableInfoRow,
  },
  props: {
    tableName: { type: String, default: 'table_1' },
  },
  data() {
    return {
      tableReportHeaders,
    };
  },
  computed: {
    ...mapGetters(['getTableReportData']),
    computedGrid() {
      let columnsArray = tableReportHeaders[this.tableName].titles.filter(
        function (el) {
          return el.hasSubtitle === false;
        }
      );
      let grid = `grid-template-columns: 40% repeat(${
        columnsArray.length - 1
      }, minmax(0, 1fr))`;
      return grid;
    },
  },
  methods: {
    // rowData(id) {
    //   let rowData = this.tableData.content[id];
    //   return rowData;
    // },
  },
};
</script>

<style lang="sass" scoped>
.table__container
  box-sizing: border-box
  margin-bottom: 80px

.table__header
  display: grid
  // grid-template-columns: 40% repeat(4, 20%)
  grid-template-rows: 50% 50%
  font-weight: 700
  align-items: center
  justify-items: center
  // border: 1px solid black
  grid-gap: 1px
  background-color: #E4F0FF

.item__header
  padding: 21px 10px
  background-color: #F2F8FF
  width: 100%
  height: 100%
  text-align: center

.item__header-no-subtitle
  grid-row: 1 / 3

.item__header-has-subtitle
  grid-row: 1 / 2
  grid-column: 3 / -1

.item__header-is-subtitle
  grid-row: 2 / 3
</style>
