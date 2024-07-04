import {
  getTableOfCategorizationsHotel,
  getIsHotelRequestsTableExistsDraft,
  existingCategorizationInCurrentPeriod,
  addCategorizationRequestDraft,
  getCategorizationFormStructure,
  getCategorizationHotel,
  deleteCategorizationRequest,
} from '@/api/services/certification_agency.js';
import router from '@/router';
import VueI18n from '@/i18n';

export default {
  state: {
    tableOfCategorizationsHotelsCA: [],
    categorizationFormStructureCA: [],
    categorizationFormStateCA: [],
    hotelRequestTableExistsDraftCA: false,
    existingCategorizationCA: false,
  },

  getters: {
    getTableOfCategorizationsHotelCA: (state) => state.tableOfCategorizationsHotelsCA,
    getCategorizationHotelCA: (state) => state.categorizationFormStateCA,
  },

  mutations: {
    SET_CATEGORIZATION_TABLE_CA(state, data) {
      state.tableOfCategorizationsHotelsCA = data;
    },

    SET_HOTEL_REQUEST_TABLE_EXISTS_DRAFT_CA(state, value) {
      state.hotelRequestTableExistsDraftCA = value;
    },

    SET_EXISTING_CATEGORISATION_CA(state, value) {
      state.existingCategorizationCA = value;
    },

    SET_CATEGORIZATION_FORM_STATE_CA(state, data) {
      state.categorizationFormStateCA = data;
    },
  },

  actions: {
    async getTableOfCategorizationsHotelCA({ commit, getters, dispatch }) {
      try {
        let res;

        res = await getTableOfCategorizationsHotel(getters.getTableSortData);
        if (res.status === 200) {
          dispatch('getIsHotelRequestsTableExistsDraftCA');
          dispatch('checkExistingCategorizationInCurrentPeriodCA');
          commit('SET_CATEGORIZATION_TABLE_CA', res.data.data);
          commit('SET_CURRENT_PAGE', res.data.data.table.current_page);
          commit('SET_LAST_PAGE', res.data.data.table.last_page);
        }
      } catch (e) {
        console.log(
          '>>> error getTableOfCategorizationsHotelCA',
          e.response.data.error
        );
      }
    },

    async getIsHotelRequestsTableExistsDraftCA({ commit }) {
      let res;
      try {
        res = await getIsHotelRequestsTableExistsDraft();
        if (res.status === 200) {
          commit(
            'SET_HOTEL_REQUEST_TABLE_EXISTS_DRAFT',
            res.data.data.exists_draft
          );
        }
      } catch (e) {
        console.log('>>>> getIsHotelRequestsTableExistsDraftCA error', e);
      }
    },

    async checkExistingCategorizationInCurrentPeriodCA({ commit }) {
      let res;
      try {
        res = await existingCategorizationInCurrentPeriod();
        if (res.status === 200) {
          commit(
            'SET_EXISTING_CATEGORISATION_CA',
            res.data.data.is_created_application_in_current_period
          );
        }
      } catch (e) {
        console.log('>>>> checkExistingCategorizationInCurrentPeriodCA error', e);
      }
    },

    async addCategorizationRequestDraftCA({ commit }, data) {
      let res;
      try {
        res = await addCategorizationRequestDraft(data);
        commit('SHOW_NOTIFICATION', true);
        commit('GET_RESPONSE_MESSAGE', VueI18n.t('notification.data_is_saved'));
        router.push({ name: 'certificate_agency_hotel_categorizations-list' });
      } catch (e) {
        commit('SHOW_NOTIFICATION', true);
        commit('GET_RESPONSE_MESSAGE', e.response.data.message);
        commit('GET_IS_ERROR', true);
      }
    },

    async getCategorizationHotelCA({ commit }, data) {
      let res;
      try {
        res = await getCategorizationHotel(data);
        commit(
          'SET_CATEGORIZATION_FORM_STATE_CA',
          res.data.data.categorization_application
        );
      } catch (e) {
        console.log('>>> getCategorizationHotelCA error', e);
      }
    },

    async deleteCategorizationCA({ commit, dispatch }, uuid) {
      let res;
      let data = { categorization_application_uuid: uuid };
      try {
        res = await deleteCategorizationRequest(data);
        if (res.status === 200) {
          dispatch('getTableOfCategorizationsHotelCA');
          commit('SHOW_NOTIFICATION', true);
          commit(
            'GET_RESPONSE_MESSAGE',
            VueI18n.t('notification.draft_deleted')
          );
        }
      } catch (e) {
        console.log('>>>> deleteCategorizationCA error', e);
        commit('SHOW_NOTIFICATION', true);
        commit('GET_RESPONSE_MESSAGE', e.response);
        commit('GET_IS_ERROR', true);
      }
    },

  }
}
