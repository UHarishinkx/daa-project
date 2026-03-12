# Divide & Conquer Algorithm Visualizer

A step-by-step interactive visualization of Divide & Conquer algorithms with time complexity analysis.

##  Project Files

```
daa-project/
├── index.html   — Main HTML structure and layout
├── style.css    — All styling (dark terminal aesthetic)
├── script.js    — All algorithm logic and animations
└── README.md    — This file
```

##  Algorithms Implemented

### 1. Merge Sort
- **Recurrence:** T(n) = 2T(n/2) + Θ(n)
- **Time Complexity:** Θ(n log n) in all cases
- **Space:** O(n)
- **Visualization:** Shows divide (orange), merge (blue), compare (pink), sorted (green) phases step by step

### 2. Quick Sort
- **Recurrence:** T(n) = T(k) + T(n−k−1) + Θ(n)
- **Time Complexity:** Best/Avg Θ(n log n), Worst O(n²)
- **Space:** O(log n)
- **Visualization:** Highlights pivot (red), elements being compared (blue), less-than (green), greater-than (orange), placed (purple)

### 3. Min & Max Finding
- **Recurrence:** T(n) = 2T(n/2) + 2
- **Time Complexity:** Θ(n)
- **Key Insight:** Uses only ⌈3n/2⌉ − 2 comparisons vs naive 2(n−1)
- **Visualization:** Shows active ranges (blue), compare (pink), final min (green) and max (red)

### 4. Largest Subarray Sum (Maximum Subarray)
- **Recurrence:** T(n) = 2T(n/2) + Θ(n)
- **Time Complexity:** Θ(n log n)
- **Key Insight:** Checks left half, right half, and crossing subarray at every level
- **Visualization:** Left scan (orange), right scan (blue), crossing subarray (pink), best found (green)

##  How to Use

1. Open `index.html` in any modern browser — **no server needed**
2. Click a tab to choose an algorithm
3. Click **⟳ New Array** to generate a random input
4. Click **▶ Start** to begin the animation
5. Use the **Speed slider** to slow down or speed up
6. Read the **log panel** below the canvas for step-by-step explanation
7. Click **↺ Reset** to restore the original array and run again

##  Divide & Conquer Steps Explained

Every algorithm follows three phases:

| Phase | Description |
|-------|-------------|
| **Divide** | Split the problem into smaller subproblems |
| **Conquer** | Solve each subproblem recursively (base case: trivial) |
| **Combine** | Merge solutions of subproblems into a final answer |

##  How to Run

Just open the file — no dependencies, no build step:

```bash
# Option 1: Double-click index.html in your file explorer

# Option 2: Use VS Code Live Server extension
# Right-click index.html → Open with Live Server

# Option 3: Python simple server
cd daa-project
python3 -m http.server 8000
# then visit http://localhost:8000
```

##  Technologies Used

- **HTML5** — Structure and layout
- **CSS3** — Styling, animations, CSS variables, Grid/Flexbox
- **Vanilla JavaScript (ES6+)** — Algorithm logic, Canvas API for rendering, async/await for animation
- **Google Fonts** — Exo 2 (display) + Share Tech Mono (code)

##  Submitted By HARISH U (RA2411003012459) - R2 