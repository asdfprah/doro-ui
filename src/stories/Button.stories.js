import DoroButton from '../components/doro-button.vue'

export default {
  /* 👇 The title prop is optional.
  * See https://storybook.js.org/docs/vue/configure/overview#configure-story-loading
  * to learn how to generate automatic titles
  */
  title: 'DoroButton',
  component: DoroButton,
  argTypes: {
    type:  {
      defaultValue: 'button',
      description: 'Value for the type attribute of the button tag',
      options: ['button', 'type'],
      control: {
        type: 'select',
      }
    },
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
    outline:{
      description: "Indicates the if the button should be outlined",
      control: 'boolean'
    },
    disabled:{
      description: "Indicates the if the button should be disabled",
      control: 'boolean'
    },
  },
};

//👇 We create a “template” of how args map to rendering
const Template = (args) => ({
  components: { DoroButton },
  setup() {
    //👇 The args will now be passed down to the template
    return { args };
  },
  template: '<DoroButton v-bind="args">{{args.slotContent}}</DoroButtond>',
});


//👇 Each story then reuses that template
export const Simple = Template.bind({});
Simple.args = {
  multiple:false,
  slotContent: 'Doro Button'
};
