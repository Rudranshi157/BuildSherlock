import {XMLParser} from "fast-xml-parser";

export const parseJUnitReport = (xmlContent) => {
    const parser = new XMLParser({
        ignoreAttributes: false,
    });
    let parsed = parser.parse(xmlContent);
    const testCases = Array.isArray(parsed.testsuites.testcase)
        ? parsed.testsuites.testcase
        : [parsed.testsuites.testcase];
    const result = testCases.map((testCase) => {
        return {
            name: testCase["@_name"],
            file : testCase["@_file"],
            time : Number(testCase["@_time"]),
            status : testCase.failure ? "failed" : 'passed',
            failureMessage : testCase.failure ? testCase["@_failure"] : null
        }
    });

    let totalTests = result.length;
    let passedTests = result.filter(test => test.status === "passed").length;
    let failedTests = result.filter(test => test.status === "failed").length;
    let totalExecutionTime = result.reduce((accumulator, currentValue) => {
        return accumulator + currentValue.time;
    }, 0);

    const summary = {
        totalTests, 
        passedTests, 
        failedTests, 
        totalExecutionTime
    }
  
    return {result, summary};
};