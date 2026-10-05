<template>
    <label class="radio-button pos-relative pl-200 cursor-pointer" :class="{'checked':isChecked}" :style="style">
        {{label}}
        <input type="radio" ref="radio" class="pos-absolute" v-bind="$attrs" v-model="modelValue" :value="value" :checked="isChecked" />
    </label>
</template>

<script>
export default {
    props:{
        label: {
            type: String,
            default: ''
        },
        value:{
            required:true
        },
        modelValue:{
            type:Boolean,
            default: false
        },
        variation:{
            type: String,
            default: 'primary'
        },
        disabled:{
            type:[Boolean, String],
            default: false,
            validation:(value)=>['true', true, 'false', false].includes(value)
        }
    },
    computed:{
        style(){
            return {
                '--radio-color': this.getColor()
            }
        },
        isChecked(){
            return this.value == this.modelValue
        },
        isDisabled(){
            return ['true', true].includes(this.disabled)
        }
    },
    methods:{
        getColor(){
            switch (this.variation) {
                case 'primary':
                    return 'var(--color-primary-500)'
                case 'accent1':
                    return 'var(--color-accent1-500)'
                case 'accent2':
                    return 'var(--color-accent2-500)'
                case 'gray':
                    return 'var(--color-gray-900)'
                case 'light':
                    return 'var(--color-gray-100)'
                case 'green':
                    return 'var(--color-green-500)'
                case 'red':
                    return 'var(--color-red-500)'
                default:
                    return 'var(--color-primary-500)'
            }
        }
    }
}
</script>