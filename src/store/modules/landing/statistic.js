import {
  getResearchFiles,
  getHotelsByRegions,
  getTourOperatorsByRegions,
} from '@/api/services/landing';

export default {
  state: {
    pages: [
      {
        id: 'vnutrishniy-turyzm',
        type: 'domestic_tourism',
      },
      {
        id: 'vyiznyy-turyzm',
        type: 'inbound',
      },
      {
        id: 'vyyiznyy-turyzm',
        type: 'outbound',
      },
      {
        id: 'podatkovi-nadkhodzhennya',
        type: 'tax_revenues',
      },
    ],
    researchFiles: [],
    hotelsByRegions: [],
    hotelsTotal: 0,
    tourOperatorsByRegions: [],
    tourOperatorsTotal: 0,
    inbound_research_iframe_url: 'https://app.powerbi.com/view?r=eyJrIjoiNzJkNWMyN2MtNGMyOS00NWY1LWIxYmMtOTJlOTNhN2ZhMjU4IiwidCI6ImEzZGI2ZWU2LWZkN2EtNDMxMC05NDM3LTZjZDBjMTg0NmFjYiIsImMiOjl9',
  },

  getters: {
    getStatisticType: (state) => (id) => state.pages.find(el => el.id === id).type,

    getStatisticPages: (state) => state.pages,

    getResearchFiles: (state) => state.researchFiles,

    getInboundResearchIframeUrl: (state) => state.inbound_research_iframe_url,

    getHotelsByRegions: (state) => state.hotelsByRegions,

    getHotelsTotal: (state) => state.hotelsTotal,

    getTourOperatorsByRegions: (state) => state.tourOperatorsByRegions,

    getTourOperatorsTotal: (state) => state.tourOperatorsTotal,
  },

  mutations: {
    SET_RESEARCH_FILES(state, data) {
      state.researchFiles = data;
    },

    SET_HOTELS_BY_REGIONS(state, data) {
      state.hotelsByRegions = data;
    },

    SET_HOTELS_TOTAL(state, data) {
      state.hotelsTotal = data;
    },

    SET_TOUR_OPERATORS_BY_REGIONS(state, data) {
      state.tourOperatorsByRegions = data;
    },

    SET_TOUR_OPERATORS_TOTAL(state, data) {
      state.tourOperatorsTotal = data;
    },
  },

  actions: {
    async fetchResearchFiles({ commit }, payload) {
      let res;
      try {
        res = await getResearchFiles(payload);

        if (res.status === 200) {
          commit(
            'SET_RESEARCH_FILES',
            res.data.data.researchFiles.items
          );
        }
      } catch (e) {
        console.log(
          '>>> fetchResearchFiles error',
          e.response.data
        );
      }
    },

    async fetchHotelsByRegions({ commit }) {
      let res;

      try {
        res = await getHotelsByRegions();

        if (res.status === 200) {
          commit(
            'SET_HOTELS_BY_REGIONS',
            res.data.data.data.items
          );

          commit(
            'SET_HOTELS_TOTAL',
            res.data.data.data.hotelsTotal
          );
        }
      } catch (e) {
        console.log(
          '>>> fetchHotelsByRegions error',
          e.response.data
        );
      }
    },

    async fetchTourOperatorsByRegions({ commit }) {
      let res;

      try {
        res = await getTourOperatorsByRegions();

        if (res.status === 200) {
          commit(
            'SET_TOUR_OPERATORS_BY_REGIONS',
            res.data.data.data.items
          );

          commit(
            'SET_TOUR_OPERATORS_TOTAL',
            res.data.data.data.tourOperatorsTotal
          );
        }
      } catch (e) {
        console.log(
          '>>> fetchTourOperatorsByRegions error',
          e.response.data
        );
      }
    },
  }
}