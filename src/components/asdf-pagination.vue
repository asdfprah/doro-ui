<template>
    <ul class="d-flex flex-row pagination">
        <li v-if="showArrows">
            <asdf-button size="sm" :variation="unSelectedVariation" :disabled="currentPage === 1">
                <slot name="arrow-left">
                    &#60;
                </slot>
            </asdf-button>
        </li>
        <li v-if="hasHiddenPagesOnLeft">
            <asdf-button size="sm" :variation="unSelectedVariation">
                ...
            </asdf-button>
        </li>
        <li v-for="page in displayedPages">
            <asdf-button size="sm"  @click="page.onClick" :variation="page.isCurrentPage ? selectedVariation : unSelectedVariation">
                {{page.label}}
            </asdf-button>
        </li>
        <li v-if="hasHiddenPagesOnRight">
            <asdf-button size="sm" :variation="unSelectedVariation">
                ...
            </asdf-button>
        </li>
        <li v-if="showArrows">
            <asdf-button size="sm" :variation="unSelectedVariation" :disabled="currentPage === totalPages">
                <slot name="arrow-right">
                    &#62;
                </slot>
            </asdf-button>
        </li>
    </ul>
</template>

<script>
export default {
    name: 'asdf-pagination',
    props:{
        showArrows : {
            type: Boolean,
            default : true
        },
        perPage: {
            type: Number,
            default: 10
        },
        currentPage:{
            type: Number,
            required: true
        },
        maximumVisiblePages:{
            type: Number,
            default : 5
        },
        totalItems: {
            type: Number,
            required: true
        },
        unSelectedVariation:{
            type: String,
            default: 'light',
            validation:(value)=>{
                return ['primary', 'accent1', 'accent2',"gray", "light", "green","red","custom"].includes(value)
            }
        },
        selectedVariation:{
            type: String,
            default: 'primary',
            validation:(value)=>{
                return ['primary', 'accent1', 'accent2',"gray", "light", "green","red","custom"].includes(value)
            }
        },
    },
    computed:{
        totalPages(){
            return Math.ceil( this.totalItems / this.perPage )
        },
        offset(){
            return Math.floor( this.maximumVisiblePages / 2 )
        },
        firstDisplayedPage(){
            if(this.totalPages < this.maximumVisiblePages){
                return 1
            }
            return Math.max( 1, this.currentPage - this.offset )
        },
        lastDisplayedPage(){
            if(this.totalPages < this.maximumVisiblePages){
                return this.totalPages
            }
            return Math.min( this.currentPage + this.offset , this.totalPages )
        },
        hasHiddenPagesOnLeft(){
            if(this.totalPages < this.maximumVisiblePages){
                return false
            }
            return this.currentPage - this.offset > this.offset
        },
        hasHiddenPagesOnRight(){
            if(this.totalPages < this.maximumVisiblePages){
                return false
            }
            return this.currentPage + this.offset < this.totalPages - this.offset
        },
        displayedPages(){
            let pages = []
            for (let index = this.firstDisplayedPage; index <= this.lastDisplayedPage; index++) {
                pages.push(this.buildPage(index))
            }
            return pages
        }
    },
    methods:{
        buildPage(num){
            return {
                label: num,
                onClick: ()=>this.goToPage(num),
                isCurrentPage : num === this.currentPage
            }
        },
        goToPage(page){
            this.$emit('changePage', page)
        }
    },
}
</script>