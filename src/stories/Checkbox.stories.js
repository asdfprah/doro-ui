import { ref } from 'vue';
import DoroCheckbox from '../components/doro-checkbox.vue'

export default {
    title: 'DoroCheckbox',
    component:{ DoroCheckbox },
    argsTypes:{
        modelValue:{
            control: 'boolean',
            description: "Current value of the checkbox"
        },
        disabled:{
            control: 'boolean',
            description: "Indicates if the checkbox is enabled or not"
        },
        label:{
            description: "Label text for the checkbox"
        },
        variation: {
          options: ['primary', 'accent1', 'accent2', "gray", "light", "green","red","custom"],
          control: 'select',
          defaultValue: 'primary',
          description: 'Preset of styles for the button. Use custom to define the style using CSS classes',
        },
        checkedColor:{
            control: 'color'
        }
    }
}

const Template = (args) => ({
    components: { DoroCheckbox },
    setup() {
      let value = ref(false)
      //👇 The args will now be passed down to the template
      return { args , value };
    },
    template: '<DoroCheckbox v-model="value" v-bind="args" />',
  });


export const Default = Template.bind({});
Default.args = {
  disabled: false,
  label: "Checkbox",
  variation: 'primary',
  checkedColor: null
};
