<template>
  <div class="filter-options__list">
    <div class="filter-content filter-content__wrapper">
      <h4 class="filter-content__title">
        {{ $t('filter.hotel_beds_number') }}
      </h4>
      <div class="">
        <RangeField v-model="getRande" />
      </div>
    </div>
  </div>
</template>

<script>
import { mapGetters } from 'vuex';
import RangeField from '@/elements/RangeField.vue';
export default {
  components: { RangeField },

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
      sectionLvl_1: 'std_type',
      sectionLvl_2: 'hotel_beds_number',
      from: null,
      to: null,
      hotel_beds_number: '',
    };
  },

  watch: {
    hotel_beds_number(newVal, oldVal) {
      if (!!!oldVal.length && !!newVal.length) {
        this.$store.commit('SET_COUNTER', {
          field_name: this.filterName,
          counter_name: this.name,
        });
      }
      if (!!!newVal.length && !!oldVal) {
        this.$store.commit('SET_COUNTER', {
          field_name: this.filterName,
          counter_name: this.name,
          isSet: false,
        });
        this.$store.commit('SET_FILTER', {
          filter: 'hotel',
          name: this.filterName,
          value: null,
        });
      }
    },

    isClear(val) {
      if (val) {
        this.hotel_beds_number = '';
        this.from = null;
        this.to = null;
      }
    },
  },

  computed: {
    ...mapGetters(['getClearData']),

    isClear() {
      return (
        this.getClearData === this.sectionLvl_0 ||
        this.getClearData === this.sectionLvl_1 ||
        this.getClearData === this.sectionLvl_2 ||
        this.getClearData === 'clearAll'
      );
    },

    getRande: {
      get() {
        return { from: this.from, to: this.to };
      },
      set(val) {
        this.from = val.from;
        this.to = val.to;
        if (!!this.from && !!this.to) {
          this.hotel_beds_number = `${this.from}, ${this.to}`;

          this.$store.commit('SET_FILTER', {
            filter: 'hotel',
            name: this.filterName,
            value: `${this.from}, ${this.to}`,
          });
        }
      },
    },
  },
};
</script>
