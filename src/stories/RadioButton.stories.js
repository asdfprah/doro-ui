import DoroRadio from '../components/doro-radio-button'

export default {
    title: 'DoroRadio',
    component:{ DoroRadio    },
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
    components: { DoroRadio },
    setup() {
      const options = ['one', 'two', 'three']
      return { args , options };      
    },
    data(){return{ radioValue: 'one'}},
    template: '<div class="d-flex flex-column"><DoroRadio v-for="option in options" :label="option" :value="option" v-model="radioValue" v-bind="args" />{{radioValue}}</div>',
  });


export const Default = Template.bind({});
Default.args = {
  disabled: false,
  variation: 'primary',
};

