<template>
  <div class="filter-options__list">
    <div class="filter-content filter-content__wrapper">
      <h4 class="filter-content__title">
        {{ $t('filter.location') }}
      </h4>
      <div class="mb-6">
        <SelectField
          v-model="state"
          :isDisabled="!!!getLocationStates"
          :items="!!getLocationStates ? getLocationStates : []"
          titleKey="public_name"
          valueToReturn="object"
          isObjectType
          :placeholder="$t('main.choose_region')"
        />
      </div>
      <div class="mb-6">
        <SelectField
          v-model="districts"
          :isDisabled="!!!getLocationDistricts"
          :items="!!getLocationDistricts ? getLocationDistricts : []"
          titleKey="public_name"
          valueToReturn="object"
          isObjectType
          :placeholder="$t('main.choose_district')"
        />
      </div>
      <div class="mb-6">
        <SelectField
          v-model="settlement"
          :isDisabled="!!!getLocationSettlements"
          :items="!!getLocationSettlements ? getLocationSettlements : []"
          titleKey="public_name"
          valueToReturn="object"
          isObjectType
          :placeholder="$t('main.choose_settlement')"
        />
      </div>
    </div>
  </div>
</template>

<script>
import { mapGetters } from 'vuex';
import SelectField from '@/elements/SelectField.vue';
export default {
  components: { SelectField },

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
      sectionLvl_0: 'regional',
      sectionLvl_1: 'location',
      state: null,
      districts: null,
      settlement: null,
    };
  },

  created() {
    this.$store.dispatch('getLocationState');
    this.$store.dispatch('getLocationDistricts');
    this.$store.dispatch('getLocationSettlements');
  },

  watch: {
    state: {
      handler(newVal, oldVal) {
        this.$store.dispatch('getLocationDistricts', newVal?.id);
        if (!oldVal && !!newVal) {
          this.$store.commit('SET_COUNTER', {
            field_name: 'location_state',
            counter_name: this.filterName,
          });
          this.$store.commit('SET_FILTER', {
            filter: null,
            name: 'location_state',
            value: newVal?.id,
          });
        }
        if (oldVal && !!!newVal) {
          this.$store.commit('SET_COUNTER', {
            field_name: 'location_state',
            counter_name: this.filterName,
            isSet: false,
          });
          this.$store.commit('SET_FILTER', {
            filter: null,
            name: 'location_state',
            value: null,
          });
        }

        this.districts = null;
        this.settlement = null;
      },
      deep: true,
    },
    districts: {
      handler(newVal, oldVal) {
        this.$store.dispatch('getLocationSettlements', newVal?.id);
        if (!oldVal && !!newVal) {
          this.$store.commit('SET_COUNTER', {
            field_name: 'location_district',
            counter_name: this.filterName,
          });
          this.$store.commit('SET_FILTER', {
            filter: null,
            name: 'location_district',
            value: newVal?.id,
          });
        }
        if (oldVal && !!!newVal) {
          this.$store.commit('SET_COUNTER', {
            field_name: 'location_district',
            counter_name: this.filterName,
            isSet: false,
          });
          this.$store.commit('SET_FILTER', {
            filter: null,
            name: 'location_district',
            value: null,
          });
        }

        this.settlement = null;
      },
      deep: true,
    },
    settlement: {
      handler(newVal, oldVal) {
        if (!oldVal && !!newVal) {
          this.$store.commit('SET_COUNTER', {
            field_name: 'location_settlement',
            counter_name: this.filterName,
          });
          this.$store.commit('SET_FILTER', {
            filter: null,
            name: 'location_settlement',
            value: newVal?.id,
          });
        }
        if (oldVal && !!!newVal) {
          this.$store.commit('SET_COUNTER', {
            field_name: 'location_settlement',
            counter_name: this.filterName,
            isSet: false,
          });
          this.$store.commit('SET_FILTER', {
            filter: null,
            name: 'location_settlement',
            value: null,
          });
        }
      },
      deep: true,
    },

    isClear(val) {
      if (val) {
        this.state = null;
        this.districts = null;
        this.settlement = null;
      }
    },
  },

  computed: {
    ...mapGetters([
      'getLocationStates',
      'getLocationDistricts',
      'getLocationSettlements',
      'getClearData',
    ]),

    isClear() {
      return (
        this.getClearData === this.sectionLvl_0 ||
        this.getClearData === this.sectionLvl_1 ||
        this.getClearData === 'clearAll'
      );
    },
  },

  methods: {},
};
</script>
