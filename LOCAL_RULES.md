# Annotation Guidelines (The Rules)

### Primary Task
Evaluate if the **Highlighted Sentence** is logically entailed (supported) by the **Source Document**.

### Label Definitions
| Label | Description | Action in UI |
| :--- | :--- | :--- |
| **Supported** | All facts in the sentence exist in the source text. | Click `✅ supported` |
| **Needs Edit** | The sentence contains hallucinations, factual errors, or unverified claims. | Click `✏️ needs_edit` |
| **Skip** | The sentence is a fragment, gibberish, or the source is missing. | Click `⏭ skip` |

### Edge Cases
- **Common Knowledge:** If a sentence adds minor common knowledge not in the source, mark as `Needs Edit`. We want the model to stay strictly grounded.
- **Grammar:** If the sentence is factually correct but has bad grammar, mark as `Supported` (we are testing support, not style).
