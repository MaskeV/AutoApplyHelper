document.addEventListener('DOMContentLoaded', () => {
    const badWordsToggle = document.getElementById('bad-words-toggle');
    const badWordsContainer = document.getElementById('bad-words-list');
    const newBadWordInput = document.getElementById('new-bad-word');
    const addBadWordButton = document.getElementById('add-bad-word-button');
    
    const titleFilterToggle = document.getElementById('title-filter-toggle');
    const titleFilterContainer = document.getElementById('title-filter-list');
    const newTitleFilterInput = document.getElementById('new-title-filter');
    const addTitleFilterButton = document.getElementById('add-title-filter-button');
    
    const titleSkipToggle = document.getElementById('title-skip-toggle');
    const titleSkipContainer = document.getElementById('title-skip-list');
    const newTitleSkipInput = document.getElementById('new-title-skip');
    const addTitleSkipButton = document.getElementById('add-title-skip-button');
    
    const isDuplicate = (word, words) => {
        // FIX: Handle undefined or null words array
        if (!words || !Array.isArray(words)) {
            return false;
        }
        
        if (words.some(w => w.toLowerCase() === word.toLowerCase())){
            alert("Oops! This word is already in your filter. Try adding a new one!");
            return true;
        }
        return false;
    }
    
    function initializeToggles() {
        chrome.storage.local.get(['badWordsEnabled', 'titleFilterEnabled', 'titleSkipEnabled'], (result) => {
            badWordsToggle.checked = result.badWordsEnabled ?? true;
            titleFilterToggle.checked = result.titleFilterEnabled ?? true;
            titleSkipToggle.checked = result.titleSkipEnabled ?? true;
        });
    }
    
    badWordsToggle.addEventListener('change', () => {
        chrome.storage.local.set({ badWordsEnabled: badWordsToggle.checked });
    });
    
    titleFilterToggle.addEventListener('change', () => {
        chrome.storage.local.set({ titleFilterEnabled: titleFilterToggle.checked });
    });
    
    titleSkipToggle.addEventListener('change', () => {
        chrome.storage.local.set({ titleSkipEnabled: titleSkipToggle.checked });
    });
    
    
    function loadBadWords() {
        console.log('loadBadWords called');
        chrome.storage.local.get('badWords', (result) => {
            const badWords = result?.badWords || [];
            console.log('Loading bad words:', badWords);
            badWordsContainer.innerHTML = '';
            
            if (badWords.length === 0) {
                console.log('No bad words to display');
            }
            
            badWords.forEach((word, index) => {
                console.log(`Adding word item: ${word} at index ${index}`);
                addWordItem(word, index, badWordsContainer, 'badWords');
            });
        });
    }
    
    
    function loadTitleFilter() {
        chrome.storage.local.get('titleFilterWords', (result) => {
            const titleFilterWords = result?.titleFilterWords || [];
            titleFilterContainer.innerHTML = '';
            titleFilterWords.forEach((word, index) => addWordItem(word, index, titleFilterContainer, 'titleFilterWords'));
        });
    }
    
    
    function loadTitleSkip() {
        chrome.storage.local.get('titleSkipWords', (result) => {
            const titleSkipWords = result?.titleSkipWords || [];
            titleSkipContainer.innerHTML = '';
            titleSkipWords.forEach((word, index) => addWordItem(word, index, titleSkipContainer, 'titleSkipWords'));
        });
    }
    
    
    function addWordItem(word, index, container, filterType) {
        
        const wordItem = document.createElement('div');
        wordItem.className = 'word-item';
        
        const wordInput = document.createElement('input');
        wordInput.type = 'text';
        wordInput.value = word;
        wordInput.dataset.index = index;
        
        const deleteButton = document.createElement('button');
        deleteButton.textContent = 'Delete';
        deleteButton.addEventListener('click', () => deleteWord(index, filterType));
        
        wordInput.addEventListener('change', () => updateWord(index, wordInput.value, filterType));
        
        wordItem.appendChild(wordInput);
        wordItem.appendChild(deleteButton);
        container.appendChild(wordItem);
    }
    
    // FIX: Properly handle undefined badWords array
    addBadWordButton.addEventListener('click', () => {
        const newWord = newBadWordInput.value.trim();
        console.log('Add button clicked, word:', newWord);
        
        if (newWord) {
            chrome.storage.local.get('badWords', (result) => {
                console.log('Current badWords from storage:', result.badWords);
                const badWords = result.badWords || []; // FIX: Ensure array exists
                
                if (!isDuplicate(newWord, badWords)) {
                    const updatedWords = [...badWords, newWord];
                    console.log('Updating badWords to:', updatedWords);
                    
                    chrome.storage.local.set({ badWords: updatedWords }, () => {
                        console.log('Storage updated, reloading UI');
                        newBadWordInput.value = ''; // Clear input
                        loadBadWords(); // Reload the list to show new word
                    });
                } else {
                    newBadWordInput.value = ''; // Clear input even if duplicate
                }
            });
        } else {
            console.log('No word entered');
        }
    });
    
    // FIX: Same fix for title filter
    addTitleFilterButton.addEventListener('click', () => {
        const newWord = newTitleFilterInput.value.trim();
        if (newWord) {
            chrome.storage.local.get('titleFilterWords', (result) => {
                const titleFilterWords = result.titleFilterWords || []; // FIX: Ensure array exists
                if (!isDuplicate(newWord, titleFilterWords)) {
                    const updatedWords = [...titleFilterWords, newWord];
                    chrome.storage.local.set({ titleFilterWords: updatedWords }, () => {
                        loadTitleFilter(); // Reload the list
                        newTitleFilterInput.value = ''; // Clear input
                    });
                } else {
                    newTitleFilterInput.value = ''; // Clear input even if duplicate
                }
            });
        }
    });
    
    // FIX: Same fix for title skip
    addTitleSkipButton.addEventListener('click', () => {
        const newWord = newTitleSkipInput.value.trim();
        if (newWord) {
            chrome.storage.local.get('titleSkipWords', (result) => {
                const titleSkipWords = result.titleSkipWords || []; // FIX: Ensure array exists
                if (!isDuplicate(newWord, titleSkipWords)) {
                    const updatedWords = [...titleSkipWords, newWord];
                    chrome.storage.local.set({ titleSkipWords: updatedWords }, () => {
                        loadTitleSkip(); // Reload the list
                        newTitleSkipInput.value = ''; // Clear input
                    });
                } else {
                    newTitleSkipInput.value = ''; // Clear input even if duplicate
                }
            });
        }
    });
    
    
    function deleteWord(index, filterType) {
        const key = {
            badWords: 'badWords',
            titleFilterWords: 'titleFilterWords',
            titleSkipWords: 'titleSkipWords'
        }[filterType];
        
        chrome.storage.local.get(key, (result) => {
            const updatedWords = (result[key] || []).filter((_, i) => i !== index);
            chrome.storage.local.set({ [key]: updatedWords }, () => {
                if (filterType === 'badWords') loadBadWords();
                else if (filterType === 'titleFilterWords') loadTitleFilter();
                else if (filterType === 'titleSkipWords') loadTitleSkip();
            });
        });
    }
    
    
    function updateWord(index, newWord, filterType) {
        const key = {
            badWords: 'badWords',
            titleFilterWords: 'titleFilterWords',
            titleSkipWords: 'titleSkipWords'
        }[filterType];
        
        chrome.storage.local.get(key, (result) => {
            const updatedWords = [...(result[key] || [])];
            updatedWords[index] = newWord;
            chrome.storage.local.set({ [key]: updatedWords });
        });
    }
    
    
    initializeToggles();
    loadBadWords();
    loadTitleFilter();
    loadTitleSkip();
});