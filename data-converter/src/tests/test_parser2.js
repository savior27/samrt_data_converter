import { parseUnstructuredText } from '../utils/parser.js';

const test4 = `CLUSTER NAME
LMTD AM
MTD AM
%MOM AM
LMTD VALUE
M-Val MTD
%MoM M-VAL
EVD LMTD
EVD MTD
%MOM EVD
%MPESA LMTD %
MPESA MTD
%MoM
Aman
166
173
4%
1,046,511
1,127,072
8%
270,430
293,930
9%
80%
79%
0%
Bonga
245
255
4%
574,060
600,221
5%
1,003,175
1,100,100
10%
36%
35%
-1%`;

console.log("Test 4 (Flattened):", JSON.stringify(parseUnstructuredText(test4), null, 2));
