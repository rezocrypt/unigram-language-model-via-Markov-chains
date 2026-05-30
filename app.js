const fs = require("fs");

// Read the whole file
const text = fs.readFileSync("input.txt", "utf8");

// Split into words (lowercase, only a-z)
const words = text
	.toLowerCase()
	.match(/[a-z]+/g) || [];

// Count occurrences (unused later, but kept for original behavior)
const counts = {};

const chain = [];          // Markov chain: list of probability vectors
const states = [];         // unique words in order of first appearance

let previous_word_index = null;

const statesCount = new Set(words).size;

// Build Markov chain (counts)
for (const word of words) {
	if (!states.includes(word)) {
		states.push(word);
		const probVector = new Array(statesCount).fill(0);
		chain.push(probVector);
	}
	const index = states.indexOf(word);

	if (previous_word_index) {
		chain[previous_word_index][index] += 1;
	}

	previous_word_index = index;

	if (counts[word]) {
		counts[word]++;
	} else {
		counts[word] = 1;
	}
}

console.log(`[!] Data extracted and probability vectors are filled with amounts`);

// Normalize vectors to probabilities
for (const [index, word] of states.entries()) {
	const probVector = chain[index];

	let totalAmount = 0;
	for (const amount of probVector) {
		totalAmount += amount;
	}
	
	for (const [stateIndex, stateProb] of probVector.entries()){
		chain[index][stateIndex] = stateProb / totalAmount;
	}
}

console.log(`[!] Probability vectors are normalized`);

// Weighted random selection helper
function weightedRandom(probabilities) {
  const r = Math.random();
  let sum = 0;

  for (let i = 0; i < probabilities.length; i++) {
    sum += probabilities[i];

    if (r < sum) {
      return i;
    }
  }
}

// Generate next word given previous word
function newWord(previousWord) {
	const previousWordIndex = states.indexOf(previousWord);
	if (previousWordIndex === -1){ return "he"}  // fallback
	const probVector = chain[previousWordIndex];

	const newWordIndex = weightedRandom(probVector);
	const newWord = states[newWordIndex];
	return newWord;
}

console.log(`[!!] Starting, everything is ready with ${statesCount} unique words and size of Markov chain matrix is ${(Buffer.byteLength(JSON.stringify(chain))/1024/1024).toFixed(2)} Mb [!!]`);

console.log();

let word = "the";

// Generate text in real time
setInterval(() => {
	process.stdout.write(`${word} `);
	word = newWord(word);	
}, 300);
