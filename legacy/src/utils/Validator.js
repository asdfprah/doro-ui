import validators from './validations/index.js'

export default class Validator{
    #rules
    #validators
    constructor(rules){
        this.#rules =  rules.split('|')
        this.#validators = validators
        console.log(this.#validators)
    }

    processValidation(value){
        if(!this.#rules){
            return { valid:true, errors:[] }
        }
        if(this.#rules.includes('nullable') && value===null){
            return { valid:true, errors:[] }
        }
        const errors = []
        this.#rules.forEach( ( rule )=>{
            const parseResult =  rule.split(':')
            const valid = parseResult.length === 1 ? this.#validators[parseResult[0]](value) : this.#validators[parseResult[0]](value , parseResult[1])
            if( !valid ){
                errors.push(parseResult[0])
            }
        })
        return { valid : errors.length === 0 , errors: errors }
    }

    static validate(rules, value){
        const instance = new Validator(rules)
        return instance.processValidation(value)
    }
}