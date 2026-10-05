<template>
    <input :style="style" :class="`${classList} ${size} ${isReadonly ? 'no-pointer-events' : ''} ${isDisabled ? 'no-pointer-events op-60' : ''}`"  ref="input"
        :type="type"
        :value="modelValue" @input="handleInput"
        :placeholder="placeholder"
        @blur="handleBlur" 
        @focus="handleFocus"
        @click="e=>$emit('click', e)" />
</template>

<script>
import Validator from '../utils/Validator.js'
export default {
    name: 'doro-input',
    emits:['blur', 'input', 'update:modelValue', 'focus', 'valid' , 'invalid', 'click'],
    props:{
        modelValue:{
            default: ''
        },
        type: {
            type: String,
            default: 'text'
        },
        size:{
            type: String,
            default : 'md',
            validation:(value)=>{
                return ['sm', 'md', 'lg'].includes(value)
            }
        },
        rules:{
            type: String,
            default: ''
        },
        variation:{
            type: String, 
            default: "primary",
            validation:(value)=>{
                return ['primary', 'accent1', 'accent2',"gray", "custom"].includes(value)
            }
        },
        valid:{
            type: [String, Boolean],
            default: null,
            validation:(value)=>{
                return ['true', 'false', true, false ].includes(value)
            }
        },
        readonly:{
            type: [String, Boolean],
            default: null,
            validation:(value)=>{
                return ['true', 'false', true, false ].includes(value)
            }
        },
        disabled:{
            type: [String, Boolean],
            default: null,
            validation:(value)=>{
                return ['true', 'false', true, false ].includes(value)
            }
        },
        placeholder:{
            type: String,
            default: ''
        }
    },
    watch:{
        readonly(){
            this.handleReadonly()
        }
    },
    mounted(){
        this.handleReadonly()
    },
    computed:{
        isReadonly(){
            return this.readonly === 'true' || this.readonly === true
        },
        isDisabled(){
            return this.disabled === 'true' || this.disabled === true
        },
        isValid(){
            return this.valid === 'true' || this.valid === true
        },
        classList(){
            if(this.valid !== null){
                return this.isValid ? 'border-green-200 text-green-800 border-focus-green-500 text-green-500' : 'border-red-200 text-red-800 border-focus-red-500 text-red-500'
            }
            switch (this.variation) {
                case 'primary':
                    return 'border-gray-200 text-gray-800 border-focus-primary-500 text-focus-primary-500'            
                case 'accent1':
                    return 'border-gray-200 text-gray-800 border-focus-accent1-500 text-focus-accent1-500' 
                case 'accent2':
                    return 'border-gray-200 text-gray-800 border-focus-accent2-500 text-focus-accent2-500'
                case 'gray':
                    return 'border-gray-200 text-gray-800 border-focus-gray-800 text-focus-gray-800' 
                default:
                    return '';
            }
        },
        style(){
            if(this.valid !== null){
                return this.isValid ? {"--focus-shadow" : "var(--color-green-200)"} : {"--focus-shadow" : "var(--color-red-200)"}
            }
            switch (this.variation) {
                case 'primary':
                    return {"--focus-shadow" : "var(--color-primary-200)"}          
                case 'accent1':
                    return {"--focus-shadow" : "var(--color-accent1-200)"}
                case 'accent2':
                    return {"--focus-shadow" : "var(--color-accent2-200)"}
                case 'gray':
                    return {"--focus-shadow" : "var(--color-gray-200)"}
                default:
                    return '';
            }
        }
    },
    methods:{
        handleBlur(event){
            if(this.isReadonly){
                return
            }
            if(this.rules !== ''){
                const value = event.target.value
                const result = Validator.validate(this.rules, value)
                if(!result.valid){
                    this.$emit('invalid', result.errors)
                }else{
                    this.$emit('valid')
                }
            }
            this.$emit('blur', event)
        },
        handleFocus(event){
            if(this.isReadonly){
                return
            }
            this.$emit('focus', event)
        },
        handleInput(event){
            if(this.isReadonly){
                return
            }
            this.$emit('update:modelValue', event.target.value)
            this.$emit('input', event)
        },
        handleReadonly(){
            if(this.readonly){
                this.$refs.input.readOnly = true
            }
        }
    }
}
</script>