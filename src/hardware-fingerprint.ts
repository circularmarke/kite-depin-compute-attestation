import { ethers } from "ethers";

/**
 * Hardware specification used to derive a deterministic node fingerprint.
 */
export interface HardwareSpec {
  /** Chipset or accelerator model identifier, e.g. "NVIDIA H100". */
  chipset: string;
  /** Total video memory available to the node, in megabytes. */
  vramMb: number;
  /** Discrete compute tier used by the protocol; higher values indicate more capacity. */
  flopsTier: number;
}

/** Minimum VRAM (in MB) required for decent LLM inference. */
const MIN_VRAM_MB = 16384;

/** Minimum FLOPS tier required for decent LLM inference. */
const MIN_FLOPS_TIER = 1;

/**
 * Derives and validates hardware fingerprints for DePIN compute nodes.
 */
export class HardwareFingerprintEngine {
  /**
   * Generates a deterministic fingerprint for a node's hardware and TEE measurement.
   *
   * The fingerprint is a Solidity-compatible packed Keccak-256 hash of the chipset,
   * VRAM, FLOPS tier, and TEE measurement, so identical inputs always produce the
   * same value across off-chain and on-chain verification.
   *
   * @param spec - Hardware specification of the node.
   * @param teeMeasurement - Attestation measurement reported by the node's TEE.
   * @returns Hex-encoded Keccak-256 fingerprint.
   */
  public static generateFingerprint(spec: HardwareSpec, teeMeasurement: string): string {
    return ethers.solidityPackedKeccak256(
      ["string", "uint256", "uint256", "string"],
      [spec.chipset, spec.vramMb, spec.flopsTier, teeMeasurement]
    );
  }

  /**
   * Checks whether a node meets the minimum capacity required for LLM inference.
   *
   * Requires at least 16 GB of VRAM (16384 MB) and a FLOPS tier of 1 or higher.
   *
   * @param spec - Hardware specification to validate.
   * @returns `true` when the node satisfies the minimum capacity thresholds.
   */
  public static validateMinimumCapacity(spec: HardwareSpec): boolean {
    // Minimum 16GB VRAM for decent LLM inference
    return spec.vramMb >= MIN_VRAM_MB && spec.flopsTier >= MIN_FLOPS_TIER;
  }
}
