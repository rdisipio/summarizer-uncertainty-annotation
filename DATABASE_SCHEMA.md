# Database Schema

### `source_documents`
- `id` (uuid, pk)
- `content` (text) — The reference material.

### `summary_sentences`
- `id` (uuid, pk)
- `doc_id` (uuid, fk) — Links to source.
- `text` (text) — The individual sentence.
- `order_index` (int) — Position in the original summary.
- `char_start` / `char_end` (int) — Offsets.

### `annotations`
- `id` (uuid, pk)
- `sentence_id` (uuid, fk) — Unique to the sentence.
- `user_id` (uuid, fk) — Auth user from Supabase.
- `label` (text) — 'supported' or 'needs_edit'.
- `created_at` (timestamp).
