import {describe, expect, it} from 'bun:test';
import {parseReportedFinding, type ReportedFinding} from './parseReportedFinding.ts';

describe('parseReportedFinding', () => {
  describe('When the line is a finding of the detection', () => {
    it('should read its key, the installed release and the Steam build', () => {
      // Arrange
      const line = 'rejected-saves/2.210/0a1b2c3d4e5f: 2 save(s) of release 2.210 rejected: players/cameraView: not of type integer (installed release 2.300, Steam build 30000001)';

      // Act
      const finding = parseReportedFinding(line);

      // Assert
      expect<ReportedFinding>(finding).toEqual({
        key: 'rejected-saves/2.210/0a1b2c3d4e5f',
        release: '2.300',
        build: '30000001',
        line: 'rejected-saves/2.210/0a1b2c3d4e5f: 2 save(s) of release 2.210 rejected: players/cameraView: not of type integer (installed release 2.300, Steam build 30000001)'
      });
    });
  });

  describe('When the line is not a finding', () => {
    it.each([
      ['no key', 'the corpus declares no GAME_RELEASE (installed release 2.300, Steam build 30000001)'],
      ['no installed release', 'undeclared-release/2.300: the corpus declares no GAME_RELEASE 2.300']
    ])('should refuse a line with %s', (_defect, line) => {
      // Act
      const parseLine = () => parseReportedFinding(line);

      // Assert
      expect(parseLine).toThrow(`the detection printed a line that is no finding: ${line}`);
    });
  });
});
