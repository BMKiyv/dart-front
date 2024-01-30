<template>
  <div class="filter-options__list">
    <div class="filter-content filter-content__wrapper">
      <h4 class="filter-content__title">
        {{ $t('filter.katottg') }}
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
          :isDisabled="!!!state"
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
          :isDisabled="!districts"
          :items="!!getLocationSettlements ? getLocationSettlements : []"
          titleKey="katottg"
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
      sectionLvl_1: 'katottg',
      state: null,
      districts: null,
      settlement: null,
    };
  },

  created() {
    this.$store.dispatch('getLocationState');
  },

  watch: {
    state: {
      handler(val) {
        this.$store.dispatch('getLocationDistricts', val?.id);
      },
      deep: true,
    },
    districts: {
      handler(val) {
        this.$store.dispatch('getLocationSettlements', val?.id);
      },
      deep: true,
    },

    settlement: {
      handler(newVal, oldVal) {
        if (!oldVal && !!newVal) {
          this.$store.commit('SET_COUNTER', {
            field_name: 'location_katottg',
            counter_name: this.filterName,
          });
          this.$store.commit('SET_FILTER', {
            filter: null,
            name: 'location_katottg',
            value: newVal?.katottg,
          });
        }
        if (oldVal && !!!newVal) {
          // if(this.isClear)
          this.$store.commit('SET_COUNTER', {
            field_name: 'location_katottg',
            counter_name: this.filterName,
            isSet: false,
          });
          this.$store.commit('SET_FILTER', {
            filter: null,
            name: 'location_katottg',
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

    isEnabledSettlement() {
      return (
        !!this.districts &&
        !!this.state &&
        !!this.getLocationSettlements?.length
      );
    },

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
