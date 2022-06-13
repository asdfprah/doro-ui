const toUnixTimestamp = (date) =>{
    return parseInt(date.getTime() / 1000).toFixed(0)
}

const is_date = (date)=>{
    return date instanceof Date
}

const after_date = (date1, date2) =>{
    if(!is_date(date1)){
        date1 = new Date(date1)
    }
    if(!is_date(date2)){
        date2 = new Date(date2)
    }
    return date1 > date2
}

const after_or_equal_date = (date1, date2) =>{
    if(!is_date(date1)){
        date1 = new Date(date1)
    }
    if(!is_date(date2)){
        date2 = new Date(date2)
    }
    return date1 >= date2
}

const before_date = (date1, date2) =>{
    if(!is_date(date1)){
        date1 = new Date(date1)
    }
    if(!is_date(date2)){
        date2 = new Date(date2)
    }
    return date1 < date2
}


const before_or_equal_date = (date1, date2) =>{
    if(!is_date(date1)){
        date1 = new Date(date1)
    }
    if(!is_date(date2)){
        date2 = new Date(date2)
    }
    return date1 <= date2
}



const date_equals = (date1, date2)=>{
    if(!is_date(date1)){
        date1 = new Date(date1)
    }
    if(!is_date(date2)){
        date2 = new Date(date2)
    }
    return toUnixTimestamp(date1) === toUnixTimestamp(date2)
}

export { after_or_equal_date , after_date , before_date, before_or_equal_date,date_equals, is_date }
