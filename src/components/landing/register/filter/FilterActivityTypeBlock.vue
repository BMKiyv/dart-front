<template>
  <ul class="filter-options__list" :data-level="elementLvl + 1">
    <li class="filter-options__list-item filter-options__list_title">
      {{ $t('filter.filters_list') }}
    </li>

    <li
      v-for="item in currentFiltersList"
      :key="item.name"
      :data-filter="item.name"
      class="filter-options__list-item filter-options__list_block"
      :class="{ 'filter-options__list_active': name === item.name }"
    >
      <div class="options-element">
        <div class="options-element__checkbox-wrapper">
          <checkbox
            v-model="checkedItems"
            :value="item.name"
            class="options-element__checkbox"
          />
        </div>
        <div class="options-element__title">
          {{ $t(`filter.${item.name}`) }}
        </div>
      </div>
    </li>
  </ul>
</template>

<script>
import { mapGetters } from 'vuex'
export default {
  props: {
    name: {
      type: String,
      default: '',
    },
    filterName: {
      type: String,
      default: '',
    },
  },
  data() {
    return {
      sectionLvl_0: 'std',
      sectionLvl_1: 'activity_type',
      elementLvl: 2,
      type: 'activity_type',
      selectedList: [],
    }
  },

  watch: {
    isClear(val) {
      if (val) {
        this.selectedList.map((el) => {
          this.$store.commit('SET_COUNTER', {
            field_name: el,
            counter_name: this.currentFilterName,
            isSet: false,
          })
        })
        this.$store.commit('SET_FILTER', {
          filter: 'tour_operator',
          name: this.currentFilterName,
          value: null,
        })
        this.selectedList.splice(0)
      }
    },
  },

  computed: {
    ...mapGetters(['getfiltersData', 'getClearData']),

    isClear() {
      return (
        this.getClearData === this.sectionLvl_0 ||
        this.getClearData === this.sectionLvl_1 ||
        this.getClearData === 'clearAll'
      )
    },

    checkedItems: {
      get() {
        return this.selectedList
      },
      set(val) {
        this.selectedList = [...val]

        this.$store.commit('SET_FILTER', {
          filter: 'tour_operator',
          name: this.currentFilterName,
          value: this.selectedList.join(','),
        })

        this.$store.commit('SET_COUNTER', {
          field_name: this.filterName,
          counter_name: this.currentFilterName,
          isSet: val.includes(this.filterName),
        })

        if (!!!val.length) {
          this.$store.commit('SET_FILTER', {
            filter: 'tour_operator',
            name: null,
            value: null,
          })
        }
      },
    },

    currentFiltersList() {
      return this.getfiltersData[this.type].filters
    },

    currentFilterName() {
      return this.getfiltersData[this.type].filter_name
    },
  },

  methods: {},
}
</script>

