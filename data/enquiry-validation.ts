export function enquiryValidity(fields: Record<string, unknown>) {
  function text(value: unknown, maximum: number): value is string {
    return typeof value === "string" && !!value.trim() && value.length <= maximum;
  }
  const {name, phone, email, subject, message} = fields;
  return [
    text(name,120) && !/[\x00-\x1f]/.test(name),
    text(phone,32) && /^(?:\+?[1-9]\d{6,14}|0\d{9,10})$/.test(phone.trim().replace(/[ ()-]/g,"")),
    text(email,254) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email),
    text(subject,240) && !/[\r\n]/.test(subject),
    text(message,5000),
  ];
}
