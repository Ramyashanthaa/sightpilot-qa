export function finalReport(
  findings: any[],
  business: string,
  performance: string
) {
  console.log("\n-- QA report --");

  if (findings.length === 0) {
    console.log("no issues found");
  } else {
    const uniqueFindings = findings.filter(
      (issue, index, self) =>
        index ===
        self.findIndex(
          f =>
            f.category === issue.category &&
            f.element === issue.element &&
            f.issue === issue.issue
        )
    );

    uniqueFindings.forEach(issue => {
      console.log(
        `[${issue.severity}] [${issue.category}] ${issue.element}`
      );
      console.log(`Issue: ${issue.issue}`);

      if (issue.impact) {
        console.log(`Impact: ${issue.impact}`);
      }

      if (issue.recommendation) {
        console.log(`Recommendation: ${issue.recommendation}`);
      }

    });

  }

  console.log("Business:", business);
  console.log("Performance:", performance);
}