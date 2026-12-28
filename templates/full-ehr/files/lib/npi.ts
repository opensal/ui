/** True for a number that can be an NPI: ten digits, and the last one fits the others. It says nothing about who has it. */
export function isNpi(n: string) {
  if (!/^[12]\d{9}$/.test(n)) return false
  const sum = [...`80840${n}`].reverse().reduce((t, d, i) => { const x = +d * (i % 2 ? 2 : 1); return t + (x > 9 ? x - 9 : x) }, 0)
  return sum % 10 === 0
}
