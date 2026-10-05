<template>
    <div class="doro-select-wrapper" :style="style">
        <doro-dropdown ref="dropdown" class="select-trigger" :width="triggerWidth">
            <template v-slot:trigger>
                <div ref="trigger-wrapper">
                    <div v-if="!isMultiple" class="pos-relative dropdown-trigger-wrapper">
                        <span class="pos-absolute" style="left:.6rem;top:.6rem" v-if="!isFocus">{{currentValue}}</span>
                        <doro-input ref="trigger" :class="{'mouse-cursor-pointer':!isFocus}" v-model="searchValue" @click="handleClick" @focus="handleFocus" @blur="handleBlur" />
                    </div>
                    <div v-else class="pos-relative dropdown-trigger-wrapper mb-100">
                        <doro-input ref="trigger" @click="handleClick"  :class="{'mouse-cursor-pointer':!isFocus}" v-model="searchValue"  @focus="handleFocus" @blur="handleBlur"/>
                        <div class="d-inline-block pos-absolute">
                            <doro-chip class="mr-50" v-for="val in modelValue" :key="val[valueKey]">
                                {{val[labelKey]}}
                                <span class="ml-25 mouse-cursor-pointer" @click="removeValue(val)">&times;</span>
                            </doro-chip>
                        </div>
                    </div>
                </div>
            </template>
            <div v-for="(option,index) in selectOptions" :key="index" class="bg-transparent bg-hover-primary-500 text-gray-800 text-hover-white px-1 dropdown-option" @click="()=>handleInput(option)">
                {{option[labelKey]}}
            </div>
        </doro-dropdown>
    </div>
    
</template>

<script>
import DoroInput from './doro-input.vue'
import DoroDropdown from './doro-dropdown.vue'
import DoroChip from './doro-chip.vue'
export default {
    name: 'doro-select',
    components:{
        DoroDropdown,
        DoroInput,
        DoroChip
    },
    watch:{
        multiple(newVal){
            if(newVal){
                this.handleInput(this.modelValue)
            }
        }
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
    mounted(){
        window.addEventListener('resize', this.handleDocumentResize)
        this.handleDocumentResize()
    },
    beforeUnmount(){
        window.removeEventListener('resize', this.handleDocumentResize)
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
        selectOptions(){
            return this.options.filter((option)=>{
                return option[this.labelKey].toLowerCase().includes(this.searchValue.toLowerCase())
            })
        },
        currentValue(){
            if(this.isMultiple){
                return ''
            }
            if(this.modelValue === null){
                return ''
            }
            return this.modelValue[this.labelKey]
        },
        searchValue:{
            get(){
                return this.searchInputValue
            },
            set(value){
                this.handleClick()
                this.searchInputValue = value
            }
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
    data(){
        return {
            triggerWidth: 300,
            searchInputValue:'',
            isFocus: false
        }
    },
    methods:{
        handleDocumentResize(){
            this.triggerWidth  = this.$refs['trigger'].$el.offsetWidth
        },
        handleInput(value){
            if(this.multiple){
                value = Array.isArray(this.modelValue) ? this.addToValueArrayIfNotPresent(value) : [ value ]
            }
            this.$emit('update:modelValue', value)
            this.$refs.dropdown.close()
        },
        addToValueArrayIfNotPresent(value){
            const found = this.modelValue.some((i)=>i[this.valueKey] === value[this.valueKey])
            return !found ? [...this.modelValue , value] : this.modelValue
        },
        handleClick(event = null){
            if(event !== null){
                event.stopPropagation()
            }
            this.$refs['trigger-wrapper'].click()
        },
        handleFocus(){
            this.isFocus = true
            this.handleClick()
        },
        handleBlur(){
            this.isFocus = false
            this.searchInputValue = ""
        },
        removeValue(value){
            this.$emit('update:modelValue', this.modelValue.filter((i)=>i[this.valueKey] !== value[this.valueKey]))
        }
    }
}
</script>