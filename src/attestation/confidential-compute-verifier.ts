import crypto from 'crypto';

export interface TeeAttestationReport {
  enclaveMeasurement: string;
  reportDataHex: string;
  signedQuoteBase64: string;
  timestamp: number;
}

export class ConfidentialComputeVerifier {
  public static verifyReportHash(expectedHash: string, actualReportDataHex: string): boolean {
    const cleanActual = actualReportDataHex.startsWith('0x') ? actualReportDataHex.slice(2) : actualReportDataHex;
    const cleanExpected = expectedHash.startsWith('0x') ? expectedHash.slice(2) : expectedHash;
    return cleanActual.toLowerCase() === cleanExpected.toLowerCase();
  }

  public static hashEnclavePayload(payload: Buffer): string {
    return crypto.createHash('sha256').update(payload).digest('hex');
  }

  public static assertVerifyReportHashEdgeCases(): void {
    const payload = Buffer.from('kite-depin-attestation');
    const digest = this.hashEnclavePayload(payload);

    if (!this.verifyReportHash(digest, `0x${digest.toUpperCase()}`)) {
      throw new Error('Expected 0x-prefixed mixed-case report hash to match digest');
    }
    if (this.verifyReportHash(digest, '0xdeadbeef')) {
      throw new Error('Expected mismatched report data to fail verification');
    }
    if (!this.verifyReportHash('', '')) {
      throw new Error('Expected empty report hashes to compare equal');
    }
  }
}
