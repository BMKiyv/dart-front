<template>
  <div class="add-key add-key__wrapper">
    <h4 class="title-h4 add-key__title">
      {{ $t('profile.electronic_key') }}
    </h4>
    <div class="add-key__items-wrapper">
      <Button
        v-for="tab in keysTypes"
        :key="tab.id"
        :iconName="tab.icon"
        :white="selectedKeyType.id === tab.id"
        @click.native="selectKeyType(tab)"
        class="add-key__item"
      >
        {{ $t(`modals.${tab.title}`) }}
      </Button>
    </div>
    <div class="add-key__items-wrapper">
      <SelectField
        :items="CAsData"
        isObjectType
        titleKey="issuerCName"
        class="add-key__item"
        @select-value="setSelectedValue"
      />
      <!-- v-model="selected" -->
      <text-field
        v-model="keyPass"
        placeholder="Введите пароль"
        :isPassword="true"
        type="password"
        class="add-key__item"
      />
    </div>
    <div class="files_upload__drop_zone__wrapper">
      <label
        for="pkFile"
        class="signature-form__key-file-label"
        :class="{
          'upload-success': !!getKeyFileData,
          disabled: disabledFileUpload,
        }"
      >
        <!-- disabled: disabledFileUpload, -->
        <!-- 'upload-error': errorKeyFile, -->
        <!-- <template v-if="!keyFile || errorKeyFile">
          <svg-icon name="key" />
          <span class="signature-form__key-file-caption">
            {{ $t('main.choose_file') }}
          </span>
        </template> -->
        <div v-if="!!getKeyFileData" class="signature-form__key-file-info">
          <span class="signature-form__key-file-info-left">
            <svg-icon name="certificate" />
            <span class="signature-form__key-file-name">
              {{ keyFileName }}
            </span>
          </span>
          <span class="signature-form__key-file-info-right">
            <span
              class="signature-form__delete-file-btn"
              @click.prevent="deleteKeyFile"
            >
              <svg-icon name="cross" />
            </span>
          </span>
        </div>
      </label>
      <input
        id="pkFile"
        ref="signature_key"
        class="signature-form__key-file-input"
        accept=".dat,.pfx,.pk8,.zs2,.jks"
        type="file"
        name="signature-key"
        @change="changeUploadFile2"
      />
      <!-- :disabled="keyFile || disabledFileUpload" -->
      <!-- <div v-if="errorKeyFile" class="signature-form__key-file-error">
        <div>{{ $t('main.empty_file_key') }}</div>
      </div> -->
    </div>
    <div class="signature-form__add-key-btn">
      <!-- <FileUpload /> -->
      <Button
        white
        class="centered btn-config"
        :disabled="!isInitEuSign"
        @click.native="readPrivateKeyHandler"
      >
        <template v-if="isInitEuSign">
          <svg-icon name="create-report" />
          {{ $t('main.add_key_btn') }}
        </template>
        <template v-else> Зачекайте... </template>
      </Button>
    </div>
    <!-- <div class="files_upload__label">
        <div class="files_upload__label_text">
          {{ $t(`main.info`) }}
        </div>
        <div class="files_upload__label_icon">
          <svg-icon name="info_questions" />
        </div>
      </div>
      <div class="files_upload__drop_zone">
        <div class="drope_zone__icon">
          <svg-icon name="upload_small_black" />
        </div>
        <div class="drope_zone__text">
          {{ $t('profile.drag_key') }}
        </div> -->
    <!-- <div class="drope_zone__icon arrow_upload">
          <svg-icon name="arrow_upload" />
        </div> -->
  </div>
</template>

<script>
import { mapGetters } from 'vuex';
import euSignController from '@/mixins/euSign/euSignController';
import SelectField from '@/elements/SelectField.vue';
// import FileUpload from '@/elements/FileUpload.vue';
export default {
  components: {
    SelectField,
    // FileUpload
  },

  mixins: [euSignController],

  data() {
    return {
      selected: '',
    };
  },

  mounted() {
    this.setLibraryType();
  },

  computed: {
    ...mapGetters([
      'getKeyFileData',
      'getSelectedACSKForTypeFile',
      'getKeyPassword',
      'isInitEuSign',
    ]),
    keyPass: {
      get() {
        return this.getKeyPassword;
      },
      set(val) {
        this.$store.commit('SET_KEY_PASSWORD', val);
      },
    },
  },

  methods: {
    setSelectedValue(val) {
      this.$store.commit('SET_SELECTED_ACSK_TYPE', val);
    },
    changeUploadFile2() {
      console.log('>>> click');
      if (!!this.getKeyFileData) {
        this.$refs.signature_key.value = null;
        this.$store.commit('SET_KEY_FILE_DATA', null);
      } else {
        this.$store.commit(
          'SET_KEY_FILE_DATA',
          this.$refs.signature_key.files[0]
        );
      }
    },
    readKeyHandler() {
      this.isInitEuSign && this.readPrivateKeyHandler;
    },

    async getSign() {
      await this.signDataByKey();
      const sign =
        this.selectedKeyType.type === 'file-key'
          ? this.fileSign
          : this.hardwareSign;

      console.log('report-sign', sign);
    },
  },
};
</script>

<style lang="sass" scoped>
.add-key__title
  margin-bottom: 6rem

.add-key__items-wrapper
  display: flex
  justify-content: flex-start
  margin-bottom: 6rem

.add-key__item
  margin-right: 40px
  &:last-child
    margin: 0
  ::v-deep
    .btn__icon
      max-width: 17px
      max-height: 17px
</style>
