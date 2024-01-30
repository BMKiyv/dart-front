<template>
  <div class="filter-options filter-options__wrapper">
    <!-- {{ currentFiltersList }} -->

    <!-- @mouseout="hideSubLists" -->
    <div class="filter-options__container" @mouseover.stop="getCurrentElemet">
      <ul
        :data-level="elementLvl + 1"
        class="filter-options__list"
        :class="{ 'filter-options__list_lvl-3': !!componentLvl3 }"
      >
        <li class="filter-options__list-item filter-options__list_title">
          {{ $t('filter.filters_list') }} {{ getClearData }}
        </li>
        <li
          v-for="item in currentFiltersList"
          :key="item.name"
          :data-name="item.data_name"
          class="filter-options__list-item filter-options__list_block"
          :class="{
            'filter-options__list_active': listNameLvl1 === item.data_name,
          }"
        >
          <div class="options-element">
            <div class="options-element__title">
              {{ $t(`filter.${item.name}`) }}
            </div>
            <div
              class="options-element__counter"
              :class="{
                'options-element__counter_mobile':
                  getIsTouchDevice &&
                  !!getFiltersCounterData[item.name].counter,
              }"
              v-if="!!getFiltersCounterData[item.name].counter"
            >
              <filter-counter
                v-if="!!getFiltersCounterData[item.name].counter"
                :value="getFiltersCounterData[item.name].counter"
                @clear="clearFilterHandler(item.name)"
              />
            </div>
            <div class="options-element__arrow-block">
              <svg-icon name="arrow_grey_right" class="element-arrow" />
            </div>
          </div>
        </li>
      </ul>

      <keep-alive>
        <component
          :is="componentLvl2"
          :name="listNameLvl2.split('-').join('_')"
          :filterName="currentFilterName"
          :class="{ 'filter-options__list_lvl-3': !!componentLvl3 }"
        />
      </keep-alive>
      <keep-alive>
        <component
          :is="componentLvl3"
          :name="listNameLvl3.split('-').join('_')"
          :filterName="currentFilterName"
        />
      </keep-alive>
      <keep-alive>
        <component
          :is="componentLvl4"
          :name="listNameLvl3.split('-').join('_')"
          :filterName="currentFilterName"
        />
      </keep-alive>
    </div>
    <div class="filter-options__control">
      <!-- {{ listNameLvl1 }} - {{ listNameLvl2 }} - {{ listNameLvl3 }} -->
      <div class="filter-options__counter">
        {{ $t('filter.selected_filters.is_select') }}
        <b>{{ getCountersQuantity }}</b>
        {{ $t('filter.selected_filters.filters') }}
      </div>

      <div class="filter-options__btn-wrapper">
        <Button
          medium
          transparent
          class="filter-options__btn"
          @click.native="clearAllFiltersHandler"
        >
          {{ $t('buttons.clear_filter') }}
        </Button>
        <Button
          medium
          :disabled="!isSelectedFilters"
          class="filter-options__btn"
          @click.native="filterHandler"
        >
          {{ $t('buttons.to_filter') }}
        </Button>
      </div>
    </div>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
import FilterAttributes from './FilterAttributes.vue'
import SelectField from '@/elements/SelectField.vue'
import FilterCounter from './FilterCounter.vue'

import FilterStdBlock from './FilterStdBlock.vue'
import FilterRegionalBlock from './FilterRegionalBlock.vue'
import FilterActivityTimeBlock from './FilterActivityTimeBlock.vue'
import FilterStdTypeBlock from './FilterStdTypeBlock.vue'
import FilterHotelsBlock from './FilterHotelsBlock.vue'
import FilterHotelBedsNumberBlock from './FilterHotelBedsNumberBlock.vue'
import FilterHotelNumberRoomsBlock from './FilterHotelNumberRoomsBlock.vue'
import FilterHotelConferenceHallsBlock from './FilterHotelConferenceHallsBlock.vue'
import FilterActivityTypeBlock from './FilterActivityTypeBlock.vue'
import FilterEmpoloyeeNumberBlock from './FilterEmpoloyeeNumberBlock.vue'
import FilterLocationBlock from './FilterLocationBlock.vue'
import FilterKatottgBlock from './FilterKatottgBlock.vue'

export default {
  components: {
    FilterAttributes,
    SelectField,
    FilterCounter,
    FilterStdBlock,
    FilterRegionalBlock,
    FilterActivityTimeBlock,
    FilterStdTypeBlock,
    FilterHotelsBlock,
    FilterHotelBedsNumberBlock,
    FilterHotelNumberRoomsBlock,
    FilterHotelConferenceHallsBlock,
    FilterActivityTypeBlock,
    FilterEmpoloyeeNumberBlock,
    FilterLocationBlock,
    FilterKatottgBlock,
  },
  data() {
    return {
      type: 'main',
      elementLvl: 0,
      listNameLvl1: '',
      listNameLvl2: '',
      listNameLvl3: '',
      currentFilterName: '',
    }
  },

  computed: {
    ...mapGetters([
      'getCurrentFilter',
      'getfiltersData',
      'getFiltersCounterData',
      'getCountersQuantity',
      'getClearData',
      'getIsTouchDevice',
    ]),

    componentLvl2() {
      if (!!this.listNameLvl1?.length) {
        return `filter-${this.listNameLvl1}-block`
      }
    },

    componentLvl3() {
      if (!!this.listNameLvl2?.length) {
        return `filter-${this.listNameLvl2}-block`
      }
    },

    componentLvl4() {
      if (!!this.listNameLvl3?.length) {
        return `filter-${this.listNameLvl3}-block`
      }
    },

    currentFiltersList() {
      return this.getfiltersData[this.type]
    },

    isSelectedFilters() {
      return !!Object.keys(this.getCurrentFilter).length
    },
  },

  methods: {
    getCurrentElemet(e) {
      let el = e.target.closest('.filter-options__list')
      let item = e.target.closest('.filter-options__list_block')

      if (!!el && !!item) {
        let level = el.dataset.level

        this[`listNameLvl${level}`] = !!item.dataset.name
          ? item.dataset.name.split('_').join('-')
          : ''

        if (!!item.dataset.filter) {
          this.currentFilterName = item.dataset.filter
        }

        if (level <= 1) {
          this.listNameLvl2 = ''
          this.listNameLvl3 = ''
        } else {
          this[`listNameLvl${+level + 1}`] = ''
        }

        // console.log('>>> lvl', level);
      }
    },

    hideSubLists(e) {
      let filter = e?.relatedTarget?.closest('.filter-options__container')
      if (!Boolean(filter) && !this.getIsTouchDevice) {
        this.listNameLvl1 = ''
        this.listNameLvl2 = ''
        this.listNameLvl3 = ''
      }
    },

    async filterHandler() {
      await this.$store.commit('SET_TABLE_SORT_DATA', { page: 1 })
      await this.$store.dispatch('getRegistryTableData')
    },

    clearFilterHandler(name) {
      this.$store.dispatch('clearCurrentFilterSection', name)
    },

    async clearAllFiltersHandler() {
      await this.$store.dispatch('clearCurrentFilterSection', 'clearAll')
      await this.$store.dispatch('getRegistryTableData')
    },
  },
}
</script>

