<template>
    <label @mousedown="handleMouseDown" class="checkbox pos-relative d-flex flex-row" :class="{'checked' : modelValue , 'no-pointer-events op-60': disabled}" :style="style">
        <div class="checkmark pos-absolute" />
        <span>{{label}}</span>
        <input type="checkbox" v-model="modalValue" class="op-60 pos-absolute" />
    </label>
</template>

<script>
export default {
    name: 'asdf-checkbox',
    props:{
        modelValue:{
            type:Boolean,
            default: false
        },
        disabled:{
            type: Boolean,
            default: false
        },
        label:{
            type: String
        },
        variation:{
            type: String,
            default: 'primary'
        },
        checkedColor:{
            type: String,
            default: ''
        }
    },
    computed:{
        style(){
            return {
                '--checkbox-color': this.getColor()
            }
        }
    },
    methods:{
        handleMouseDown(){
            if(this.disabled){
                return
            }
            this.$emit('input', !this.modelValue)
            this.$emit('update:modelValue', !this.modelValue)
        },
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
                    return this.checkedColor
            }
        }
    }
}
</script>