const REPORTED_FINDING = /^(\S+): .+ \(installed release (\S+), Steam build (\S+)\)$/;

export interface ReportedFinding {
  key: string;
  release: string;
  build: string;
  line: string;
}

export function parseReportedFinding(line: string): ReportedFinding {
  const reportedFinding = REPORTED_FINDING.exec(line);
  if (reportedFinding === null) {
    throw new Error(`the detection printed a line that is no finding: ${line}`);
  }
  const [, key, release, build] = reportedFinding;
  return {key, release, build, line};
}
