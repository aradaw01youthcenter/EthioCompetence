import { assertEquals } from "jsr:@std/assert@1";
import { meetsPassThreshold, scorePercent } from "../../../src/features/quizzes/quizRules.ts";
Deno.test("exclusive threshold: exactly 70 fails, above 70 passes",()=>{assertEquals(meetsPassThreshold(70),false);assertEquals(meetsPassThreshold(70.01),true);assertEquals(meetsPassThreshold(80),true);});
Deno.test("threshold rejects non-finite and out-of-range scores",()=>{assertEquals(meetsPassThreshold(Number.NaN),false);assertEquals(meetsPassThreshold(Number.POSITIVE_INFINITY),false);assertEquals(meetsPassThreshold(101),false);assertEquals(meetsPassThreshold(-1),false);});
Deno.test("percentage calculation validates counts and rounds to two decimals",()=>{assertEquals(scorePercent(4,5),80);assertEquals(scorePercent(2,3),66.67);});
