import AsdfCheckbox from '../components/asdf-checkbox.vue'

export default {
    title: 'AsdfCheckbox',
    component:{ AsdfCheckbox },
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
            description: 'Selected color for the checkbox. Use the prop checkedColor and the variation:custom if you want to define it manually',
        },
        checkedColor:{
            control: 'color'
        }
    }
}

const Template = (args) => ({
    components: { AsdfCheckbox },
    setup() {
      //👇 The args will now be passed down to the template
      return { args };
    },
    template: '<AsdfCheckbox v-bind="args" />',
  });


export const UncheckedEnabled = Template.bind({});
UncheckedEnabled.args = {
  modelValue: false,
  disabled: false,
  label: "Checkbox",
  variation: 'primary',
  checkedColor: null
};

export const CheckedEnabled = Template.bind({});
CheckedEnabled.args = {
  modelValue: true,
  disabled: false,
  label: "Checkbox",
  variation: 'primary',
  checkedColor: null
};

export const UncheckedDisabled = Template.bind({});
UncheckedDisabled.args = {
  modelValue: false,
  disabled: true,
  label: "Checkbox",
  variation: 'primary',
  checkedColor: null
};

export const CheckedDisabled = Template.bind({});
CheckedDisabled.args = {
  modelValue: true,
  disabled: false,
  label: "Checkbox",
  variation: 'primary',
  checkedColor: null
};