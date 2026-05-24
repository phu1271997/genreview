# GenReview — Technical Architecture Deep-Dive

This document outlines the underlying design of GenReview, explaining how GenLayer’s Intelligent Contracts are leveraged to eliminate review fraud.

---

## 🧠 Why GenLayer?

In traditional EVM or SVM blockchains (like Ethereum or Solana), smart contracts are completely isolated from the real world. They cannot:
1. Make direct HTTP requests to fetch external data.
2. Utilize artificial intelligence (LLMs) to perform semantic analysis or unstructured text validation.

Oracle solutions like Chainlink can fetch data but are expensive, slow, and cannot perform semantic reasoning. 

**GenLayer Intelligent Contracts** run on a Python-based VM where nodes are equipped with LLMs and web scraping engines. Through the **Equivalence Principle**, GenLayer nodes reach consensus on non-deterministic outputs (like LLM classifications or web page renders), allowing developers to write decentralized smart contracts that can reason, browse, and connect securely.

---

## ⚖️ The AI Validator Consensus Model

GenReview leverages GenLayer's consensus democracy to execute the review audit:

```
                  +--------------------------------+
                  |  1. Review Submitted by User   |
                  +--------------------------------+
                                  |
                                  v
                  +--------------------------------+
                  |  2. Leader Node executes AI    |
                  |     - Renders Proof Receipts   |
                  |     - Runs LLM Prompt Audit    |
                  +--------------------------------+
                                  |
                                  v
                  +--------------------------------+
                  |  3. Proposes JSON Verdict      |
                  +--------------------------------+
                                  |
            +---------------------+---------------------+
            |                                           |
            v                                           v
+-----------------------+                   +-----------------------+
|  4. Validator Node A  |                   |  5. Validator Node B  |
|     - Runs prompt     |                   |     - Runs prompt     |
|     - Checks matches  |                   |     - Checks matches  |
+-----------------------+                   +-----------------------+
            |                                           |
            +---------------------+---------------------+
                                  |
                                  v
                  +--------------------------------+
                  | 6. Equivalence consensus on    |
                  |    Structured Verdict JSON     |
                  +--------------------------------+
```

### Validator Equivalence Check
Raw LLM text outputs are highly non-deterministic (different nodes might output slightly different sentences). To reach consensus, `genreview.py` formats the LLM output as a **structured JSON string**. 
The `validator_fn` verifies that the leader's return type is a valid transaction execution `gl.vm.Return`. The state transitions then deterministically parse that structured JSON, ensuring that even if node sentences differ, they agree on the final structured fields (`verdict`, `confidence`, and `red_flags`).

---

## 🛡️ Anti-Fake-Review Prompt Engineering

The LLM validators are prompted with strict detection parameters designed to bypass typical sybil attacks:

1. **Specificity Analysis:** Looks for a lack of concrete details (e.g., dates, products purchased, names of staff). Generic templates like *"Great service! Recommended!"* are flagged.
2. **Extreme Sentiment Audit:** Analyzes whether 5-star or 1-star ratings have logical, reasoned justifications in the content, flagging unaligned emotional outbursts.
3. **Receipt & Proof Verification:** Automatically renders the receipt image or invoice url, checking if the text matches the listed business identity and transaction timestamps.
4. **On-Chain Rep Check:** Reviewers with low reputation scores (caused by prior flagged attempts) receive higher auditing scrutiny (a lower threshold for flagging).
