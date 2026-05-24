# GenReview — Step-by-Step Deployment Guide

Deploying Intelligent Contracts on GenLayer differs from standard Ethereum contracts. Below is the battle-tested, step-by-step path to successfully deploy and run GenReview.

---

## 🛠️ Smart Contract Deployment

### Step 1: Initialize the GenLayer Studio
1. Open your browser and navigate to the **GenLayer Studio**:
   `https://studio.genlayer.com/run-debug`
2. Open the **Settings Panel** (bottom left / gear icon).
3. Click **Reset Storage** and confirm. *(This clears any cached storage collisions).*
4. Perform a **Hard Refresh** of the browser tab (`Cmd + Shift + R` or `Ctrl + F5`).

---

### Step 2: Deploy the Sanity Check Contract
*We deploy a minimal contract first to verify the consensus environment and network status are responsive.*

1. In GenLayer Studio, create a new file named `storage_test.py`.
2. Copy the contents of [storage_test.py](../contracts/storage_test.py) and paste them into the editor.
3. Click the **Deploy** button on the top right.
4. Verify the deployment:
   - **Transaction Status:** `FINALIZED`
   - **Consensus Result:** `SUCCESS`
5. In the interactive panel, click the `increment` method, and then read `get_counter` to verify state changes are correctly recording on-chain.

---

### Step 3: Deploy the Core GenReview Contract
*With the environment confirmed active, we deploy our AI verification contract.*

1. Create a new file in GenLayer Studio named `genreview.py`.
2. Copy the contents of [genreview.py](../contracts/genreview.py) and paste them into the editor.
3. Verify the **🩺 Pre-Deploy Checklist**:
   - [x] Line 1 is exactly `# v0.2.16`
   - [x] Line 2 is the `# { "Depends": "py-genlayer:..." }` dependency comment
   - [x] `__init__` constructor has NO `TreeMap()` or `DynArray()` reassignments
   - [x] No `float` types exist anywhere in public signatures
   - [x] Storage fields only use `TreeMap[K, V]` and `DynArray[T]`
   - [x] The main class is named exactly `Contract` extending `gl.Contract`
   - [x] All `gl.nondet` calls are wrapped inside `gl.vm.run_nondet_unsafe`
4. Click **Deploy**.
5. Once complete, verify the **Consensus Result** returns `SUCCESS`.
6. Copy the newly generated **Contract Address** (e.g. `0x...`).

---

## 🌐 Frontend Configuration

1. In your local codebase, navigate to the `frontend/` directory.
2. Create or modify a `.env.local` file:
   ```bash
   # GenReview/frontend/.env.local
   NEXT_PUBLIC_CONTRACT_ADDRESS=your_deployed_contract_address_here
   ```
3. Boot the Next.js development server:
   ```bash
   npm run dev
   ```
4. Open [http://localhost:3000](http://localhost:3000). Ensure MetaMask is installed and switch your active network when prompted to interact on-chain!
