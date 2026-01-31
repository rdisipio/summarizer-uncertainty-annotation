import pysbd
import uuid
import argparse
import os
import xml.etree.ElementTree as ET
from supabase import create_client, Client
from pydantic import BaseModel
from typing import List, Optional

# Constants from config.js (hardcoded for simplicity in this script)
SUPABASE_URL = "https://uadkjchzdkvjedpgnyto.supabase.co"
SUPABASE_ANON_KEY = "sb_publishable_RQc4b3R4vCZU1OyzFnG5-w_T7c0YVvb"

supabase: Client = create_client(SUPABASE_URL, SUPABASE_ANON_KEY)
seg = pysbd.Segmenter(language="en", clean=False)

def ingest_document(source_content: str, full_summary: str):
    """
    Splits the summary into sentences and inserts everything into Supabase.
    """
    # 1. Insert Source Document
    doc_id = str(uuid.uuid4())
    supabase.table("source_documents").insert({
        "id": doc_id,
        "content": source_content
    }).execute()
    
    print(f"  Inserted source document: {doc_id}")

    # 2. Segment Summary
    sentences = seg.segment(full_summary)
    
    # Reconstruct offsets and create sentence objects
    current_char = 0
    sentence_objects = []
    
    for i, text in enumerate(sentences):
        # Find the actual start in the original summary to maintain exact offsets
        char_start = full_summary.find(text, current_char)
        if char_start == -1: # Fallback if text changed slightly during segmentation
            char_start = current_char
            
        char_end = char_start + len(text)
        current_char = char_end
        
        sentence_objects.append({
            "id": str(uuid.uuid4()),
            "doc_id": doc_id,
            "text": text,
            "order_index": i,
            "char_start": char_start,
            "char_end": char_end
        })

    # 3. Batch Insert Sentences
    if sentence_objects:
        supabase.table("summary_sentences").insert(sentence_objects).execute()
        print(f"  Inserted {len(sentence_objects)} sentences.")

def process_xml_file(file_path: str):
    """
    Parses an XML file and ingests all source/summary pairs found.
    Expects structure: <data><pair><source>...</source><summary>...</summary></pair></data>
    """
    print(f"Processing XML file: {file_path}")
    try:
        tree = ET.parse(file_path)
        root = tree.getroot()
        
        # Find all <pair> elements
        pairs = root.findall(".//pair")
        if not pairs:
            # Check if the root itself is a pair
            if root.tag == "pair":
                pairs = [root]

        if not pairs:
            print(f"  No <pair> elements found in {file_path}")
            return

        for i, pair in enumerate(pairs):
            source = pair.find("source")
            summary = pair.find("summary")
            
            if source is not None and summary is not None:
                source_text = source.text.strip() if source.text else ""
                summary_text = summary.text.strip() if summary.text else ""
                
                if source_text and summary_text:
                    print(f"  Ingesting pair {i+1}...")
                    ingest_document(source_text, summary_text)
                else:
                    print(f"  Skipping pair {i+1}: Source or summary text is empty.")
            else:
                print(f"  Skipping pair {i+1}: <source> or <summary> tag missing.")
                
    except Exception as e:
        print(f"  Error processing {file_path}: {e}")

def main():
    parser = argparse.ArgumentParser(description="Ingest source/summary pairs from XML files into Supabase.")
    parser.add_argument("file_list", help="Path to a text file containing a list of XML file paths (one per line).")
    
    args = parser.parse_args()
    
    if not os.path.exists(args.file_list):
        print(f"Error: File list '{args.file_list}' not found.")
        return

    with open(args.file_list, 'r') as f:
        file_paths = [line.strip() for line in f if line.strip()]

    if not file_paths:
        print("No file paths found in the list.")
        return

    for path in file_paths:
        # Resolve path relative to current directory if not absolute
        if not os.path.isabs(path):
            # This assumes paths in the list are relative to where the script is run
            pass
            
        if os.path.exists(path):
            process_xml_file(path)
        else:
            print(f"Warning: File '{path}' not found. Skipping.")

if __name__ == "__main__":
    main()
