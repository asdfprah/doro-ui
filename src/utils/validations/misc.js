const is_boolean = (subject) =>{
    const booleans = ['1', '0', 1, 0, true, false]
    return booleans.includes(subject)
}

const different = (subject, differentThan) =>{
    return subject !== differentThan
}

export {is_boolean, different}