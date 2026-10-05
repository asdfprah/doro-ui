<template>
    <button :type="type" :class="`btn mouse-cursor-pointer ${classList} ${size} ${isDisabled? 'no-pointer-events op-60': ''}`" :style="style"
        @click="e=>$emit('click', e)" 
        @focus="e=>$emit('focus', e)"
        @blur="e=$emit('blur', e)"
        @mouseover="e=$emit('mouseover',e)"
        @mousedown="e=>$emit('mousedown',e)"
        @mouseenter="e=>$emit('mouseenter', e)"
        @mouseleave="e=>$emit('mouseleave', e)">
        <slot></slot>
    </button>
</template>

<script>
export default{
    name: 'doro-button',
    props:{
        type:{
            type: String,
            default: "button"
        },
        size:{
            type: String,
            default : 'md',
            validation:(value)=>{
                return ['sm', 'md', 'lg'].includes(value)
            }
        },
        variation:{
            type: String, 
            default: "primary",
            validation:(value)=>{
                return ['primary', 'accent1', 'accent2',"gray", "light", "green","red","custom"].includes(value)
            }
        },
        outline:{
            type: [Boolean, String],
            default: false,
            validation:(value)=>{
                return ['true', 'false', true, false ].includes(value)
            }
        },
        disabled:{
            type: [Boolean, String],
            default: false,
            validation:(value)=>{
                return ['true', 'false', true, false ].includes(value)
            }
        }
    },
    emits:["click", "focus", "blur", "mouseover", "mousedown", "mouseover", "mouseenter", "mouseleave"],
    computed:{
        isOutlined(){
            return this.outline === 'true' || this.outline === true
        },
        isDisabled(){
            return this.disabled === 'true' || this.disabled === true
        },
        classList(){
            return this.isOutlined ? this.outlineClassList() : this.solidClassList()
        },
        style(){
            switch (this.variation) {
                case "primary":
                    return { '--focus-shadow': '0px 0px 0px 3px var(--color-primary-200)'  }
                case "accent1":
                    return { '--focus-shadow': '0px 0px 0px 3px var(--color-accent1-200)'  }
                case "accent2":
                    return { '--focus-shadow': '0px 0px 0px 3px var(--color-accent2-200)'  }
                case "light":
                    return { '--focus-shadow': '0px 0px 0px 3px var(--color-gray-200)'  }
                case "gray": 
                    return { '--focus-shadow': '0px 0px 0px 3px var(--color-gray-300)'  }
                case "green":
                    return { '--focus-shadow': '0px 0px 0px 3px var(--color-green-200)'  }
                case "red":
                    return { '--focus-shadow': '0px 0px 0px 3px var(--color-red-200)'  }
                default:
                    return ""
            }
        }
    },
    methods:{
        solidClassList(){
            switch (this.variation) {
                case "primary":
                    return 'bg-primary-500 border-primary-500 text-white bg-hover-primary-600 border-hover-primary-600'
                case "accent1":
                    return 'bg-accent1-500 border-accent1-500 text-white bg-hover-accent1-600 border-hover-accent1-600'
                case "accent2":
                    return 'bg-accent2-500 border-accent2-500 text-white bg-hover-accent2-600 border-hover-accent2-600'
                case "light":
                    return "bg-gray-100 border-gray-100 text-gray-900 bg-hover-gray-200 border-hover-gray-200"
                case "gray": 
                    return "bg-gray-800 border-gray-800 text-white bg-hover-gray-900  border-hover-gray-900"
                case "green":
                    return 'bg-green-500 border-green-500 text-white bg-hover-green-600 border-hover-green-600'
                case "red":
                    return 'bg-red-500 border-red-500 text-white bg-hover-red-600 border-hover-red-600'
                default:
                    return ""
            }
        },
        outlineClassList(){
            switch (this.variation) {
                case "primary":
                    return 'bg-transparent text-primary-500 border-primary-500 bg-hover-primary-100'
                case "accent1":
                    return 'bg-transparent text-accent1-500 border-accent1-500 bg-hover-accent1-100'
                case "accent2":
                    return 'bg-transparent text-accent2-500 border-accent2-500 bg-hover-accent2-100'
                case "light":
                    return "bg-transparent text-gray-500 border-gray-600 bg-hover-gray-100"
                case "gray": 
                    return "bg-transparent text-gray-800 border-gray-800 bg-hover-gray-100"
                case "green":
                    return 'bg-transparent text-green-500 border-green-500 bg-hover-green-100'
                case "red":
                    return 'bg-transparent text-red-500 border-red-500 bg-hover-red-100'
                default:
                    return ""
            }
        },
        
    }
}
</script>