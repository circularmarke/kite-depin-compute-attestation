import { ethers } from "ethers";

/**
 * A deterministic Proof-of-Physical-Compute (POPC) challenge issued to a node.
 */
export interface POPCChallenge {
  /** Unique identifier derived from the challenge seed. */
  challengeId: string;
  /** Hex-encoded seed binding the challenge to a node and slot. */
  seed: string;
  /** Number of leading zero hex characters required in the solution hash. */
  difficulty: number;
}

/**
 * Engine for generating and verifying POPC challenges used to attest that a
 * DePIN node performed physical compute for a given slot.
 */
export class POPCChallengeEngine {
  /**
   * Generates a deterministic challenge for a node at a specific slot.
   *
   * The seed is computed as `keccak256(abi.encodePacked(nodeId, slot))`, so the
   * same `(nodeId, slot)` pair always yields the same challenge. The returned
   * `challengeId` is the keccak256 hash of the seed and `difficulty` defaults
   * to 4 leading zero hex characters.
   *
   * @param nodeId - Identifier of the node being challenged.
   * @param slot - Slot number the challenge is bound to.
   * @returns The generated POPC challenge.
   */
  public static generateChallenge(nodeId: string, slot: number): POPCChallenge {
    const seed = ethers.solidityPackedKeccak256(["string", "uint256"], [nodeId, slot]);
    return {
      challengeId: ethers.id(seed),
      seed,
      difficulty: 4,
    };
  }

  /**
   * Verifies a candidate solution against a POPC challenge.
   *
   * The solution hash is computed as
   * `keccak256(abi.encodePacked(challenge.seed, solution))`. Verification
   * succeeds when the hash begins with `challenge.difficulty` zero hex
   * characters. This check is stateless and does not mutate the challenge.
   *
   * @param challenge - The challenge the solution is being verified against.
   * @param solution - Candidate solution string provided by the node.
   * @returns `true` if the solution satisfies the challenge difficulty, otherwise `false`.
   */
  public static verifyProofOfPhysicalCompute(
    challenge: POPCChallenge,
    solution: string
  ): boolean {
    const hash = ethers.solidityPackedKeccak256(
      ["string", "string"],
      [challenge.seed, solution]
    );
    return hash.slice(2, 2 + challenge.difficulty) === "0".repeat(challenge.difficulty);
  }
}
