import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

// Initialize Supabase client
const supabase = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// State management
let currentState = {
    currentDoc: null,
    currentSentence: null,
    sentences: [],
    currentIndex: -1,
    userId: 'default-user' // To be replaced with real auth if available
};

// DOM Elements
const sourceContentEl = document.getElementById('source-content');
const cardContentEl = document.getElementById('card-content');
const currentCardEl = document.getElementById('current-card');
const progressTextEl = document.getElementById('progress-text');
const progressBarEl = document.getElementById('progress-bar');

/**
 * Initialize the application.
 */
async function init() {
    try {
        await fetchNextUntouchedDocument();
    } catch (error) {
        console.error('Initialization error:', error);
        showError('Failed to initialize application.');
    }
}

/**
 * Fetch a document that hasn't been fully annotated by the user.
 */
async function fetchNextUntouchedDocument() {
    // 1. Find a doc_id that has sentences but no annotations by this user
    // This is a simplified logic. In a real scenario, we might want a more complex query.
    // For now, let's fetch the first available document and its sentences.

    const { data: sentences, error } = await supabase
        .from('summary_sentences')
        .select(`
            *,
            source_documents (content)
        `)
        .order('order_index', { ascending: true });

    if (error) throw error;

    if (!sentences || sentences.length === 0) {
        showComplete();
        return;
    }

    // Filter out already annotated sentences for this user
    // (In a real app, this would be done by joining with annotations table)
    const { data: existingAnnotations, error: annError } = await supabase
        .from('annotations')
        .select('sentence_id')
        .eq('user_id', currentState.userId);

    if (annError) throw annError;

    const annotatedIds = new Set(existingAnnotations.map(a => a.sentence_id));
    const pendingSentences = sentences.filter(s => !annotatedIds.has(s.id));

    if (pendingSentences.length === 0) {
        showComplete();
        return;
    }

    // Group by doc_id and pick the first one
    const firstDocId = pendingSentences[0].doc_id;
    currentState.sentences = pendingSentences.filter(s => s.doc_id === firstDocId);
    currentState.currentDoc = currentState.sentences[0].source_documents;
    currentState.currentIndex = 0;

    renderSource();
    renderNextSentence();
}

/**
 * Render the source document in the left panel.
 */
function renderSource() {
    sourceContentEl.innerHTML = `
        <h2 class="h5 mb-4 fw-bold text-uppercase tracking-wider">Source Document</h2>
        <div class="source-text">${currentState.currentDoc.content}</div>
    `;
}

/**
 * Render the current sentence in the annotation card.
 */
function renderNextSentence() {
    if (currentState.currentIndex >= currentState.sentences.length) {
        showComplete();
        return;
    }

    const sentence = currentState.sentences[currentState.currentIndex];
    currentState.currentSentence = sentence;

    // Update progress
    const currentNum = currentState.currentIndex + 1;
    const totalNum = currentState.sentences.length;
    progressTextEl.innerText = `Sentence ${currentNum} of ${totalNum}`;
    progressBarEl.style.width = `${(currentNum / totalNum) * 100}%`;

    // Render card
    cardContentEl.innerHTML = `
        <div class="sentence-text">${sentence.text}</div>
        <div class="btn-group-custom">
            <button class="btn-custom btn-supported" onclick="handleAnnotate('supported')">
                <i class="bi bi-check-circle me-2"></i> Supported
            </button>
            <button class="btn-custom btn-needs-edit" onclick="handleAnnotate('needs_edit')">
                <i class="bi bi-pencil-square me-2"></i> Needs Edit
            </button>
        </div>
    `;

    // Remove animation classes
    currentCardEl.classList.remove('slide-out', 'slide-in');
}

/**
 * Handle annotation action.
 * @param {string} label - 'supported' or 'needs_edit'
 */
window.handleAnnotate = async function (label) {
    const sentenceId = currentState.currentSentence.id;

    // 1. Post to Supabase
    const { error } = await supabase
        .from('annotations')
        .insert([
            {
                sentence_id: sentenceId,
                user_id: currentState.userId,
                label: label
            }
        ]);

    if (error) {
        console.error('Error saving annotation:', error);
        alert('Failed to save annotation. Please try again.');
        return;
    }

    // 2. Animate card out
    currentCardEl.classList.add('slide-out');

    // 3. Increment index and load next after animation
    setTimeout(() => {
        currentState.currentIndex++;
        currentCardEl.classList.remove('slide-out');
        currentCardEl.classList.add('slide-in');
        renderNextSentence();

        // Final transition feel
        setTimeout(() => {
            currentCardEl.classList.remove('slide-in');
        }, 50);
    }, 400);
};

/**
 * Show completion message.
 */
function showComplete() {
    sourceContentEl.innerHTML = '';
    cardContentEl.innerHTML = `
        <div class="summary-complete">
            <h2 class="fw-bold">All Set! 🎉</h2>
            <p class="text-muted">You have finished annotating all sentences for this document.</p>
            <button class="btn btn-outline-primary mt-3" onclick="location.reload()">Load Next Document</button>
        </div>
    `;
    progressTextEl.innerText = 'Complete';
    progressBarEl.style.width = '100%';
}

/**
 * Show error message.
 * @param {string} msg
 */
function showError(msg) {
    cardContentEl.innerHTML = `<div class="alert alert-danger">${msg}</div>`;
}

// Start the app
init();
