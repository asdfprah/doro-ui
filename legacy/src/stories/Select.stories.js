import DoroSelect from '../components/doro-select.vue'

export default {
  /* 👇 The title prop is optional.
  * See https://storybook.js.org/docs/vue/configure/overview#configure-story-loading
  * to learn how to generate automatic titles
  */
  title: 'DoroSelect',
  component: DoroSelect,
  argTypes: {
    size: {
      options: ['sm', 'md', 'lg'],
      control:  'select',
      defaultValue: 'md',
      description: 'Size of the button',
    },
    variation: {
      options: ['primary', 'accent1', 'accent2', "gray", "light", "green","red","custom"],
      control: 'select',
      defaultValue: 'primary',
      description: 'Preset of styles for the button. Use custom to define the style using CSS classes',
    },
    multiple:{
      description: "Indicates the if the select should accept multiple values",
      control: 'boolean'
    },
    disabled:{
      description: "Indicates the if the select should be disabled",
      control: 'boolean'
    },
  },
};

//👇 We create a “template” of how args map to rendering
const Template = (args) => ({
  components: { DoroSelect },
  computed:{value(){return JSON.stringify(this.selectValue)}},
  setup() {
    const options = [{label: "Uno",  value:1},{label: "Dos",  value:2},{label: "Tres",  value:3}]
    //👇 The args will now be passed down to the template
    return { args , options };
  },
  data(){
    return {selectValue:null}
  },
  template: '<div class="d-flex flex-column"><DoroSelect v-bind="args" v-model="selectValue" :options="options">{{args.slotContent}}</DoroSelect><code class="mt-100">{{value}}</code></div>',
});


//👇 Each story then reuses that template
export const Simple = Template.bind({});
Simple.args = {
  multiple: false,
  disabled: false
};

export const Multiple = Template.bind({});
Multiple.args = {
  multiple: true,
  disabled: false
};
