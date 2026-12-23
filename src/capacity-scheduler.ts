export interface WorkloadAllocation {
  nodeId: string;
  batchSize: number;
  allocatedFlops: bigint;
  estimatedLatencyMs: number;
}

export class CapacityScheduler {
  public static scheduleWorkload(
    nodeId: string,
    vramMb: number,
    flopsTier: number,
    requiredTokens: number
  ): WorkloadAllocation {
    if (typeof nodeId !== "string" || nodeId.trim().length === 0) {
      throw new Error("Invalid nodeId: must be a non-empty string");
    }

    if (!Number.isFinite(vramMb)) {
      throw new Error("Invalid vramMb: must be a finite number");
    }

    if (vramMb < 16384) {
      throw new Error("Insufficient VRAM to schedule batch: 16GB required");
    }

    if (!Number.isInteger(flopsTier) || flopsTier <= 0) {
      throw new Error("Invalid flopsTier: must be a positive integer");
    }

    if (!Number.isFinite(requiredTokens) || requiredTokens <= 0) {
      throw new Error("Invalid requiredTokens: must be a positive number");
    }

    const batchSize = Math.min(Math.floor(vramMb / 2048), 32);
    const allocatedFlops = BigInt(flopsTier) * 1000000000000n; // FLOPS multiplier
    const estimatedLatencyMs = Math.max(20, Math.floor(1000 / (flopsTier * 2)));

    return {
      nodeId,
      batchSize,
      allocatedFlops,
      estimatedLatencyMs,
    };
  }
}
