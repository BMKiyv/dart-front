<template>
  <ul class="filter-options__list" :data-level="elementLvl + 1">
    <li class="filter-options__list-item filter-options__list_title">
      {{ $t('filter.filters_list') }}
    </li>
    <li
      v-for="item in currentFiltersList"
      :key="item.name"
      :data-name="item.data_name"
      :data-filter="item.filter_name"
      class="filter-options__list-item filter-options__list_block"
      :class="{
        'filter-options__list_active': name === item.data_name,
        'filter-options__list_disabled': !Boolean(item.data_name),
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
              getIsTouchDevice && !!getFiltersCounterData[item.name].counter,
          }"
        >
          <filter-counter
            v-if="!!getFiltersCounterData[item.name].counter"
            :value="getFiltersCounterData[item.name].counter"
            @clear="clearFilterHandler(item.name)"
          />
        </div>
        <div class="options-element__arrow-block" v-if="item.isHasList">
          <svg-icon name="arrow_grey_right" class="element-arrow" />
        </div>
      </div>
    </li>
  </ul>
</template>

<script>
import { mapGetters } from 'vuex';
import FilterCounter from './FilterCounter.vue';
export default {
  components: { FilterCounter },

  props: {
    name: {
      type: String,
      default: '',
    },
  },
  data() {
    return {
      elementLvl: 1,
      type: 'regional',
      selectedList: [],
    };
  },

  computed: {
    ...mapGetters([
      'getfiltersData',
      'getFiltersCounterData',
      'getIsTouchDevice',
    ]),

    currentFiltersList() {
      return this.getfiltersData[this.type];
    },
  },

  methods: {
    clearFilterHandler(name) {
      this.$store.dispatch('clearCurrentFilterSection', name);
    },
  },
};
</script>
