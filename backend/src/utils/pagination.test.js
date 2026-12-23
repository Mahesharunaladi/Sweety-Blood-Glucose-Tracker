import {describe,it,expect} from 'vitest';
import {paginationOptions} from './pagination.js';
describe('pagination bounds',()=>{
  it('uses defaults',()=>expect(paginationOptions()).toEqual({page:1,limit:20}));
  it('clamps minimum and maximum values',()=>expect(paginationOptions({page:'0',limit:'101'})).toEqual({page:1,limit:100}));
  it('keeps supported in-range values',()=>expect(paginationOptions({page:'4',limit:'15'})).toEqual({page:4,limit:15}));
  it('does not partially parse malformed or unsafe values',()=>expect(paginationOptions({page:'2x',limit:'999999999999999999999'})).toEqual({page:1,limit:20}));
});
