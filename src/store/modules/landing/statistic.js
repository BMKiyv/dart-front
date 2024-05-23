import {
  getResearchFiles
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
    inbound_research_iframe_url: 'https://app.powerbi.com/view?r=eyJrIjoiNzJkNWMyN2MtNGMyOS00NWY1LWIxYmMtOTJlOTNhN2ZhMjU4IiwidCI6ImEzZGI2ZWU2LWZkN2EtNDMxMC05NDM3LTZjZDBjMTg0NmFjYiIsImMiOjl9',
  },

  getters: {
    getStatisticType: (state) => (id) => state.pages.find(el => el.id === id).type,

    getStatisticPages: (state) => state.pages,

    getResearchFiles: (state) => state.researchFiles,

    getInboundResearchIframeUrl: (state) => state.inbound_research_iframe_url,
  },

  mutations: {
    SET_RESEARCH_FILES(state, data) {
      state.researchFiles = data;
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
  }
}