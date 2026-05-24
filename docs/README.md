# GenReview — Decentralized AI-Verified Review Platform

GenReview is a decentralized, Yelp/G2-killer built on the **GenLayer blockchain**, where every single review is automatically analyzed and verified on-chain by **AI Validators** (LLMs). By checking review content specificity, detecting structural template anomalies, and inspecting transaction receipt proofs, GenReview eliminates spam, fake, and paid feedback.

## 🌟 Features

- **Decentralized Business Registry:** Secure on-chain registry for verified business profiles.
- **AI Consensus Auditing:** Runs GenLayer Intelligent Contracts that verify review authenticity in real time using distributed AI nodes.
- **Proof-of-Visit Verification:** Optional invoice receipt uploads get scanned by visual or text nodes to instantly confirm physical/digital visits.
- **Tamper-Proof Reputation Index:** Adjusts reviewer reputation metrics on-chain (+10 Rep on approval, -50 slash on spam/fake attempts) to deter platform manipulation.
- **Premium User Experience:** Built with modern Next.js 14 App Router, glassmorphism designs, MetaMask wallet sync, and high-fidelity consensus stepper modals.

---

## 🏗️ Architecture

```mermaid
graph TD
    A[Reviewer] -->|Submit Review + Proof| B(GenReview Frontend)
    B -->|MetaMask Tx| C{GenLayer Blockchain}
    C -->|Intelligent Contract| D[Leader Node]
    D -->|gl.nondet.web.render| E[Fetch Proof Content]
    D -->|gl.nondet.exec_prompt| F[LLM Spam Detection]
    F -->|Consensus Result| G{Equivalence Democracy}
    G -->|Approved| H[Update Rating Stats & Increase Rep +10]
    G -->|Rejected| I[Slash Reviewer Rep -50]
    H -->|Sync| B
    I -->|Sync| B
```

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** v18 or higher
- **MetaMask** browser extension

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/peter/GenReview.git
   cd GenReview
   ```

2. **Setup environment variables:**
   Create a `frontend/.env.local` file:
   ```env
   NEXT_PUBLIC_CONTRACT_ADDRESS=your_deployed_contract_address
   ```
   *(If left blank, the frontend runs in high-fidelity preview mode with mock data.)*

3. **Install dependencies and launch Next.js:**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser to experience GenReview!
