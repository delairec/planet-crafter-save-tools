import type {ValidationIssueResponse} from '../../packages/core-mapping/src/save/application/responses/ValidationIssueResponse.ts';
import type {UnreadableLineResponse} from '../../packages/core-mapping/src/save/application/responses/UnreadableLineResponse.ts';

export type RejectionReason = ValidationIssueResponse | UnreadableLineResponse;

type RejectionReasonDescribers = {
  [Code in RejectionReason['code']]: (reason: Extract<RejectionReason, {code: Code}>) => string
};

interface FieldLocation {
  section: {name: string};
  fieldPath: string;
}

function locateField({section, fieldPath}: FieldLocation): string {
  return `${section.name}${fieldPath}`;
}

const describersByCode: RejectionReasonDescribers = {
  'unexpected-section-count': ({foundSectionCount, expectedSectionCounts}) =>
    `the save holds ${foundSectionCount} sections instead of ${expectedSectionCounts.join(' or ')}`,
  'too-few-section-entries': ({section, minimumEntryCount}) => `${section.name}: fewer entries than the minimum of ${minimumEntryCount}`,
  'invalid-json': ({section}) => `${section.name}: an entry is not valid JSON`,
  'undecodable-entry': ({section}: UnreadableLineResponse) => `${section.name}: an entry cannot be decoded`,
  'field-of-wrong-type': ({expectedType, ...location}) => `${locateField(location)}: not of type ${expectedType}`,
  'missing-field': ({missingFieldName, ...location}) => `${locateField(location)}: the field ${missingFieldName} is missing`,
  'unexpected-field': location => `${locateField(location)}: an unexpected field`,
  'value-below-minimum': ({minimum, ...location}) => `${locateField(location)}: below the minimum of ${minimum}`,
  'value-above-maximum': ({maximum, ...location}) => `${locateField(location)}: above the maximum of ${maximum}`,
  'value-not-matching-pattern': ({pattern, ...location}) => `${locateField(location)}: does not match the pattern ${pattern}`,
  'missing-dependent-field': ({missingFieldName, dependingFieldName, ...location}) =>
    `${locateField(location)}: the field ${missingFieldName} is missing beside ${dependingFieldName}`,
  'float-serialization': ({fieldName}) => `${fieldName}: a whole number written without its decimal part`
};

export function describeRejectionReason(reason: RejectionReason): string {
  const describe = describersByCode[reason.code] as (reason: RejectionReason) => string;
  return describe(reason);
}
