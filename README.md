# Antigravity: Sentence-Level Annotation Platform

A sleek, Bootstrap-based tool for labeling AI-generated summaries. This platform identifies whether specific sentences are **supported** by a source document or if they **need editing**.

## 🛠 Tech Stack
- **Frontend:** HTML5, Bootstrap 5, Vanilla JS (for low overhead)
- **Backend:** Supabase (Auth & PostgreSQL)
- **Data Prep:** Python (pysbd for sentence segmentation)

## 🏗 System Architecture
The project follows a **Pre-split & Store** pattern:
1. **Ingest:** Summaries are split into sentences via Python before being stored.
2. **Annotate:** The UI fetches sentences one-by-one for a specific `doc_id`.
3. **Export:** Labeled data is pulled directly from the `annotations` table for training.
