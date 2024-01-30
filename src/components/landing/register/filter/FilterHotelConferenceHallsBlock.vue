<template>
  <div class="filter-options__list">
    <div class="filter-content filter-content__wrapper">
      <h4 class="filter-content__title">
        {{ $t('filter.hotel_conference_halls') }}
      </h4>
      <div class="">
        <h4 class="filter-content__sub-title">
          {{ $t(`filter.${getFiltersName[0]}`) }}:
        </h4>
        <TextField v-model="getNumberRoom" is-integer />
      </div>
      <div>
        <h4 class="filter-content__sub-title mb-2">
          {{ $t(`filter.${getFiltersName[1]}`) }}:
        </h4>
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
      sectionLvl_2: 'hotel_conference_halls',
      number_rooms: '',
      hotel_conference_halls: '',
      from: null,
      to: null,
    };
  },

  watch: {
    number_rooms(newVal, oldVal) {
      if (!!!oldVal.length && !!newVal.length) {
        this.$store.commit('SET_COUNTER', {
          field_name: this.getFiltersName[0],
          counter_name: this.name,
        });
      }
      if (!!!newVal.length && !!oldVal) {
        this.$store.commit('SET_COUNTER', {
          field_name: this.getFiltersName[0],
          counter_name: this.name,
          isSet: false,
        });
        this.$store.commit('SET_FILTER', {
          filter: 'hotel',
          name: this.getFiltersName[0],
          value: null,
        });
      }
    },

    hotel_conference_halls(newVal, oldVal) {
      if (!!!oldVal.length && !!newVal.length) {
        this.$store.commit('SET_COUNTER', {
          field_name: this.getFiltersName[1],
          counter_name: this.name,
        });
      }
      if (!!!newVal.length && !!oldVal) {
        this.$store.commit('SET_COUNTER', {
          field_name: this.getFiltersName[1],
          counter_name: this.name,
          isSet: false,
        });
        this.$store.commit('SET_FILTER', {
          filter: 'hotel',
          name: this.getFiltersName[1],
          value: null,
        });
      }
    },

    isClear(val) {
      if (val) {
        this.number_rooms = '';
        this.hotel_conference_halls = '';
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

    getFiltersName() {
      return this.filterName.split(',');
    },

    getNumberRoom: {
      get() {
        return this.number_rooms;
      },
      set(val) {
        this.number_rooms = val;

        this.$store.commit('SET_FILTER', {
          filter: 'hotel',
          name: this.getFiltersName[0],
          value: !!val ? `${val},${val}` : '',
        });
      },
    },

    getRande: {
      get() {
        return { from: this.from, to: this.to };
      },
      set(val) {
        this.from = val.from;
        this.to = val.to;
        if (!!this.from && !!this.to) {
          this.hotel_conference_halls = `${this.from}-${this.to}`;

          this.$store.commit('SET_FILTER', {
            filter: 'hotel',
            name: this.getFiltersName[1],
            value: `${this.from}-${this.to}`,
          });
        }
      },
    },
  },
};
</script>
