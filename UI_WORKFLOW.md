# Interface Requirements

### Layout
- **Left Panel:** Scrollable source document.
- **Right Panel:** The "Card" showing the current sentence and the three action buttons.
- **Header:** Progress indicator (e.g., "Sentence 4 of 12").

### Logic
1. On Load: Fetch the first sentence for a `doc_id` that does NOT have a matching `user_id` in the `annotations` table.
2. On Click: 
    - Post the label to Supabase.
    - Animate the card (slide out/in).
    - Load the next `order_index`.
3. Finish: Show a "Summary Complete" message when all sentences for that `doc_id` are labeled.
