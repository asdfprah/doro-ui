import AsdfButton from '../components/asdf-button.vue'

export default {
  /* 👇 The title prop is optional.
  * See https://storybook.js.org/docs/vue/configure/overview#configure-story-loading
  * to learn how to generate automatic titles
  */
  title: 'AsdfButton',
  component: AsdfButton,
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
  components: { AsdfButton },
  setup() {
    //👇 The args will now be passed down to the template
    return { args };
  },
  template: '<AsdfButton v-bind="args">{{args.slotContent}}</AsdfButton>',
});


//👇 Each story then reuses that template
export const PrimaryMediumEnabledSolid = Template.bind({});
PrimaryMediumEnabledSolid.args = {
  type: 'button',
  size: 'md',
  variation: 'primary',
  slotContent: 'Primary Button',
  outline: false,
};

export const PrimarySmallEnabledSolid = Template.bind({});
PrimarySmallEnabledSolid.args = {
  type: 'button',
  size: 'sm',
  variation: 'primary',
  slotContent: 'Primary Button',
  outline: false,
};

export const PrimaryLargeEnabledSolid = Template.bind({});
PrimaryLargeEnabledSolid.args = {
  type: 'button',
  size: 'lg',
  variation: 'primary',
  slotContent: 'Primary Button',
  outline: false,
};

export const PrimaryMediumDisabledSolid = Template.bind({});
PrimaryMediumDisabledSolid.args = {
  type: 'button',
  size: 'md',
  variation: 'primary',
  slotContent: 'Primary Button',
  outline: false,
  disabled:true
};

export const PrimarySmallDisabledSolid = Template.bind({});
PrimarySmallDisabledSolid.args = {
  type: 'button',
  size: 'sm',
  variation: 'primary',
  slotContent: 'Primary Button',
  outline: false,
  disabled:true
};

export const PrimaryLargeDisabledSolid = Template.bind({});
PrimaryLargeDisabledSolid.args = {
  type: 'button',
  size: 'lg',
  variation: 'primary',
  slotContent: 'Primary Button',
  outline: false,
  disabled:true
};

export const PrimaryMediumEnabledOutlined = Template.bind({});
PrimaryMediumEnabledOutlined.args = {
  type: 'button',
  size: 'md',
  variation: 'primary',
  slotContent: 'Primary Button',
  outline: true,
};

export const PrimarySmallEnabledOutlined = Template.bind({});
PrimarySmallEnabledOutlined.args = {
  type: 'button',
  size: 'sm',
  variation: 'primary',
  slotContent: 'Primary Button',
  outline: true,
};

export const PrimaryLargeEnabledOutlined = Template.bind({});
PrimaryLargeEnabledOutlined.args = {
  type: 'button',
  size: 'lg',
  variation: 'primary',
  slotContent: 'Primary Button',
  outline: true,
};

//👇 Each story then reuses that template
export const Accent1MediumEnabledSolid = Template.bind({});
Accent1MediumEnabledSolid.args = {
  type: 'button',
  size: 'md',
  variation: 'accent1',
  slotContent: 'Accent1 Button',
  outline: false,
};

export const Accent1SmallEnabledSolid = Template.bind({});
Accent1SmallEnabledSolid.args = {
  type: 'button',
  size: 'sm',
  variation: 'accent1',
  slotContent: 'Accent1 Button',
  outline: false,
};

export const Accent1LargeEnabledSolid = Template.bind({});
Accent1LargeEnabledSolid.args = {
  type: 'button',
  size: 'lg',
  variation: 'accent1',
  slotContent: 'Accent1 Button',
  outline: false,
};

export const Accent1MediumDisabledSolid = Template.bind({});
Accent1MediumDisabledSolid.args = {
  type: 'button',
  size: 'md',
  variation: 'accent1',
  slotContent: 'Accent1 Button',
  outline: false,
  disabled:true
};

export const Accent1SmallDisabledSolid = Template.bind({});
Accent1SmallDisabledSolid.args = {
  type: 'button',
  size: 'sm',
  variation: 'accent1',
  slotContent: 'Accent1 Button',
  outline: false,
  disabled:true
};

export const Accent1LargeDisabledSolid = Template.bind({});
Accent1LargeDisabledSolid.args = {
  type: 'button',
  size: 'lg',
  variation: 'accent1',
  slotContent: 'Accent1 Button',
  outline: false,
  disabled:true
};

export const Accent1MediumEnabledOutlined = Template.bind({});
Accent1MediumEnabledOutlined.args = {
  type: 'button',
  size: 'md',
  variation: 'accent1',
  slotContent: 'Accent1 Button',
  outline: true,
};

export const Accent1SmallEnabledOutlined = Template.bind({});
Accent1SmallEnabledOutlined.args = {
  type: 'button',
  size: 'sm',
  variation: 'accent1',
  slotContent: 'Accent1 Button',
  outline: true,
};

export const Accent1LargeEnabledOutlined = Template.bind({});
Accent1LargeEnabledOutlined.args = {
  type: 'button',
  size: 'lg',
  variation: 'accent1',
  slotContent: 'Accent1 Button',
  outline: true,
};