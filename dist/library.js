'use strict';

var vue = require('vue');

var script$b = {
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
};

const _hoisted_1$8 = ["type"];

function render$b(_ctx, _cache, $props, $setup, $data, $options) {
  return (vue.openBlock(), vue.createElementBlock("button", {
    type: $props.type,
    class: vue.normalizeClass(`btn mouse-cursor-pointer ${$options.classList} ${$props.size} ${$options.isDisabled? 'no-pointer-events op-60': ''}`),
    style: vue.normalizeStyle($options.style),
    onClick: _cache[0] || (_cache[0] = e=>_ctx.$emit('click', e)),
    onFocus: _cache[1] || (_cache[1] = e=>_ctx.$emit('focus', e)),
    onBlur: _cache[2] || (_cache[2] = $event => (_ctx.e=_ctx.$emit('blur', _ctx.e))),
    onMouseover: _cache[3] || (_cache[3] = $event => (_ctx.e=_ctx.$emit('mouseover',_ctx.e))),
    onMousedown: _cache[4] || (_cache[4] = e=>_ctx.$emit('mousedown',e)),
    onMouseenter: _cache[5] || (_cache[5] = e=>_ctx.$emit('mouseenter', e)),
    onMouseleave: _cache[6] || (_cache[6] = e=>_ctx.$emit('mouseleave', e))
  }, [
    vue.renderSlot(_ctx.$slots, "default")
  ], 46 /* CLASS, STYLE, PROPS, HYDRATE_EVENTS */, _hoisted_1$8))
}

script$b.render = render$b;
script$b.__file = "src/components/doro-button.vue";

var script$a = {
    name: 'doro-checkbox',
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
            this.$emit('input', !this.modelValue);
            this.$emit('update:modelValue', !this.modelValue);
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
                    return 'var(--color-primary-500)'
            }
        }
    }
};

const _hoisted_1$7 = /*#__PURE__*/vue.createElementVNode("div", { class: "checkmark pos-absolute" }, null, -1 /* HOISTED */);
const _hoisted_2$4 = ["value"];

function render$a(_ctx, _cache, $props, $setup, $data, $options) {
  return (vue.openBlock(), vue.createElementBlock("label", {
    onMousedown: _cache[0] || (_cache[0] = (...args) => ($options.handleMouseDown && $options.handleMouseDown(...args))),
    class: vue.normalizeClass(["checkbox mouse-cursor-pointer pos-relative d-flex flex-row", {'checked' : $props.modelValue , 'no-pointer-events op-60': $props.disabled}]),
    style: vue.normalizeStyle($options.style)
  }, [
    _hoisted_1$7,
    vue.createElementVNode("span", null, vue.toDisplayString($props.label), 1 /* TEXT */),
    vue.createElementVNode("input", {
      type: "checkbox",
      value: $props.modelValue,
      class: "pos-absolute"
    }, null, 8 /* PROPS */, _hoisted_2$4)
  ], 38 /* CLASS, STYLE, HYDRATE_EVENTS */))
}

script$a.render = render$a;
script$a.__file = "src/components/doro-checkbox.vue";

var script$9 = {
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
};

function render$9(_ctx, _cache, $props, $setup, $data, $options) {
  return (vue.openBlock(), vue.createElementBlock("div", {
    class: vue.normalizeClass(`d-inline chip ${$options.classList} ${$props.size} mouse-cursor-default`)
  }, [
    vue.renderSlot(_ctx.$slots, "default")
  ], 2 /* CLASS */))
}

script$9.render = render$9;
script$9.__file = "src/components/doro-chip.vue";

/**
 * Returns a function, that, as long as it continues to be invoked, will not
 * be triggered. The function will be called after it stops being called for
 * N milliseconds. If `immediate` is passed, trigger the function on the
 * leading edge, instead of the trailing.
 * @param {Function} func Function to be called
 * @param {Number=1000} wait Time to be waited
 * @param {Boolean} inmediate
 * @return {Function}
 * @usage
 *   debounce(()=>{...} , 500);
 */

 function debounce(func, wait, immediate) {
	var timeout;
	return function() {
		var context = this, args = arguments;
		var later = function() {
			timeout = null;
			if (!immediate) func.apply(context, args);
		};
		var callNow = immediate && !timeout;
		clearTimeout(timeout);
		timeout = setTimeout(later, wait);
		if (callNow) func.apply(context, args);
	}
}

var script$8 = {
    name: 'doro-dropdown',
    components:{
        DoroButton: script$b
    },
    props:{
        width:{
            type: Number,
            default: null
        }
    },
    mounted(){
        this.getTriggerPosition();
        window.addEventListener('resize', this.getTriggerPosition);
        document.addEventListener('scroll', this.getTriggerPosition);
        document.addEventListener('click', this.handleGlobalClick);
    },
    beforeUnmount(){
        window.removeEventListener('resize', this.getTriggerPosition);
        document.removeEventListener('scroll', this.getTriggerPosition);
        document.removeEventListener('click', this.handleGlobalClick);
    },
    computed:{
        anchor(){
            if(!this.$refs.trigger){
                return document.body
            }
            if(!this.$refs.trigger.firstChild){
                return this.$refs.trigger
            }
            return  this.$refs.trigger.querySelector('*')            
        },
        dropdownWidth(){
            if(this.width === null){
                return 'auto'
            }
            return this.width+'px'
        },
        style(){
            return {
                '--dropdown-top'  : `${this.positionY}px`,
                '--dropdown-left' : `${this.positionX}px`,
                '--dropdown-width': `${this.dropdownWidth}`
            }
        }
    },
    data(){
        return {
            open: false,
            positionX: 0,
            positionY: 0,
        }
    },
    methods:{
        show(){
            this.open = true;
        },
        close(){
            this.open = false;
        },
        getTriggerPosition: debounce(function(){
            const position = this.anchor.getBoundingClientRect();
            this.positionX = position.left + window.scrollX;
            this.positionY = position.top + window.scrollY + this.anchor.offsetHeight;
        }, 500),
        handleGlobalClick(event){
            const target = event.target;
            if(!this.open){
                return
            }
            if(target === this.anchor){
                return
            }
            if(target === this.$refs.menu){
                return
            }
            if( target.closest('.dropdown-menu') === null ){
                this.close();
            }
        }
    }
};

const _hoisted_1$6 = { class: "dropdown" };
const _hoisted_2$3 = /*#__PURE__*/vue.createTextVNode("Options");

function render$8(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_doro_button = vue.resolveComponent("doro-button");

  return (vue.openBlock(), vue.createElementBlock("div", _hoisted_1$6, [
    vue.createElementVNode("div", {
      class: vue.normalizeClass(["dropdown-trigger", {'open':$data.open}]),
      tabindex: "0",
      ref: "trigger",
      onClick: _cache[0] || (_cache[0] = (...args) => ($options.show && $options.show(...args)))
    }, [
      vue.renderSlot(_ctx.$slots, "trigger", {}, () => [
        vue.createVNode(_component_doro_button, null, {
          default: vue.withCtx(() => [
            _hoisted_2$3
          ]),
          _: 1 /* STABLE */
        })
      ])
    ], 2 /* CLASS */),
    (vue.openBlock(), vue.createBlock(vue.Teleport, { to: "body" }, [
      ($data.open)
        ? (vue.openBlock(), vue.createElementBlock("div", {
            key: 0,
            class: "dropdown-menu",
            ref: "menu",
            style: vue.normalizeStyle($options.style)
          }, [
            vue.renderSlot(_ctx.$slots, "default")
          ], 4 /* STYLE */))
        : vue.createCommentVNode("v-if", true)
    ]))
  ]))
}

script$8.render = render$8;
script$8.__file = "src/components/doro-dropdown.vue";

const toUnixTimestamp = (date) =>{
    return parseInt(date.getTime() / 1000).toFixed(0)
};

const is_date = (date)=>{
    return date instanceof Date
};

const after_date = (date1, date2) =>{
    if(!is_date(date1)){
        date1 = new Date(date1);
    }
    if(!is_date(date2)){
        date2 = new Date(date2);
    }
    return date1 > date2
};

const after_or_equal_date = (date1, date2) =>{
    if(!is_date(date1)){
        date1 = new Date(date1);
    }
    if(!is_date(date2)){
        date2 = new Date(date2);
    }
    return date1 >= date2
};

const before_date = (date1, date2) =>{
    if(!is_date(date1)){
        date1 = new Date(date1);
    }
    if(!is_date(date2)){
        date2 = new Date(date2);
    }
    return date1 < date2
};


const before_or_equal_date = (date1, date2) =>{
    if(!is_date(date1)){
        date1 = new Date(date1);
    }
    if(!is_date(date2)){
        date2 = new Date(date2);
    }
    return date1 <= date2
};



const date_equals = (date1, date2)=>{
    if(!is_date(date1)){
        date1 = new Date(date1);
    }
    if(!is_date(date2)){
        date2 = new Date(date2);
    }
    return toUnixTimestamp(date1) === toUnixTimestamp(date2)
};

const max_value = (subject, value) =>{
    return Number(subject) <= Number(value)
};

const min_value = (subject, value) =>{
    return Number(subject) >= Number(value)
};

const is_number = (subject) =>{
    return !isNaN(subject)
};

const between_value=(subject, min , max)=>{
    return Number(min) <= Number(subject) && Number(subject) <= Number(max)
};

const integer=(subject)=>{
    return parseInt(subject) === subject
};

const max_length = (subject, length)=>{
    return subject.length <= length
};

const min_length = (subject, length)=>{
    return subject.length >= length
};

const alpha = (subject) =>{
    return /^[a-z]+$/i.test(subject)
};

const alpha_dash = (subject) =>{
    return /^[a-z_-]*$/i.test(subject)
};

const alpha_numeric = (subject) =>{
    return /^[a-z0-9]*$/i.test(subject)
};

const email = (subject)=>{
    return /^\S+@\S+\.\S+$/.test(subject)
};

const is_boolean = (subject) =>{
    const booleans = ['1', '0', 1, 0, true, false];
    return booleans.includes(subject)
};

const different = (subject, differentThan) =>{
    return subject !== differentThan
};

var validators = {
    after_or_equal_date , after_date , before_date, before_or_equal_date,date_equals, is_date ,
    min_value,max_value,between_value, integer, is_number,
    alpha, alpha_dash, alpha_numeric, email,max_length, min_length ,
    is_boolean, different 
};

class Validator{
    #rules
    #validators
    constructor(rules){
        this.#rules =  rules.split('|');
        this.#validators = validators;
        console.log(this.#validators);
    }

    processValidation(value){
        if(!this.#rules){
            return { valid:true, errors:[] }
        }
        if(this.#rules.includes('nullable') && value===null){
            return { valid:true, errors:[] }
        }
        const errors = [];
        this.#rules.forEach( ( rule )=>{
            const parseResult =  rule.split(':');
            const valid = parseResult.length === 1 ? this.#validators[parseResult[0]](value) : this.#validators[parseResult[0]](value , parseResult[1]);
            if( !valid ){
                errors.push(parseResult[0]);
            }
        });
        return { valid : errors.length === 0 , errors: errors }
    }

    static validate(rules, value){
        const instance = new Validator(rules);
        return instance.processValidation(value)
    }
}

var script$7 = {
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
            this.handleReadonly();
        }
    },
    mounted(){
        this.handleReadonly();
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
                const value = event.target.value;
                const result = Validator.validate(this.rules, value);
                if(!result.valid){
                    this.$emit('invalid', result.errors);
                }else {
                    this.$emit('valid');
                }
            }
            this.$emit('blur', event);
        },
        handleFocus(event){
            if(this.isReadonly){
                return
            }
            this.$emit('focus', event);
        },
        handleInput(event){
            if(this.isReadonly){
                return
            }
            this.$emit('update:modelValue', event.target.value);
            this.$emit('input', event);
        },
        handleReadonly(){
            if(this.readonly){
                this.$refs.input.readOnly = true;
            }
        }
    }
};

const _hoisted_1$5 = ["type", "value", "placeholder"];

function render$7(_ctx, _cache, $props, $setup, $data, $options) {
  return (vue.openBlock(), vue.createElementBlock("input", {
    style: vue.normalizeStyle($options.style),
    class: vue.normalizeClass(`${$options.classList} ${$props.size} ${$options.isReadonly ? 'no-pointer-events' : ''} ${$options.isDisabled ? 'no-pointer-events op-60' : ''}`),
    ref: "input",
    type: $props.type,
    value: $props.modelValue,
    onInput: _cache[0] || (_cache[0] = (...args) => ($options.handleInput && $options.handleInput(...args))),
    placeholder: $props.placeholder,
    onBlur: _cache[1] || (_cache[1] = (...args) => ($options.handleBlur && $options.handleBlur(...args))),
    onFocus: _cache[2] || (_cache[2] = (...args) => ($options.handleFocus && $options.handleFocus(...args))),
    onClick: _cache[3] || (_cache[3] = e=>_ctx.$emit('click', e))
  }, null, 46 /* CLASS, STYLE, PROPS, HYDRATE_EVENTS */, _hoisted_1$5))
}

script$7.render = render$7;
script$7.__file = "src/components/doro-input.vue";

var script$6 = {
    name: 'doro-modal',
    props:{
        open:{
            type: Boolean,
            default: false
        },
        width:{
            type: String,
            default: '50%'
        },
        zIndex:{
            type: Number,
            default: 9000
        },
        maxHeight:{
            type:String,
            default: '60vh',
        },
        classList:{
            type: String,
            default: ''
        }
    },
    computed:{
        css(){
            return {
                '--modal-width': this.width,
                '--modal-z-index': this.zIndex,
                '--modal-max-height': this.maxHeight
            }
        }
    },
    watch:{
        open(){
            if(this.open){
                this.$refs.modal.focus();
            }
        }
    },
    emits:['close'],
    methods:{
        handleClickOnOverlay(event){
            if(event.target.classList.contains('modal-overlay')){
                this.$emit('close');
            }
        }
    }
};

function render$6(_ctx, _cache, $props, $setup, $data, $options) {
  return (vue.openBlock(), vue.createBlock(vue.Teleport, { to: "body" }, [
    vue.createElementVNode("div", {
      class: vue.normalizeClass(["modal-overlay", {'open':$props.open}]),
      style: vue.normalizeStyle($options.css),
      onClick: _cache[1] || (_cache[1] = (...args) => ($options.handleClickOnOverlay && $options.handleClickOnOverlay(...args)))
    }, [
      vue.createElementVNode("div", {
        class: vue.normalizeClass(["modal", $props.classList]),
        tabindex: "0",
        onKeydown: _cache[0] || (_cache[0] = vue.withKeys($event => (_ctx.$emit('close')), ["esc"])),
        ref: "modal"
      }, [
        vue.renderSlot(_ctx.$slots, "default")
      ], 34 /* CLASS, HYDRATE_EVENTS */)
    ], 6 /* CLASS, STYLE */)
  ]))
}

script$6.render = render$6;
script$6.__file = "src/components/doro-modal.vue";

var script$5 = {
    name: 'doro-off-canvas',
    props:{
        open:{
            type: Boolean,
            default: false
        },
        width:{
            type: String,
            default: '300px'
        },
        edge:{
            type: String,
            default: 'left'
        },
        classList:{
            type: String,
            default: ''
        }
    },
    emits:['close'],
    computed:{
        css(){
            return {
                '--off-canvas-width': this.width,
                '--off-canvas-left': this.edge === 'left' ? 0: 'unset',
                '--off-canvas-right': this.edge === 'left' ? 'unset': 0,
                '--off-canvas-transform': this.edge === 'left' ? `-${this.width}`: this.width
            }
        }
    }
};

function render$5(_ctx, _cache, $props, $setup, $data, $options) {
  return (vue.openBlock(), vue.createBlock(vue.Teleport, { to: "body" }, [
    vue.createElementVNode("div", {
      class: vue.normalizeClass(["off-canvas-overlay", {'open':$props.open }]),
      style: vue.normalizeStyle($options.css),
      onClick: _cache[0] || (_cache[0] = $event => (_ctx.$emit('close')))
    }, [
      vue.createElementVNode("div", {
        class: vue.normalizeClass(["off-canvas", $props.classList])
      }, [
        vue.renderSlot(_ctx.$slots, "default")
      ], 2 /* CLASS */)
    ], 6 /* CLASS, STYLE */)
  ]))
}

script$5.render = render$5;
script$5.__file = "src/components/doro-off-canvas.vue";

var script$4 = {
    name: 'doro-pagination',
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
            let pages = [];
            for (let index = this.firstDisplayedPage; index <= this.lastDisplayedPage; index++) {
                pages.push(this.buildPage(index));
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
            this.$emit('changePage', page);
        }
    },
};

const _hoisted_1$4 = { class: "d-flex flex-row pagination" };
const _hoisted_2$2 = { key: 0 };
const _hoisted_3$2 = /*#__PURE__*/vue.createTextVNode(" < ");
const _hoisted_4$2 = { key: 1 };
const _hoisted_5$2 = /*#__PURE__*/vue.createTextVNode(" ... ");
const _hoisted_6$1 = { key: 2 };
const _hoisted_7$1 = /*#__PURE__*/vue.createTextVNode(" ... ");
const _hoisted_8 = { key: 3 };
const _hoisted_9 = /*#__PURE__*/vue.createTextVNode(" > ");

function render$4(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_doro_button = vue.resolveComponent("doro-button");

  return (vue.openBlock(), vue.createElementBlock("ul", _hoisted_1$4, [
    ($props.showArrows)
      ? (vue.openBlock(), vue.createElementBlock("li", _hoisted_2$2, [
          vue.createVNode(_component_doro_button, {
            size: "sm",
            variation: $props.unSelectedVariation,
            disabled: $props.currentPage === 1
          }, {
            default: vue.withCtx(() => [
              vue.renderSlot(_ctx.$slots, "arrow-left", {}, () => [
                _hoisted_3$2
              ])
            ]),
            _: 3 /* FORWARDED */
          }, 8 /* PROPS */, ["variation", "disabled"])
        ]))
      : vue.createCommentVNode("v-if", true),
    ($options.hasHiddenPagesOnLeft)
      ? (vue.openBlock(), vue.createElementBlock("li", _hoisted_4$2, [
          vue.createVNode(_component_doro_button, {
            size: "sm",
            variation: $props.unSelectedVariation
          }, {
            default: vue.withCtx(() => [
              _hoisted_5$2
            ]),
            _: 1 /* STABLE */
          }, 8 /* PROPS */, ["variation"])
        ]))
      : vue.createCommentVNode("v-if", true),
    (vue.openBlock(true), vue.createElementBlock(vue.Fragment, null, vue.renderList($options.displayedPages, (page) => {
      return (vue.openBlock(), vue.createElementBlock("li", null, [
        vue.createVNode(_component_doro_button, {
          size: "sm",
          onClick: page.onClick,
          variation: page.isCurrentPage ? $props.selectedVariation : $props.unSelectedVariation
        }, {
          default: vue.withCtx(() => [
            vue.createTextVNode(vue.toDisplayString(page.label), 1 /* TEXT */)
          ]),
          _: 2 /* DYNAMIC */
        }, 1032 /* PROPS, DYNAMIC_SLOTS */, ["onClick", "variation"])
      ]))
    }), 256 /* UNKEYED_FRAGMENT */)),
    ($options.hasHiddenPagesOnRight)
      ? (vue.openBlock(), vue.createElementBlock("li", _hoisted_6$1, [
          vue.createVNode(_component_doro_button, {
            size: "sm",
            variation: $props.unSelectedVariation
          }, {
            default: vue.withCtx(() => [
              _hoisted_7$1
            ]),
            _: 1 /* STABLE */
          }, 8 /* PROPS */, ["variation"])
        ]))
      : vue.createCommentVNode("v-if", true),
    ($props.showArrows)
      ? (vue.openBlock(), vue.createElementBlock("li", _hoisted_8, [
          vue.createVNode(_component_doro_button, {
            size: "sm",
            variation: $props.unSelectedVariation,
            disabled: $props.currentPage === $options.totalPages
          }, {
            default: vue.withCtx(() => [
              vue.renderSlot(_ctx.$slots, "arrow-right", {}, () => [
                _hoisted_9
              ])
            ]),
            _: 3 /* FORWARDED */
          }, 8 /* PROPS */, ["variation", "disabled"])
        ]))
      : vue.createCommentVNode("v-if", true)
  ]))
}

script$4.render = render$4;
script$4.__file = "src/components/doro-pagination.vue";

var script$3 = {
    name: 'doro-select',
    components:{
        DoroDropdown: script$8,
        DoroInput: script$7,
        DoroChip: script$9
    },
    watch:{
        multiple(newVal){
            if(newVal){
                this.handleInput(this.modelValue);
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
        window.addEventListener('resize', this.handleDocumentResize);
        this.handleDocumentResize();
    },
    beforeUnmount(){
        window.removeEventListener('resize', this.handleDocumentResize);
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
                this.handleClick();
                this.searchInputValue = value;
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
            this.triggerWidth  = this.$refs['trigger'].$el.offsetWidth;
        },
        handleInput(value){
            if(this.multiple){
                value = Array.isArray(this.modelValue) ? this.addToValueArrayIfNotPresent(value) : [ value ];
            }
            this.$emit('update:modelValue', value);
            this.$refs.dropdown.close();
        },
        addToValueArrayIfNotPresent(value){
            const found = this.modelValue.some((i)=>i[this.valueKey] === value[this.valueKey]);
            return !found ? [...this.modelValue , value] : this.modelValue
        },
        handleClick(event = null){
            if(event !== null){
                event.stopPropagation();
            }
            this.$refs['trigger-wrapper'].click();
        },
        handleFocus(){
            this.isFocus = true;
            this.handleClick();
        },
        handleBlur(){
            this.isFocus = false;
            this.searchInputValue = "";
        },
        removeValue(value){
            this.$emit('update:modelValue', this.modelValue.filter((i)=>i[this.valueKey] !== value[this.valueKey]));
        }
    }
};

const _hoisted_1$3 = { ref: "trigger-wrapper" };
const _hoisted_2$1 = {
  key: 0,
  class: "pos-relative dropdown-trigger-wrapper"
};
const _hoisted_3$1 = {
  key: 0,
  class: "pos-absolute",
  style: {"left":".6rem","top":".6rem"}
};
const _hoisted_4$1 = {
  key: 1,
  class: "pos-relative dropdown-trigger-wrapper mb-100"
};
const _hoisted_5$1 = { class: "d-inline-block pos-absolute" };
const _hoisted_6 = ["onClick"];
const _hoisted_7 = ["onClick"];

function render$3(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_doro_input = vue.resolveComponent("doro-input");
  const _component_doro_chip = vue.resolveComponent("doro-chip");
  const _component_doro_dropdown = vue.resolveComponent("doro-dropdown");

  return (vue.openBlock(), vue.createElementBlock("div", {
    class: "doro-select-wrapper",
    style: vue.normalizeStyle($options.style)
  }, [
    vue.createVNode(_component_doro_dropdown, {
      ref: "dropdown",
      class: "select-trigger",
      width: $data.triggerWidth
    }, {
      trigger: vue.withCtx(() => [
        vue.createElementVNode("div", _hoisted_1$3, [
          (!$options.isMultiple)
            ? (vue.openBlock(), vue.createElementBlock("div", _hoisted_2$1, [
                (!$data.isFocus)
                  ? (vue.openBlock(), vue.createElementBlock("span", _hoisted_3$1, vue.toDisplayString($options.currentValue), 1 /* TEXT */))
                  : vue.createCommentVNode("v-if", true),
                vue.createVNode(_component_doro_input, {
                  ref: "trigger",
                  class: vue.normalizeClass({'mouse-cursor-pointer':!$data.isFocus}),
                  modelValue: $options.searchValue,
                  "onUpdate:modelValue": _cache[0] || (_cache[0] = $event => (($options.searchValue) = $event)),
                  onClick: $options.handleClick,
                  onFocus: $options.handleFocus,
                  onBlur: $options.handleBlur
                }, null, 8 /* PROPS */, ["class", "modelValue", "onClick", "onFocus", "onBlur"])
              ]))
            : (vue.openBlock(), vue.createElementBlock("div", _hoisted_4$1, [
                vue.createVNode(_component_doro_input, {
                  ref: "trigger",
                  onClick: $options.handleClick,
                  class: vue.normalizeClass({'mouse-cursor-pointer':!$data.isFocus}),
                  modelValue: $options.searchValue,
                  "onUpdate:modelValue": _cache[1] || (_cache[1] = $event => (($options.searchValue) = $event)),
                  onFocus: $options.handleFocus,
                  onBlur: $options.handleBlur
                }, null, 8 /* PROPS */, ["onClick", "class", "modelValue", "onFocus", "onBlur"]),
                vue.createElementVNode("div", _hoisted_5$1, [
                  (vue.openBlock(true), vue.createElementBlock(vue.Fragment, null, vue.renderList($props.modelValue, (val) => {
                    return (vue.openBlock(), vue.createBlock(_component_doro_chip, {
                      class: "mr-50",
                      key: val[$props.valueKey]
                    }, {
                      default: vue.withCtx(() => [
                        vue.createTextVNode(vue.toDisplayString(val[$props.labelKey]) + " ", 1 /* TEXT */),
                        vue.createElementVNode("span", {
                          class: "ml-25 mouse-cursor-pointer",
                          onClick: $event => ($options.removeValue(val))
                        }, "×", 8 /* PROPS */, _hoisted_6)
                      ]),
                      _: 2 /* DYNAMIC */
                    }, 1024 /* DYNAMIC_SLOTS */))
                  }), 128 /* KEYED_FRAGMENT */))
                ])
              ]))
        ], 512 /* NEED_PATCH */)
      ]),
      default: vue.withCtx(() => [
        (vue.openBlock(true), vue.createElementBlock(vue.Fragment, null, vue.renderList($options.selectOptions, (option, index) => {
          return (vue.openBlock(), vue.createElementBlock("div", {
            key: index,
            class: "bg-transparent bg-hover-primary-500 text-gray-800 text-hover-white px-1 dropdown-option",
            onClick: ()=>$options.handleInput(option)
          }, vue.toDisplayString(option[$props.labelKey]), 9 /* TEXT, PROPS */, _hoisted_7))
        }), 128 /* KEYED_FRAGMENT */))
      ]),
      _: 1 /* STABLE */
    }, 8 /* PROPS */, ["width"])
  ], 4 /* STYLE */))
}

script$3.render = render$3;
script$3.__file = "src/components/doro-select.vue";

var script$2 = {
    name: 'doro-switch',
    props:{
        modelValue:{
            type:Boolean,
            default: false
        },
        disabled:{
            type: Boolean,
            default: false
        }
    },
    methods:{
        handleMouseDown(){
            if(this.disabled){
                return
            }
            this.$emit('input', !this.modelValue);
            this.$emit('update:modelValue', !this.modelValue);
        }
    }
};

const _hoisted_1$2 = /*#__PURE__*/vue.createElementVNode("div", { class: "lever" }, null, -1 /* HOISTED */);

function render$2(_ctx, _cache, $props, $setup, $data, $options) {
  return (vue.openBlock(), vue.createElementBlock("label", {
    onMousedown: _cache[1] || (_cache[1] = (...args) => ($options.handleMouseDown && $options.handleMouseDown(...args))),
    class: vue.normalizeClass(["switch pos-relative d-flex flex-row", { 'switch-on':$props.modelValue , 'no-pointer-events op-60': $props.disabled}])
  }, [
    _hoisted_1$2,
    vue.withDirectives(vue.createElementVNode("input", {
      type: "checkbox",
      "onUpdate:modelValue": _cache[0] || (_cache[0] = $event => ((_ctx.modalValue) = $event)),
      class: "op-60 pos-absolute"
    }, null, 512 /* NEED_PATCH */), [
      [vue.vModelCheckbox, _ctx.modalValue]
    ])
  ], 34 /* CLASS, HYDRATE_EVENTS */))
}

script$2.render = render$2;
script$2.__file = "src/components/doro-switch.vue";

var script$1 = {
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
};

const _hoisted_1$1 = ["value", "checked"];

function render$1(_ctx, _cache, $props, $setup, $data, $options) {
  return (vue.openBlock(), vue.createElementBlock("label", {
    class: vue.normalizeClass(["radio-button pos-relative pl-200 cursor-pointer", {'checked':$options.isChecked}]),
    style: vue.normalizeStyle($options.style)
  }, [
    vue.createTextVNode(vue.toDisplayString($props.label) + " ", 1 /* TEXT */),
    vue.withDirectives(vue.createElementVNode("input", vue.mergeProps({
      type: "radio",
      ref: "radio",
      class: "pos-absolute"
    }, _ctx.$attrs, {
      "onUpdate:modelValue": _cache[0] || (_cache[0] = $event => (($props.modelValue) = $event)),
      value: $props.value,
      checked: $options.isChecked
    }), null, 16 /* FULL_PROPS */, _hoisted_1$1), [
      [vue.vModelRadio, $props.modelValue]
    ])
  ], 6 /* CLASS, STYLE */))
}

script$1.render = render$1;
script$1.__file = "src/components/doro-radio-button.vue";

var components = { Button: script$b, Checkbox: script$a, Chip: script$9, Dropdown: script$8, Input: script$7, Modal: script$6, OffCanvas: script$5, Radio: script$1 , Select: script$3, Switch: script$2 , Pagination: script$4 };

/**
 * Returns a function, that, when invoked, will only be triggered at most once during a given window of time. 
 * Normally, the throttled function will run as much as it can, without ever going more than once per wait duration;
 *  but if you’d like to disable the execution on the leading edge, pass {leading: false}. 
 * To disable execution on the trailing edge, ditto.
 * @param {Function} func Function to be called
 * @param {Number=1000} wait Time to be waited
 * @param {object={}} options
 * @return {Function}
 * @usage
 *   throttle(()=>{...} , 500);
 */
 function throttle(func, wait, options= {}) {
    var timeout, context, args, result;
    var previous = 0;
  
    var later = function() {
      previous = options.leading === false ? 0 : new Date().getTime();
      timeout = null;
      result = func.apply(context, args);
      if (!timeout) context = args = null;
    };
  
    var throttled = function() {
      var _now = new Date().getTime();
      if (!previous && options.leading === false) previous = _now;
      var remaining = wait - (_now - previous);
      context = this;
      args = arguments;
      if (remaining <= 0 || remaining > wait) {
        if (timeout) {
          clearTimeout(timeout);
          timeout = null;
        }
        previous = _now;
        result = func.apply(context, args);
        if (!timeout) context = args = null;
      } else if (!timeout && options.trailing !== false) {
        timeout = setTimeout(later, remaining);
      }
      return result;
    };
  
    throttled.cancel = function() {
      clearTimeout(timeout);
      previous = 0;
      timeout = context = args = null;
    };
  
    return throttled;
  }

var script = {
    components:{
        doroModal: script$6,
        doroButton: script$b
    },
    mounted(){
        document.body.addEventListener('doro-show-dialog', this.handleOpenDialogEvent);
    },
    beforeUnmount(){
        document.body.removeEventListener('doro-show-dialog', this.handleOpenDialogEvent);
    },
    data(){
        return   {
            showDialog: false,
            showCancel : false,
            dialog: ''
        }
    },
    methods:{
        handleOpenDialogEvent( event ){
            this.shouldReturn = event.detail.showCancel;
            this.dialog = event.detail.dialog;
            this.showDialog = true;
        },
        resolve(){
            const event = new CustomEvent('doro-close-dialog', {detail: true});
            document.body.dispatchEvent(event);
            this.showDialog = false;
        },
        reject(){
            const event = new CustomEvent('doro-close-dialog', {detail: false});
            document.body.dispatchEvent(event);
            this.showDialog = false;
        }
    }
};

const _hoisted_1 = { class: "d-flex flex-column" };
const _hoisted_2 = { class: "d-flex px-100 pt-250 pb-100" };
const _hoisted_3 = { class: "d-flex flex-row pb-100 px-100" };
const _hoisted_4 = /*#__PURE__*/vue.createTextVNode("Aceptar");
const _hoisted_5 = /*#__PURE__*/vue.createTextVNode("Cancelar");

function render(_ctx, _cache, $props, $setup, $data, $options) {
  const _component_doro_button = vue.resolveComponent("doro-button");
  const _component_doro_modal = vue.resolveComponent("doro-modal");

  return (vue.openBlock(), vue.createBlock(_component_doro_modal, {
    open: $data.showDialog,
    onClose: $options.reject
  }, {
    default: vue.withCtx(() => [
      vue.createElementVNode("div", _hoisted_1, [
        vue.createElementVNode("div", _hoisted_2, [
          vue.createElementVNode("p", null, vue.toDisplayString($data.dialog), 1 /* TEXT */)
        ]),
        vue.createElementVNode("div", _hoisted_3, [
          vue.createVNode(_component_doro_button, {
            variation: "primary",
            onClick: $options.resolve
          }, {
            default: vue.withCtx(() => [
              _hoisted_4
            ]),
            _: 1 /* STABLE */
          }, 8 /* PROPS */, ["onClick"]),
          ($data.showCancel)
            ? (vue.openBlock(), vue.createBlock(_component_doro_button, {
                key: 0,
                variation: "light",
                class: "ml-auto mr-0",
                onClick: $options.reject
              }, {
                default: vue.withCtx(() => [
                  _hoisted_5
                ]),
                _: 1 /* STABLE */
              }, 8 /* PROPS */, ["onClick"]))
            : vue.createCommentVNode("v-if", true)
        ])
      ])
    ]),
    _: 1 /* STABLE */
  }, 8 /* PROPS */, ["open", "onClose"]))
}

script.render = render;
script.__file = "src/components/api/doro-dialog.vue";

const injectApi = ()=>{
    const apiRoot = document.createElement('div');
    const apiId = 'doro-id-'+(new Date().getTime());
    apiRoot.id = apiId;
    document.body.appendChild(apiRoot);
    vue.createApp({name:'doro-api', ...script}).mount(`#${apiId}`);
};

const confirm = (question = null) =>{
    if(question === null){
        return
    }

    const options = {
        showCancel: true,
        dialog : question
    };

    return new Promise((resolve, reject)=>{
        document.body.addEventListener('doro-close-dialog', (event)=>{
            event.detail ? resolve(true) : reject(false);
        }, { once: true } );
        document.body.dispatchEvent( new CustomEvent('doro-show-dialog', {detail: options}) );
    })
};

const alert = (question = null)=>{
    if(question === null){
        return
    }

    const options = {
        showCancel: false,
        dialog : question
    };

    return new Promise((resolve)=>{
        document.body.addEventListener('doro-close-dialog', (event)=>{
            resolve( event.detail ); 
        }, { once: true } );
        document.body.dispatchEvent( new CustomEvent('doro-show-dialog', {detail: options}) );
    })
};

const plugin = {
  install (Vue) {
    injectApi();
    for (const prop in components) {
      const component = components[prop];
      Vue.component(component.name, component);
    }
    Vue.config.globalProperties.$debounce = debounce;
    Vue.config.globalProperties.$throttle = throttle;
    Vue.config.globalProperties.$alert = alert;
    Vue.config.globalProperties.$confirm = confirm;
  }
};

module.exports = plugin;
