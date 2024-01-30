<template>
  <ul class="filter-options__list" :data-level="elementLvl + 1">
    <li class="filter-options__list-item filter-options__list_title">
      {{ $t('filter.filters_list') }}
    </li>
    <li
      v-for="item in currentFiltersList"
      :key="item.name"
      :data-name="item.data_name"
      :data-filter="item.filter"
      class="filter-options__list-item filter-options__list_block"
      :class="{
        'filter-options__list_active': name === item.data_name,
        'filter-options__list_has-sublist': !!item.sublist,
        'filter-options__list_disabled':
          !Boolean(item.data_name) && !Boolean(item.sublist),
      }"
    >
      <v-expansion-panels
        accordion
        v-if="!!item.sublist"
        class="filter-options__accordion"
      >
        <v-expansion-panel class="filter-options__accordion-exp-panel">
          <v-expansion-panel-header>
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
            >
              <filter-counter
                v-if="!!getFiltersCounterData[item.name].counter"
                :value="getFiltersCounterData[item.name].counter"
                @clear="clearFilterHandler(item.name)"
              />
            </div>
          </v-expansion-panel-header>
          <v-expansion-panel-content>
            <div
              class="filter-options__list_block filter-options__list-item"
              :class="{
                'filter-options__list_active': name === el.data_name,
                'filter-options__list_disabled': !Boolean(el.data_name),
              }"
              v-for="el in item.sublist"
              :key="el.name"
              :data-name="el.data_name"
              :data-filter="el.filter"
            >
              <div class="options-element">
                <div class="options-element__title">
                  {{ $t(`filter.${el.name}`) }}
                </div>
                <div
                  class="options-element__counter"
                  :class="{
                    'options-element__counter_mobile':
                      getIsTouchDevice &&
                      !!getFiltersCounterData[el.name].counter,
                  }"
                >
                  <filter-counter
                    v-if="!!getFiltersCounterData[el.name].counter"
                    :value="getFiltersCounterData[el.name].counter"
                    @clear="clearFilterHandler(el.name)"
                  />
                </div>
                <div class="options-element__arrow-block" v-if="el.isHasList">
                  <svg-icon name="arrow_grey_right" class="element-arrow" />
                </div>
              </div>
            </div>
          </v-expansion-panel-content>
        </v-expansion-panel>
      </v-expansion-panels>
      <div v-else class="options-element">
        <div class="options-element__checkbox-wrapper" v-if="item.isCheckbox">
          <checkbox
            v-model="selectedList"
            :value="item.name"
            :disabled="!Boolean(item.data_name)"
            class="options-element__checkbox"
          />
        </div>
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
      elementLvl: 2,
      type: 'std_type',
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
