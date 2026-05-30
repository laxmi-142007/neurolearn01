// =======================
// Mega Simplifier + Keyword Highlighter
// =======================

// Stopwords to ignore for highlighting
const stopWords = ["the","is","in","and","a","an","of","to","for","with","on","at","by","from","as","that","this","these","those","it","its","be","are","was","were","but","or","so","if"];

// Dictionary for simplification
const simpleWords = {
  "analyze":"study","evaluate":"check","demonstrate":"show","implement":"do","establish":"set up",
  "examine":"look at","interpret":"explain","determine":"find out","require":"need","utilize":"use",
  "commence":"start","obtain":"get","facilitate":"help","perform":"do","conduct":"do",
  "compare":"check","investigate":"study","consider":"think about","recommend":"suggest","create":"make",
  "develop":"build","maintain":"keep","illustrate":"show","prepare":"make","increase":"raise",
  "decrease":"reduce","provide":"give","include":"contain","explain":"tell","solve":"fix",
  "phenomenon":"thing","concept":"idea","principle":"rule","strategy":"plan","procedure":"process",
  "requirement":"need","methodology":"method","consequence":"result","variation":"difference",
  "advantage":"benefit","disadvantage":"problem","information":"info","development":"growth",
  "result":"outcome","obligation":"duty","application":"use","component":"part","solution":"answer",
  "effect":"impact","approach":"way","element":"part","factor":"thing","issue":"problem",
  "topic":"subject","example":"sample","detail":"fact","section":"part","term":"word","instance":"case",
  "role":"job","area":"part","complex":"hard","difficult":"hard","significant":"big","numerous":"many",
  "substantial":"large","fundamental":"basic","advantageous":"helpful","sufficient":"enough",
  "predominant":"main","important":"big","major":"big","minor":"small","critical":"important",
  "possible":"can","likely":"probable","essential":"needed","specific":"exact","different":"other",
  "various":"many","alternative":"other","necessary":"needed","instantaneously":"instantly",
  "regardless":"no matter","subsequently":"after that","approximately":"about","however":"but",
  "therefore":"so","moreover":"also","additionally":"also","indeed":"truly","relatively":"fairly",
  "particularly":"especially","ultimately":"finally","consequently":"so","meanwhile":"at the same time",
  "similarly":"likewise","generally":"usually","commonly":"usually","specifically":"exactly",
  "simply":"just","effectively":"well","immediately":"right away","eventually":"finally","gradually":"slowly",
  "explanation":"reason","illustration":"example","description":"explanation","observation":"seeing",
  "occurrence":"happening","phenomena":"things","analysis":"study","evaluation":"check",
  "interpretation":"explanation","method":"way","practice":"habit","technique":"way","guideline":"rule",
  "recommendation":"suggestion","energy":"power"
};

// =======================
// Simplify Function
// =======================
function simplifyText() {
  let input = document.getElementById("inputText").value;
  let output = document.getElementById("output");

  if (!input.trim()) {
    output.innerText = "Please enter text to simplify.";
    return;
  }

  let words = input.split(" ");
  let replaceableIndexes = [];

  for (let i = 0; i < words.length; i++) {
    let clean = words[i].replace(/[.,!?]/g,"").toLowerCase();
    if (simpleWords[clean]) replaceableIndexes.push(i);
  }

  replaceableIndexes.sort(() => Math.random() - 0.5);

  const minReplace = 5;
  const totalToReplace = Math.max(minReplace, replaceableIndexes.length);

  for (let i = 0; i < totalToReplace && i < replaceableIndexes.length; i++) {
    let idx = replaceableIndexes[i];
    let punct = words[idx].match(/[.,!?]$/) || "";
    let clean = words[idx].replace(/[.,!?]/g,"").toLowerCase();
    words[idx] = simpleWords[clean] + (punct[0] || "");
  }

  output.innerText = words.join(" ");

  // Highlight keywords after simplification
  highlightDynamicKeywords();
}

// =======================
// AI Simplify Function
// =======================
async function aiSimplify() {
  let text = document.getElementById("inputText").value;
  let output = document.getElementById("output");

  if (!text.trim()) {
    output.innerText = "Please enter some text.";
    return;
  }

  output.innerText = "AI is simplifying...";

  try {
    let res = await fetch("/simplify", {
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body: JSON.stringify({text})
    });
    let data = await res.json();

    let resultText = data.result || (Array.isArray(data) ? data[0]?.generated_text : "") || "No result";

    output.innerText = resultText;

    // ✅ Highlight keywords automatically
    highlightDynamicKeywords();

  } catch(err) {
    output.innerText = "AI failed to respond";
    console.log(err);
  }
}

// =======================
// Voice Input
// =======================
async function voiceInput() {

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    alert("Your browser does not support voice input.");
    return;
  }

  const recognition = new SpeechRecognition();

  recognition.lang = "en-US";
  recognition.continuous = true;     // ✅ keeps listening
  recognition.interimResults = true; // ✅ captures longer speech

  let finalTranscript = "";

  recognition.start();

  document.getElementById("output").innerText = "Listening...";

  recognition.onresult = function(event) {

    let transcript = "";

    for (let i = event.resultIndex; i < event.results.length; i++) {

      transcript += event.results[i][0].transcript;

      if (event.results[i].isFinal) {
        finalTranscript += transcript + " ";
      }
    }

    document.getElementById("inputText").value = finalTranscript;
  };

  recognition.onend = function () {

    document.getElementById("output").innerText = finalTranscript;

    // highlight keywords
    highlightDynamicKeywords();
  };
}

// =======================
// Read Text
// =======================
function readText() {
  let text = document.getElementById("output").innerText;
  if (!text) return alert("No text to read.");

  let speech = new SpeechSynthesisUtterance(text);
  speech.rate = parseFloat(document.getElementById("speed").value);
  speech.lang = "en-US";
  window.speechSynthesis.speak(speech);
}

// =======================
// Keyword Highlighting
// =======================
function highlightDynamicKeywords() {

  const output = document.getElementById("output");
  let text = output.textContent || output.innerText;

  if (!text.trim()) return;

  let words = text.split(" ");

  // common words to ignore
  const stopWords = [
    "the","is","in","and","a","an","of","to","for","with","on","at","by",
    "from","as","that","this","it","are","was","were","but","or","so"
  ];

  let result = [];

  for (let i = 0; i < words.length; i += 15) {

    // take block of 15 words
    let block = words.slice(i, i + 15);

    // find important words in this block
    let importantIndexes = [];

    for (let j = 0; j < block.length; j++) {
      let clean = block[j].replace(/[.,!?;:]/g,"").toLowerCase();

      if (!stopWords.includes(clean) && clean.length > 5) {
        importantIndexes.push(j);
      }
    }

    // highlight only first 5 words in the block
    importantIndexes = importantIndexes.slice(0,5);

    // rebuild block
    block = block.map((word,index)=>{
      if(importantIndexes.includes(index)){
        return `<span class="difficult">${word}</span>`;
      }
      return word;
    });

    result.push(...block);
  }

  output.innerHTML = result.join(" ");
}
// =======================
// Focus Mode
// =======================
function focusMode() {
  const output = document.getElementById("output");
  if (output.style.lineHeight === "3") {
    output.style.lineHeight = "1.5";
    output.style.fontSize = "16px";
    output.style.backgroundColor = "white";
  } else {
    output.style.lineHeight = "3";
    output.style.fontSize = "22px";
    output.style.backgroundColor = "#fff9c4";
  }
}

// =======================
// Calm Colors (Smooth Transition)
// =======================
const calmColors = ["#fff9c4","#d0f0c0","#cce7ff","#e6e6fa"];
let currentCalmIndex = 0;
function calmMode() {
  currentCalmIndex = (currentCalmIndex+1) % calmColors.length;
  document.body.style.transition = "background-color 1s ease";
  document.body.style.backgroundColor = calmColors[currentCalmIndex];
}

// =======================
// Dark Mode
// =======================
function darkMode() {
  const output = document.getElementById("output");
  const heading = document.querySelector("h1");
  if (document.body.style.backgroundColor === "black") {
    document.body.style.backgroundColor = "#f4f4f4";
    document.body.style.color = "black";
    output.style.backgroundColor = "white";
    output.style.color = "black";
    heading.style.color = "#4CAF50";
  } else {
    document.body.style.backgroundColor = "black";
    document.body.style.color = "white";
    output.style.backgroundColor = "#333";
    output.style.color = "white";
    heading.style.color = "#FFD700";
  }
}

// =======================
// Dyslexia / ADHD Profile
// =======================
let currentProfile = null;
function setProfile(profile) {
  const output = document.getElementById("output");
  const input = document.getElementById("inputText");
  currentProfile = profile;

  if (profile === "dyslexia") {
    document.body.style.fontFamily = "'OpenDyslexic', Arial, sans-serif";
    output.style.lineHeight = "2"; output.style.letterSpacing = "1px";
    input.style.lineHeight = "2"; input.style.letterSpacing = "1px";
    document.body.style.backgroundColor = "#fff9c4";
  } else if (profile === "adhd") {
    document.body.style.fontFamily = "Arial, sans-serif";
    output.style.lineHeight = "1.5"; output.style.letterSpacing = "0px";
    input.style.lineHeight = "1.5"; input.style.letterSpacing = "0px";
    document.body.style.backgroundColor = "#cce7ff";
  }
}

// =======================
// Suggest Videos
// =======================
function suggestVideos() {
  let text = document.getElementById("inputText").value;
  let topic = text.split(" ").slice(0,3).join(" ");
  window.open("https://www.youtube.com/results?search_query=" + topic + "+education","_blank");
}