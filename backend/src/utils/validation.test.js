import {describe,it,expect} from 'vitest';
import {reportRanges,summarizeReadings,validateReading} from './validation.js';
describe('reading validation',()=>{
  const good={date:'2026-10-15',slot:'After lunch',value:110};
  it('returns exact required-value message',()=>expect(validateReading({...good,value:''},new Date(2026,9,15))).toBe('Please enter a glucose value.'));
  it('rejects fractional and out-of-range values',()=>expect(validateReading({...good,value:39},new Date(2026,9,15))).toBe('Value must be between 40 and 600 mg/dl.'));
  it('rejects a future date in local calendar terms',()=>expect(validateReading({...good,date:'2026-10-16'},new Date(2026,9,15,23))).toBe('Date cannot be in the future.'));
});
describe('report ranges and summaries',()=>{
  it('calculates selected, month-to-date, and prior-month boundaries',()=>expect(reportRanges('2026-10-15')).toEqual({daily:['2026-10-15','2026-10-15'],monthToDate:['2026-10-01','2026-10-15'],monthly:['2026-09-01','2026-09-30']}));
  it('returns the average rounded to one decimal and null metrics when empty',()=>{expect(summarizeReadings([{value:101},{value:110}], 'Daily',['2026-10-15','2026-10-15']).average).toBe(105.5);expect(summarizeReadings([], 'Daily',['2026-10-15','2026-10-15'])).toMatchObject({count:0,highest:null,lowest:null,average:null,readings:[]});});
});
