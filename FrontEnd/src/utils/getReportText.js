const StatusText ={
    PENDING:"รอดำเนินการ",
    IN_PROGRESS:"อยู่ระหว่างดำเนินการ",
    RESOLVED:"ดำเนินการแล้ว"
}
    

export function getReportText (Report){
    return StatusText[Report] || Report;
}