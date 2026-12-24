import assert from "node:assert";
import { isOffensive } from "../src/namefilter.js";

for (const n of ["fuck", "f_u_c_k", "Fu1ck", "sh1t", "8itch", "Madarchod99", "xx_pendejo", "kurwa", "Myiru_king", "puta", "the_chut", "S1ktir", "Hurensohn"])
  assert.ok(isOffensive(n), "should block " + n);
for (const n of ["Aban", "vyjay", "Tester1", "_ZA", "Dickson", "Peacock", "Cassie", "Grape", "Computer", "Chutney", "Gandalf", "Lauren", "Sunnyboy", "Bitesize", "Shibani", "Kundan", "Hoera", "Lulu", "Ashok", "Pooja"])
  assert.ok(!isOffensive(n), "should allow " + n);
console.log("name filter ok");
