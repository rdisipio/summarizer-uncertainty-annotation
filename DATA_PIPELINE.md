# Data Ingestion Workflow

To keep the UI fast and "sleek," we move the complexity of sentence splitting to an offline ingestion phase.

### Step 1: Segmentation Logic
We use `pysbd` (Python Sentence Boundary Disambiguation) to ensure high-quality splits.
- **Input:** Raw JSON with `source_text` and `full_summary`.
- **Output:** A list of sentence objects with character offsets.

### Step 2: Database Insertion Order
1. Insert the `source_text` into `source_documents` to get a `doc_id`.
2. Map over the sentences and insert them into `summary_sentences` using that `doc_id`.
3. The `order_index` (0, 1, 2...) must be preserved to show sentences in the correct order in the UI.

### Step 3: Character Offsets
We store `char_start` and `char_end` relative to the *full summary string*. This allows us to reconstruct the context or highlight specific parts of the summary later.
