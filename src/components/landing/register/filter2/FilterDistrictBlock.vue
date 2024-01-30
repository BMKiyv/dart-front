<template>
  <!-- <div> -->
  <CurrentCheckoxesList
    :filter-name="filterName"
    :name="name"
    :role="role"
    :level="level"
    :currentFiltersList="
      getFilterListOfTerritories(role, 'regions', 'districts')
    "
    :selected-items="getSelectedFiltersByRoleAndNameOfFilter(role, filterName)"
    @set-selected-list="getSelectedList($event)"
    @set-list="setList($event)"
    @hover-block-name="hoverHandler($event)"
  />
  <!-- :currentFilterListId="listId" -->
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
      default: 'district',
    },
    level: {
      type: Number,
      default: 1,
    },
  },
  data() {
    return {
      currFilterList: [],
      listId: 0,
      filterName: 'location_district',
    }
  },

  computed: {
    ...mapGetters([
      'getFilterListOfTerritories',
      'getSelectedFiltersByRoleAndNameOfFilter',
      'getLocationDistricts',
      'getLocationSettlements',
      // 'getDistrictListId',
    ]),
  },
  async created() {
    this.currFilterList = this.getLocationDistricts?.map((el) => {
      return {
        ...el,
        nextBlockName: 'settlement',
        isShow: false,
        isHasList: true,
      }
    })
  },

  watch: {
    getLocationDistricts(val) {
      this.currFilterList = val.map((el) => {
        return {
          ...el,
          nextBlockName: 'settlement',
          isShow: false,
          isHasList: true,
        }
      })
    },
  },
  methods: {
    async setList(item) {
      console.log('item', item.state_id)
      // this.listId = +item.id
      await this.$store.dispatch('getLocationSettlements', {
        district_id: item.id,
      })
    },

    async getSelectedList(selectedDistricts) {
      console.log('selectedDistricts', selectedDistricts.length)

      this.$store.dispatch('updateFiltersByType', {
        selected_list_type: 'districts',
        role: this.role,
        filter_name: this.filterName,
        [this.filterName]: selectedDistricts,
      })
    },

    hoverHandler(block) {
      // console.log('hoverHandler', block)
      this.$emit('hover-block-name', block)
    },
  },
}
</script>

