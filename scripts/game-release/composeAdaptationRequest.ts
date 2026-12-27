import type {ReportedFinding} from './parseReportedFinding.ts';

export function composeAdaptationRequest(findings: ReportedFinding[]): string {
  const [{release, build}] = findings;
  return [
    `Adapt the code to release ${release} of the game, Steam build ${build}.`,
    `The game release watch found, each finding opening on its key: ${findings.map(({line}) => `\`${line}\``).join('; ')}.`,
    `The plan holds one \`MILESTONE\` of \`STATUS active\`, its \`TITLE\` being \`game-release-${release}\`, followed by \`-2\`, \`-3\` and so on when a milestone of the corpus already bears it.`,
    'Its tasks are all of `STATUS todo` with their `TYPE`, a task of `TYPE fix` with its `CORRECTS`; each names in a `SOURCE` the key of every finding it answers, and every finding is answered by a task.',
    'A choice the findings do not settle, such as how a new field merges, is neither assumed nor left out of the plan: a `RATIONALE` of the task that depends on it states it, opening on "To rule before the merge:", with the options and the one recommended.',
    '`agents/jeu-lire.md` says how the game is read and which task delivers the fingerprint of the release.',
    'The owner rules the choices in the pull request of the plan; its merge ratifies the tasks, which brigade then delivers.'
  ].join(' ');
}
