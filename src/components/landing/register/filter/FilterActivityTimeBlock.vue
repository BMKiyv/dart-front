<template>
  <div class="filter-options__list">
    <div class="filter-content filter-content__wrapper">
      <h4 class="filter-content__title">
        {{ $t('filter.activity_period') }}
      </h4>
      <div class="">
        <SelectField
          v-model="currentPeriod"
          :isDisabled="!availablePeriods"
          :items="!!availablePeriods ? availablePeriods : []"
          valueToReturn="object"
          isObjectType
          :placeholder="$t('main.choose_period')"
        />
      </div>
    </div>
  </div>
</template>

<script>
import { mapGetters } from 'vuex';
import { getDateRangesAgoFromNow } from '@/library/time';
import SelectField from '@/elements/SelectField.vue';
import VueI18n from '@/i18n';
export default {
  components: { SelectField },

  data() {
    return {
      sectionLvl_0: 'activity_time',
      currentPeriod: null,
      availablePeriods: [
        {
          name: VueI18n.t('filter.period_all'),
          period: { from: '1991-01-01', to: 0 },
        },
        {
          name: VueI18n.t('filter.period_one_year'),
          period: { from: 3, to: 1 },
        },
        {
          name: VueI18n.t('filter.period_five_years'),
          period: { from: 5, to: 3 },
        },
        {
          name: VueI18n.t('filter.period_more_five_years'),
          period: { from: '1991-01-01', to: 5 },
        },
      ],
    };
  },

  watch: {
    currentPeriod: {
      handler(val) {
        if (!!val) {
          this.$store.commit('SET_COUNTER', {
            field_name: 'date_of_state_registration',
            counter_name: 'activity_time',
          });
          this.$store.commit('SET_FILTER', {
            filter: null,
            name: 'date_of_state_registration',
            value: `${getDateRangesAgoFromNow(val?.period)?.from}, ${
              getDateRangesAgoFromNow(val?.period)?.to
            }`,
          });
        } else {
          this.$store.commit('SET_COUNTER', {
            field_name: 'date_of_state_registration',
            counter_name: 'activity_time',
            isSet: false,
          });
          this.$store.commit('SET_FILTER', {
            filter: null,
            name: 'date_of_state_registration',
            value: null,
          });
        }
      },
      deep: true,
    },

    isClear(val) {
      if (val) {
        this.currentPeriod = null;
      }
    },
  },

  computed: {
    ...mapGetters(['getClearData']),

    isClear() {
      return (
        this.sectionLvl_0 === this.getClearData ||
        this.getClearData === 'clearAll'
      );
    },
  },
};
</script>
