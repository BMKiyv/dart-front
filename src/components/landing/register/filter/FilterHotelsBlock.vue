<template>
  <div class="filter-options__list">
    <div class="filter-content filter-content__wrapper">
      <h4 class="filter-content__title">
        {{ $t('filter.hotel_star_rating') }}
      </h4>
      <star-rating
        v-model="currentRate"
        :active-on-click="true"
        :star-size="18"
        :fixed-points="1"
        :show-rating="true"
        :padding="8"
        :border-width="2"
        border-color="#6B6B6B"
        active-border-color="#FFB33B"
        active-color="#FFB33B"
        inactive-color="#fff"
      />
    </div>
  </div>
</template>

<script>
import { mapGetters } from 'vuex';
import StarRating from 'vue-star-rating';
export default {
  components: {
    StarRating,
  },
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
      sectionLvl_2: 'temporary_accommodation',
      sectionLvl_3: 'hotels',
      hotelRating: 0,
      filter: 'hotel',
    };
  },

  watch: {
    hotelRating(newVal, oldVal) {
      if (!!!oldVal && !!newVal) {
        this.$store.commit('SET_COUNTER', {
          field_name: this.filterName,
          counter_name: this.name,
        });
      } else if (!!!newVal && !!oldVal) {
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
        this.hotelRating = 0;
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
        this.getClearData === this.sectionLvl_3 ||
        this.getClearData === 'clearAll'
      );
    },

    currentRate: {
      get() {
        return this.hotelRating;
      },
      set(val) {
        this.hotelRating = val;
        this.$store.commit('SET_FILTER', {
          filter: 'hotel',
          name: this.filterName,
          value: `${val},${val}`,
        });
      },
    },
  },
};
</script>
