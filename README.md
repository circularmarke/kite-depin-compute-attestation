# Kite DePIN Compute Attestation (KDCA)

<p align="center">
  <img src="assets/architecture.svg" alt="Kite DePIN Compute Attestation Architecture" width="780" />
</p>

[![License: Apache 2.0](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](LICENSE)
[![Network: Kite Chain](https://img.shields.io/badge/Kite_Chain-Testnet_%26_Mainnet-00F0FF?logo=ethereum)](https://gokite.ai)
[![Domain: DePIN & Edge AI](https://img.shields.io/badge/Domain-DePIN_Compute_Verification-8A2BE2.svg)](#depin-compute-mechanics)
[![TypeScript: 5.4](https://img.shields.io/badge/TypeScript-5.4-3178C6?logo=typescript)](https://www.typescriptlang.org)

**Kite DePIN Compute Attestation (KDCA)** is a decentralized physical infrastructure network (DePIN) verification protocol engineered specifically for **Kite Blockchain** (EIP-155: Chain IDs `2366` / `2368`).

It allows decentralized edge computing hardware (GPU clusters, NPU nodes, edge AI inference rigs) to prove physical hardware integrity (VRAM depth, FLOPS throughput, TEE enclave measurements), bond slashable staking deposits, and stream reward disbursements using Kite Chain's native **x402 micro-settlement rails**.

---

## ⚡ Core Capabilities

1. **Hardware Enclave Fingerprinting**: Validates cryptographic attestation reports (CPU/GPU TEE signatures) on-chain.
2. **Proof-of-Physical-Compute (PoPC)**: Periodic challenge-response tests ensuring nodes hold dedicated VRAM rather than spoofing synthetic responses.
3. **Automated Slashing Circuit**: Slashing malicious or dropping nodes who fail liveness and computation latency bounds.
4. **x402 Facilitator Streaming**: Continuous streaming micro-payouts for compute time delivered per second.

---

## 🛠 Smart Contracts & Client SDK

- **`contracts/KiteDePINComputeAttestation.sol`**: Solidity 0.8.24 smart contract:
  - `registerComputeNode(bytes32 hardwareFingerprint, uint256 vramMb, uint256 flopsTier)`
  - `submitComputeProof(bytes32 nodeId, bytes32 workloadHash, uint256 executionLatencyMs)`
  - `claimEarnedRewards(bytes32 nodeId)`
  - `slashNonCompliantNode(bytes32 nodeId, bytes fraudProof)`
- **`src/hardware-fingerprint.ts`**: TEE enclave signature and VRAM capacity validator.
- **`src/depin-client.ts`**: Kite Chain Viem/Ethers provider client with automated gas-free fee relayer dispatch.
- **`test/depin.test.ts`**: Comprehensive automated unit test suite.

### Contract Method Reference

| Method | Parameters | Behavior |
| --- | --- | --- |
| `registerComputeNode` | `hardwareFingerprint` (TEE-derived `bytes32`), `vramMb`, `flopsTier` | Registers a node and locks its staking bond; reverts if the fingerprint is already registered. |
| `submitComputeProof` | `nodeId`, `workloadHash`, `executionLatencyMs` | Records a PoPC response for an active challenge; reverts when latency exceeds the configured bound. |
| `claimEarnedRewards` | `nodeId` | Transfers accrued x402 streaming rewards to the node operator; reverts when the balance is zero. |
| `slashNonCompliantNode` | `nodeId`, `fraudProof` | Verifies a fraud proof and slashes the node's bond; callable only by the slashing authority. |

### Input Validation & Boundary Checks

Before any transaction is relayed, the client SDK and contract enforce defensive boundary checks so malformed or out-of-range inputs fail fast with a clear error instead of producing a wasted on-chain revert:

- **Hardware fingerprint**: must be a well-formed `bytes32` hex string (non-zero, exactly 32 bytes); malformed or truncated values are rejected by `src/hardware-fingerprint.ts`.
- **VRAM capacity (`vramMb`)**: must be a positive integer within the supported hardware range; zero, negative, or non-integer values are rejected.
- **FLOPS tier (`flopsTier`)**: must be an integer within the configured tier bounds.
- **Execution latency (`executionLatencyMs`)**: must be a non-negative integer; values exceeding the configured latency bound are rejected before submission.
- **Reward claims**: `claimEarnedRewards` reverts when the accrued balance is zero, and the client surfaces this as a typed error rather than broadcasting a no-op transaction.
- **Node identifiers**: `nodeId` and `workloadHash` values are validated as `bytes32` before being passed to the contract.

These checks are purely defensive: public method signatures and on-chain ABI remain unchanged.

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm 9+
- Access to a Kite Chain RPC endpoint (testnet chain ID `2368`, mainnet chain ID `2366`)

### Installation

```bash
git clone https://github.com/circularmarke/kite-depin-compute-attestation.git
cd kite-depin-compute-attestation
npm install
npm test
```

### Typical Node Lifecycle

1. **Fingerprint the hardware** — call `src/hardware-fingerprint.ts` to validate the TEE enclave report and derive the `bytes32` hardware fingerprint and VRAM capacity.
2. **Register the node** — submit `registerComputeNode(fingerprint, vramMb, flopsTier)` through `src/depin-client.ts`; the client relays the transaction gas-free via the fee relayer.
3. **Answer PoPC challenges** — when a challenge is issued, run the workload and call `submitComputeProof(nodeId, workloadHash, executionLatencyMs)` within the latency bound.
4. **Claim rewards** — call `claimEarnedRewards(nodeId)` to withdraw accrued x402 streaming payouts.

> **Note:** Nodes that miss liveness checks or exceed latency bounds become eligible for `slashNonCompliantNode`. Keep the enclave attestation fresh and monitor challenge windows.

---

## 📜 License

Licensed under the [Apache License, Version 2.0](LICENSE).
