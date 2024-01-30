<template>
  <!-- <div style="width: 100%"> -->
  <!-- getCurrentFilterListyByName >> -->
  <!-- {{ getSelectedFiltersByRoleAndNameOfFilter(role, filterName) }} -->
  <!-- <br /> -->
  <!-- <br /> -->
  <!-- {{ getSelectedFiltersByRoleAndNameOfFilter(role, 'location_district') }} -->
  <CurrentCheckoxesList
    :filter-name="filterName"
    :role="role"
    :name="name"
    :level="level"
    :currentFilterListId="listId"
    :currentFiltersList="getFilterListOfTerritories(role, 'regions', 'settlements')"
    :selected-items="getSelectedFiltersByRoleAndNameOfFilter(role, filterName)"
    @set-selected-list="getSelectedList($event)"
  />
  <!-- </div> -->
</template>

<script>
import { mapGetters } from 'vuex'
import CurrentCheckoxesList from './CurrentCheckoxesList.vue'
export default {
  components: { CurrentCheckoxesList },

  props: {
    role: {
      type: String,
      default: '',
    },
    name: {
      type: String,
      default: 'settlement',
    },
    level: {
      type: Number,
      default: 1,
    },
  },
  data() {
    return {
      currFilterList: [],
      listId: null,
      filterName: 'location_settlement',
    }
  },
  computed: {
    ...mapGetters([
      'getSelectedFiltersByRoleAndNameOfFilter',
      'getFilterListOfTerritories',
      'getCurrentFilterListyByName',
    ]),
  },

  created() {},

  methods: {
    async getSelectedList(selectedSettlements) {
      console.log('selectedSettlements', selectedSettlements)

      // let count = this.countSettlementsInDistrict()

      // console.log('count', count)

      this.$store.dispatch('updateFiltersByType', {
        selected_list_type: 'settlements',
        role: this.role,
        filter_name: this.filterName,
        [this.filterName]: selectedSettlements,
      })
    },

    // countSettlementsInDistrict() {
    //   let count = 0

    //   for (const settlement of this.getSelectedFiltersByRoleAndNameOfFilter(
    //     this.role,
    //     this.filterName
    //   )) {
    //     if (
    //       settlement.district_id ===
    //       this.getSelectedFiltersByRoleAndNameOfFilter(
    //         this.role,
    //         'location_district'
    //       )
    //     ) {
    //       count++
    //     }
    //   }

    //   return count
    // },
  },
}
</script>

