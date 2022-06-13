const max_length = (subject, length)=>{
    return subject.length <= length
}

const min_length = (subject, length)=>{
    return subject.length >= length
}

const alpha = (subject) =>{
    return /^[a-z]+$/i.test(subject)
}

const alpha_dash = (subject) =>{
    return /^[a-z_-]*$/i.test(subject)
}

const alpha_numeric = (subject) =>{
    return /^[a-z0-9]*$/i.test(subject)
}

const email = (subject)=>{
    return /^\S+@\S+\.\S+$/.test(subject)
}

export {alpha, alpha_dash, alpha_numeric, email,max_length, min_length}