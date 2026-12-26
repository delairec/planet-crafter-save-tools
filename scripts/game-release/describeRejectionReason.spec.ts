import {describe, expect, it} from 'bun:test';
import {describeRejectionReason, type RejectionReason} from './describeRejectionReason.ts';

describe('describeRejectionReason', () => {
  it.each<[RejectionReason, string]>([
    [
      {code: 'unexpected-section-count', foundSectionCount: 14, expectedSectionCounts: [12, 11]},
      'the save holds 14 sections instead of 12 or 11'
    ],
    [
      {code: 'too-few-section-entries', section: {name: 'globalMetadata', index: 0}, foundEntryCount: 0, minimumEntryCount: 1},
      'globalMetadata: fewer entries than the minimum of 1'
    ],
    [
      {code: 'field-of-wrong-type', section: {name: 'players', index: 2}, entryIndex: 3, fieldPath: '/cameraView', expectedType: 'integer'},
      'players/cameraView: not of type integer'
    ],
    [
      {code: 'missing-field', section: {name: 'players', index: 2}, entryIndex: 3, fieldPath: '', missingFieldName: 'cameraView'},
      'players: the field cameraView is missing'
    ],
    [
      {code: 'value-below-minimum', section: {name: 'players', index: 2}, entryIndex: 3, fieldPath: '/cameraView', minimum: 0},
      'players/cameraView: below the minimum of 0'
    ],
    [
      {code: 'value-above-maximum', section: {name: 'players', index: 2}, entryIndex: 3, fieldPath: '/cameraView', maximum: 9},
      'players/cameraView: above the maximum of 9'
    ],
    [
      {code: 'value-not-matching-pattern', section: {name: 'players', index: 2}, entryIndex: 3, fieldPath: '/id', pattern: '^\\d+$'},
      'players/id: does not match the pattern ^\\d+$'
    ],
    [
      {code: 'missing-dependent-field', section: {name: 'inventories', index: 4}, entryIndex: 3, fieldPath: '', missingFieldName: 'supplyGrps', dependingFieldName: 'demandGrps'},
      'inventories: the field supplyGrps is missing beside demandGrps'
    ]
  ])('should state the broken constraint without the entry that breaks it: %j', (reason, expectedDescription) => {
    // Act
    const description = describeRejectionReason(reason);

    // Assert
    expect(description).toBe(expectedDescription);
  });

  it.each<[string, RejectionReason, string]>([
    [
      'the text of a line that is no JSON',
      {code: 'invalid-json', section: {name: 'players', index: 2}, entryIndex: 3, line: '{"name":"Salengor"'},
      'players: an entry is not valid JSON'
    ],
    [
      'the text of an entry that cannot be decoded',
      {code: 'undecodable-entry', section: {name: 'players', index: 2}, entryIndex: 3, line: '{"id":76561190000000001}'},
      'players: an entry cannot be decoded'
    ],
    [
      'the name of an unexpected field',
      {code: 'unexpected-field', section: {name: 'players', index: 2}, entryIndex: 3, fieldPath: '', unexpectedFieldName: 'Chileny'},
      'players: an unexpected field'
    ],
    [
      'the value of a number written without its decimal part',
      {code: 'float-serialization', fieldName: 'playerGaugeOxygen', serializedValue: '1234567'},
      'playerGaugeOxygen: a whole number written without its decimal part'
    ]
  ])('should leave out %s', (_leftOut, reason, expectedDescription) => {
    // Act
    const description = describeRejectionReason(reason);

    // Assert
    expect(description).toBe(expectedDescription);
  });
});
