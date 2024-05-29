<template>
  <div class="statistic__filter-item statistic__info-block">
    <h4 v-if="title" class="title-h6 statistic__info-title">
      {{ title }}
    </h4>
    <div v-if="content" class="statistic__info-tourists-block">
      <h2 class="title-h3 statistic__info-tourists-number">
        {{ content }}
      </h2>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    title: {
      type: String,
      default: '',
    },

    content: {
      type: String,
      default: '',
    },
  }
}
</script>