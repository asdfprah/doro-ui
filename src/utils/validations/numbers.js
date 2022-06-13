const max_value = (subject, value) =>{
    return Number(subject) <= Number(value)
}

const min_value = (subject, value) =>{
    return Number(subject) >= Number(value)
}

const is_number = (subject) =>{
    return !isNaN(subject)
}

const between_value=(subject, min , max)=>{
    return Number(min) <= Number(subject) && Number(subject) <= Number(max)
}

const integer=(subject)=>{
    return parseInt(subject) === subject
}

export  {min_value,max_value,between_value, integer, is_number}