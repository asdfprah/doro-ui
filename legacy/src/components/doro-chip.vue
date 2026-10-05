<template>
    <div :class="`d-inline chip ${classList} ${size} mouse-cursor-default`">
        <slot />
    </div>
</template>

<script>
export default {
    name:'doro-chip',
    props:{
        size:{
            type: String,
            default : 'sm',
            validation:(value)=>{
                return ['sm', 'md', 'lg'].includes(value)
            }
        },
        variation:{
            type: String, 
            default: "light",
            validation:(value)=>{
                return ['primary', 'accent1', 'accent2',"gray", "light", "green","red","custom"].includes(value)
            }
        },
    },
    computed:{
        classList(){
            switch (this.variation) {
                case "primary":
                    return 'bg-primary-500 border-primary-500 text-white'
                case "accent1":
                    return 'bg-accent1-500 border-accent1-500 text-white'
                case "accent2":
                    return 'bg-accent2-500 border-accent2-500 text-white'
                case "light":
                    return "bg-gray-100 border-gray-100 text-gray-900"
                case "gray": 
                    return "bg-gray-800 border-gray-800 text-white"
                case "green":
                    return 'bg-green-500 border-green-500 text-white'
                case "red":
                    return 'bg-red-500 border-red-500 text-white'
                default:
                    return ""
            }
        }
    }
}
</script>