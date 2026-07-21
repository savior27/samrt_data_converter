import { parseUnstructuredText } from '../utils/parser.js';

const test1 = `Name=Leykun
Salary=50000
Name=Abebe
Age=23
Salary=60000`;

console.log("Test 1 (Key Value):", JSON.stringify(parseUnstructuredText(test1), null, 2));

const test2 = `Name | Age | Salary | Email
Leykun | | 50000 |
Abebe | 23 | 60000 | abebe@test.com`;

console.log("Test 2 (Piped):", JSON.stringify(parseUnstructuredText(test2), null, 2));

const test3 = `Name, Age, Salary, Email
Leykun, , 50000, 
Abebe, 23, 60000, abebe@test.com`;

console.log("Test 3 (CSV):", JSON.stringify(parseUnstructuredText(test3), null, 2));
