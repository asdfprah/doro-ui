<template>
    <div class="asdf-select-wrapper" :style="style">
        <asdf-dropdown ref="dropdown" class="select-trigger" :width="triggerWidth">
            <template v-slot:trigger>
                <asdf-input v-if="!isMultiple" ref="trigger" :value="inputValue" readonly="true" />
                <div v-else ref="wrapper">
                    <asdf-input ref="trigger" :value="inputValue" readonly="true" @click="handleMultipleSelectClick" />
                    <div class="pos-absolute w-90 d-inline-block">
                        <asdf-chip class="mr-100" v-for="val in modelValue" :key="val[valueKey]">{{val[labelKey]}}</asdf-chip>
                    </div>
                </div>
            </template>
            <div v-for="(option,index) in options" :key="index" class="bg-transparent bg-hover-primary-500 text-gray-800 text-hover-white px-1 dropdown-option" @click="()=>handleInput(option)">
                {{option[labelKey]}}
            </div>
        </asdf-dropdown>
    </div>
    
</template>

<script>
import AsdfInput from './asdf-input.vue'
import AsdfDropdown from './asdf-dropdown.vue'
import AsdfChip from './asdf-chip.vue'
export default {
    name: 'asdf-select',
    components:{
        AsdfDropdown,
        AsdfInput,
        AsdfChip
    },
    props:{
        labelKey: {
            type:String,
            default:'label'
        },
        valueKey: {
            type:String,
            default:'value'
        },
        options:{
            type: Array,
            default: ()=>[]
        },
        modelValue:{
            type: [Object, Array],
            default: null,
            validation:function(value){
                if(value === null){
                    return true
                }
                if(this.multiple){
                    return Array.isArray(value)
                }
                return typeof value === 'object'
            }
        },
        variation:{
            type: String, 
            default: "primary",
            validation:(value)=>{
                return ['primary', 'accent1', 'accent2',"gray", "custom"].includes(value)
            }
        },
        multiple:{
            type: [String, Boolean],
            default: null,
            validation:(value)=>{
                return ['true', 'false', true, false ].includes(value)
            }
        }
    },
    created(){
        window.addEventListener('resize', this.handleDocumentResize)
    },
    mounted(){
        this.handleDocumentResize()
    },
    beforeUnmount(){
        window.removeEventListener('resize', this.handleDocumentResize)
    },
    data(){
        return {
            triggerWidth: 300
        }
    },
    computed:{
        isMultiple(){
            return this.multiple === 'true' || this.multiple === true
        },
        inputValue(){
            if(this.modelValue === null){
                return ''
            }
            return this.modelValue[this.labelKey]
        },
        style(){
            switch (this.variation) {
                case 'primary':
                    return {"--select-border-normal" : "var(--color-gray-200)", "--select-border-focus" : "var(--color-primary-500)" }          
                case 'accent1':
                    return {"--select-border-normal" : "var(--color-gray-200)", "--select-border-focus" : "var(--color-accent1-500)" }   
                case 'accent2':
                    return {"--select-border-normal" : "var(--color-gray-200)", "--select-border-focus" : "var(--color-accent2-500)" }   
                case 'gray':
                    return {"--select-border-normal" : "var(--color-gray-200)", "--select-border-focus" : "var(--color-gray-500)" }   
                default:
                    return '';
            }
        }
    },
    methods:{
        handleDocumentResize(){
            this.triggerWidth  = this.$refs.trigger.$el.offsetWidth
        },
        handleInput(value){
            if(this.multiple){
                value = Array.isArray(this.modelValue) ? [...this.modelValue , value] : [ value ]
            }
            this.$emit('update:modelValue', value)
            this.$refs.dropdown.close()
        },
        handleMultipleSelectClick(){
            this.$refs.wrapper.click()
        }
    }
}
</script>