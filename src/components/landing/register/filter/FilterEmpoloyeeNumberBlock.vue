<template>
  <div class="filter-options__list">
    <div class="filter-content filter-content__wrapper">
      <h4 class="filter-content__title">
        {{ $t('filter.employees_number') }}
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
      sectionLvl_1: 'empoloyee_number',
      from: null,
      to: null,
      empolyees: '',
    };
  },

  watch: {
    empolyees(newVal, oldVal) {
      if (!!!oldVal.length && !!newVal.length) {
        this.$store.commit('SET_COUNTER', {
          field_name: this.filterName,
          counter_name: 'empoloyee_number',
        });
      }
      if (!!!newVal.length && oldVal) {
        this.$store.commit('SET_COUNTER', {
          field_name: this.filterName,
          counter_name: 'empoloyee_number',
          isSet: false,
        });
        this.$store.commit('SET_FILTER', {
          filter: this.filterName,
          name: this.filterName,
          value: null,
        });
      }
    },

    isClear(val) {
      if (val) {
        this.empolyees = '';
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
          this.empolyees = `${this.from}, ${this.to}`;

          this.$store.commit('SET_FILTER', {
            filter: this.filterName,
            name: this.filterName,
            value: `${this.from}, ${this.to}`,
          });
        }
      },
    },
  },
};
</script>
