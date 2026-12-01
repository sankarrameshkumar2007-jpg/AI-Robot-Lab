(() => {
  "use strict";

  const AIRobotLab = (window.AIRobotLab = window.AIRobotLab || {});

  /**
   * Supported difficulty categories.
   */
  AIRobotLab.QUESTION_DIFFICULTIES = Object.freeze({
    EASY: "Easy",
    MEDIUM: "Medium",
    HARD: "Hard",
  });

  /**
   * Supported AI topic categories.
   */
  AIRobotLab.QUESTION_CATEGORIES = Object.freeze({
    AI_FUNDAMENTALS: "AI Fundamentals",
    DATA: "Data",
    ALGORITHMS: "Algorithms",
    MACHINE_LEARNING: "Machine Learning",
    NEURAL_NETWORKS: "Neural Networks",
  });

  const { EASY, MEDIUM, HARD } = AIRobotLab.QUESTION_DIFFICULTIES;
  const {
    AI_FUNDAMENTALS,
    DATA,
    ALGORITHMS,
    MACHINE_LEARNING,
    NEURAL_NETWORKS,
  } = AIRobotLab.QUESTION_CATEGORIES;

  /**
   * Question database covering AI fundamentals, data, algorithms,
   * machine learning, and neural networks across all 5 levels.
   * Each question has exactly 4 options and 1 correctIndex (0..3).
   */
  AIRobotLab.QUESTION_BANK = Object.freeze([
    // =========================================================================
    // LEVEL 1 — SECTOR 01: Calibration Bay (AI Fundamentals & Core Concepts)
    // =========================================================================
    {
      id: "q-1-01",
      level: 1,
      category: AI_FUNDAMENTALS,
      difficulty: EASY,
      prompt: "What does the acronym AI stand for?",
      options: [
        "Automated Internet",
        "Artificial Intelligence",
        "Analog Integration",
        "Active Interface",
      ],
      correctIndex: 1,
      explanation: "AI stands for Artificial Intelligence, the simulation of intelligent behavior by machines.",
    },
    {
      id: "q-1-02",
      level: 1,
      category: AI_FUNDAMENTALS,
      difficulty: EASY,
      prompt: "Which component lets an AI robot sense light, distance, or temperature?",
      options: ["Sensors", "Printers", "Speakers", "Projectors"],
      correctIndex: 0,
      explanation: "Sensors gather measurements from the environment so a robot can perceive its surroundings.",
    },
    {
      id: "q-1-03",
      level: 1,
      category: AI_FUNDAMENTALS,
      difficulty: MEDIUM,
      prompt: "What is an AI 'agent' in robotics?",
      options: [
        "A static cable connecting two computers",
        "An entity that perceives its environment and takes actions to achieve goals",
        "A backup hard drive for storing images",
        "A manual keyboard shortcut",
      ],
      correctIndex: 1,
      explanation: "An intelligent agent perceives through sensors and acts upon its environment through actuators.",
    },
    {
      id: "q-1-04",
      level: 1,
      category: DATA,
      difficulty: MEDIUM,
      prompt: "Why do AI systems require data during training?",
      options: [
        "To physically cool down the CPU",
        "To learn patterns and make informed predictions",
        "To replace the power supply",
        "To delete unused operating system files",
      ],
      correctIndex: 1,
      explanation: "Training data provides examples from which models learn statistical patterns.",
    },
    {
      id: "q-1-05",
      level: 1,
      category: AI_FUNDAMENTALS,
      difficulty: HARD,
      prompt: "What distinguishes Narrow AI from Artificial General Intelligence (AGI)?",
      options: [
        "Narrow AI runs only on mobile phones",
        "Narrow AI is specialized for specific tasks, whereas AGI handles broad human-level reasoning",
        "AGI cannot use algorithms",
        "Narrow AI does not use electricity",
      ],
      correctIndex: 1,
      explanation: "Narrow AI excels at well-defined tasks, while AGI refers to adaptable general intelligence.",
    },
    {
      id: "q-1-06",
      level: 1,
      category: ALGORITHMS,
      difficulty: HARD,
      prompt: "Which test was proposed by Alan Turing to evaluate a machine's conversational intelligence?",
      options: [
        "The Turing Test",
        "The Binary Stress Test",
        "The Pixel Calibration Test",
        "The Ohm Resistance Test",
      ],
      correctIndex: 0,
      explanation: "The Turing Test evaluates whether a machine's text responses are indistinguishable from a human's.",
    },

    // =========================================================================
    // LEVEL 2 — SECTOR 02: Laser Grid (Data, Features & Preprocessing)
    // =========================================================================
    {
      id: "q-2-01",
      level: 2,
      category: DATA,
      difficulty: EASY,
      prompt: "In a dataset table, what is a 'feature'?",
      options: [
        "A measurable input attribute used by a model",
        "The monitor's screen brightness",
        "A computer fan speed setting",
        "An internet browser bookmark",
      ],
      correctIndex: 0,
      explanation: "Features are individual measurable properties or input variables fed into an AI model.",
    },
    {
      id: "q-2-02",
      level: 2,
      category: DATA,
      difficulty: EASY,
      prompt: "Which type of data has labeled categories or tags assigned to each example?",
      options: [
        "Corrupted data",
        "Labeled data",
        "Encrypted cache",
        "Random noise",
      ],
      correctIndex: 1,
      explanation: "Labeled data pairs input features with target answers for supervised learning.",
    },
    {
      id: "q-2-03",
      level: 2,
      category: DATA,
      difficulty: MEDIUM,
      prompt: "Why is a dataset typically split into training and testing sets?",
      options: [
        "To double the file size on disk",
        "To evaluate how well the model generalizes to unseen data",
        "To prevent the screen from dimming",
        "To convert text into audio",
      ],
      correctIndex: 1,
      explanation: "Holding out a test set reveals whether the model truly learned patterns or simply memorized training examples.",
    },
    {
      id: "q-2-04",
      level: 2,
      category: DATA,
      difficulty: MEDIUM,
      prompt: "What is the purpose of data normalization or feature scaling?",
      options: [
        "To bring numeric features onto a comparable scale",
        "To delete half of the dataset rows",
        "To turn all strings into uppercase",
        "To disable network connections",
      ],
      correctIndex: 0,
      explanation: "Scaling keeps features with large numeric ranges from dominating distance or gradient calculations.",
    },
    {
      id: "q-2-05",
      level: 2,
      category: MACHINE_LEARNING,
      difficulty: HARD,
      prompt: "What happens when a dataset contains strong sampling bias?",
      options: [
        "The model becomes faster on all hardware",
        "The model's predictions become skewed and perform poorly on underrepresented groups",
        "The algorithm automatically corrects every error",
        "The neural network skips backpropagation",
      ],
      correctIndex: 1,
      explanation: "Biased training data leads to systematically skewed predictions in real-world deployment.",
    },
    {
      id: "q-2-06",
      level: 2,
      category: DATA,
      difficulty: HARD,
      prompt: "What is 'data leakage' in machine learning?",
      options: [
        "Information from the test set or future target accidentally enters training",
        "A memory leak in a graphics driver",
        "Compressing a CSV file into ZIP format",
        "Saving model weights to local storage",
      ],
      correctIndex: 0,
      explanation: "Data leakage inflates validation scores because the model peeks at information unavailable at inference time.",
    },

    // =========================================================================
    // LEVEL 3 — SECTOR 03: Logic Core (Algorithms & Search)
    // =========================================================================
    {
      id: "q-3-01",
      level: 3,
      category: ALGORITHMS,
      difficulty: EASY,
      prompt: "What is an algorithm?",
      options: [
        "A step-by-step procedure for solving a problem or performing a task",
        "A physical battery inside a robot",
        "A type of monitor cable",
        "A random guess without rules",
      ],
      correctIndex: 0,
      explanation: "An algorithm is a well-defined finite sequence of instructions to compute a result.",
    },
    {
      id: "q-3-02",
      level: 3,
      category: ALGORITHMS,
      difficulty: EASY,
      prompt: "Which search strategy explores all nodes at the current depth before moving deeper?",
      options: [
        "Depth-First Search (DFS)",
        "Breadth-First Search (BFS)",
        "Random Walk",
        "Bubble Sort",
      ],
      correctIndex: 1,
      explanation: "Breadth-First Search expands level by level, guaranteeing the shortest path in unweighted graphs.",
    },
    {
      id: "q-3-03",
      level: 3,
      category: ALGORITHMS,
      difficulty: MEDIUM,
      prompt: "How does the A* (A-star) pathfinding algorithm choose which node to explore next?",
      options: [
        "By picking nodes completely at random",
        "By combining actual path cost g(n) with a heuristic estimate h(n)",
        "By always choosing the longest possible detour",
        "By sorting nodes alphabetically",
      ],
      correctIndex: 1,
      explanation: "A* minimizes f(n) = g(n) + h(n) to find optimal paths efficiently when h(n) is admissible.",
    },
    {
      id: "q-3-04",
      level: 3,
      category: ALGORITHMS,
      difficulty: MEDIUM,
      prompt: "What is a 'heuristic' in AI search algorithms?",
      options: [
        "An educated estimate of the remaining cost to reach a goal",
        "A hardware cooling fan",
        "An unrecoverable syntax error",
        "A fixed pixel resolution",
      ],
      correctIndex: 0,
      explanation: "Heuristics guide search algorithms toward promising paths without guaranteeing exact distance in advance.",
    },
    {
      id: "q-3-05",
      level: 3,
      category: ALGORITHMS,
      difficulty: HARD,
      prompt: "What is the worst-case time complexity of Binary Search on a sorted array of n items?",
      options: ["O(n²)", "O(n)", "O(log n)", "O(1)"],
      correctIndex: 2,
      explanation: "Binary Search halves the search space on every step, giving O(log n) worst-case time complexity.",
    },
    {
      id: "q-3-06",
      level: 3,
      category: ALGORITHMS,
      difficulty: HARD,
      prompt: "In game-playing AI, what does Alpha-Beta Pruning accomplish?",
      options: [
        "It skips branches of a Minimax search tree that cannot affect the final decision",
        "It reduces image resolution before rendering",
        "It deletes training labels from a dataset",
        "It converts a graph into a sound wave",
      ],
      correctIndex: 0,
      explanation: "Alpha-Beta Pruning eliminates irrelevant subtrees in Minimax while preserving the exact optimal move.",
    },

    // =========================================================================
    // LEVEL 4 — SECTOR 04: Neural Conduit (Machine Learning)
    // =========================================================================
    {
      id: "q-4-01",
      level: 4,
      category: MACHINE_LEARNING,
      difficulty: EASY,
      prompt: "Which type of machine learning trains a model using labeled input-output pairs?",
      options: [
        "Supervised learning",
        "Unsupervised learning",
        "Random initialization",
        "Static hardcoding",
      ],
      correctIndex: 0,
      explanation: "Supervised learning learns a mapping from inputs to known target labels.",
    },
    {
      id: "q-4-02",
      level: 4,
      category: MACHINE_LEARNING,
      difficulty: EASY,
      prompt: "In reinforcement learning, how does an agent learn which actions are good?",
      options: [
        "By receiving rewards or penalties from its environment",
        "By reading HTML documentation",
        "By copying pixel colors blindly",
        "By never taking any action",
      ],
      correctIndex: 0,
      explanation: "Reinforcement learning agents optimize a policy to maximize cumulative reward over time.",
    },
    {
      id: "q-4-03",
      level: 4,
      category: MACHINE_LEARNING,
      difficulty: MEDIUM,
      prompt: "What is the main difference between classification and regression?",
      options: [
        "Classification predicts discrete categories; regression predicts continuous numbers",
        "Regression only works on text files",
        "Classification cannot use training data",
        "There is no difference between them",
      ],
      correctIndex: 0,
      explanation: "Classification assigns class labels, while regression estimates continuous numerical quantities.",
    },
    {
      id: "q-4-04",
      level: 4,
      category: MACHINE_LEARNING,
      difficulty: MEDIUM,
      prompt: "What does 'overfitting' mean in machine learning?",
      options: [
        "The model memorizes training noise and performs poorly on new unseen data",
        "The model file is larger than 1 megabyte",
        "The dataset has too few columns to open",
        "The computer CPU reaches 100% usage",
      ],
      correctIndex: 0,
      explanation: "An overfit model fits training quirks too tightly instead of learning generalizable patterns.",
    },
    {
      id: "q-4-05",
      level: 4,
      category: MACHINE_LEARNING,
      difficulty: HARD,
      prompt: "What does K-Means clustering try to minimize during unsupervised learning?",
      options: [
        "Within-cluster sum of squared distances to each cluster centroid",
        "The number of characters in feature names",
        "The frame rate of a browser canvas",
        "The size of the learning rate",
      ],
      correctIndex: 0,
      explanation: "K-Means partitions points into k clusters by minimizing squared distance to each cluster's centroid.",
    },
    {
      id: "q-4-06",
      level: 4,
      category: MACHINE_LEARNING,
      difficulty: HARD,
      prompt: "What is the purpose of L2 regularization (weight decay) during training?",
      options: [
        "To penalize large weights and reduce overfitting",
        "To increase the number of hidden layers automatically",
        "To remove all activation functions",
        "To double the learning rate every epoch",
      ],
      correctIndex: 0,
      explanation: "Regularization discourages overly complex weights, improving generalization on unseen data.",
    },

    // =========================================================================
    // LEVEL 5 — SECTOR 05: AI Override (Neural Networks & Deep Learning)
    // =========================================================================
    {
      id: "q-5-01",
      level: 5,
      category: NEURAL_NETWORKS,
      difficulty: EASY,
      prompt: "What is an artificial neuron (perceptron) modeled after?",
      options: [
        "A biological neuron in the brain",
        "A mechanical gear in a clock",
        "A magnetic compass needle",
        "A fiber-optic router cable",
      ],
      correctIndex: 0,
      explanation: "Artificial neurons take weighted inputs, sum them, and apply an activation function.",
    },
    {
      id: "q-5-02",
      level: 5,
      category: NEURAL_NETWORKS,
      difficulty: EASY,
      prompt: "In a neural network, what do 'weights' represent?",
      options: [
        "Learnable parameters controlling the strength of connections between neurons",
        "The physical mass of the server rack",
        "The font size of output labels",
        "The refresh rate of the display",
      ],
      correctIndex: 0,
      explanation: "Weights scale incoming signals and are adjusted during training to reduce prediction error.",
    },
    {
      id: "q-5-03",
      level: 5,
      category: NEURAL_NETWORKS,
      difficulty: MEDIUM,
      prompt: "Why are non-linear activation functions like ReLU essential in deep neural networks?",
      options: [
        "They allow the network to learn complex non-linear patterns across layers",
        "They reduce monitor power consumption",
        "They convert floating-point numbers into integers",
        "They prevent datasets from being saved",
      ],
      correctIndex: 0,
      explanation: "Without non-linear activations, stacked layers collapse into a single linear transformation.",
    },
    {
      id: "q-5-04",
      level: 5,
      category: NEURAL_NETWORKS,
      difficulty: MEDIUM,
      prompt: "What role does a loss function play when training a neural network?",
      options: [
        "It measures how far the network's predictions are from the target values",
        "It deletes corrupted rows from memory",
        "It renders 2D sprites onto a canvas",
        "It encrypts model checkpoints",
      ],
      correctIndex: 0,
      explanation: "The loss function quantifies error so optimization algorithms can adjust weights to minimize it.",
    },
    {
      id: "q-5-05",
      level: 5,
      category: NEURAL_NETWORKS,
      difficulty: HARD,
      prompt: "How does backpropagation work in a neural network?",
      options: [
        "It applies the chain rule backward from the loss to compute gradients for each weight",
        "It runs inference twice in reverse alphabetical order",
        "It randomly resets weights after every batch",
        "It skips the output layer during training",
      ],
      correctIndex: 0,
      explanation: "Backpropagation efficiently computes partial derivatives of the loss with respect to all weights.",
    },
    {
      id: "q-5-06",
      level: 5,
      category: NEURAL_NETWORKS,
      difficulty: HARD,
      prompt: "What happens if the learning rate in gradient descent is set much too high?",
      options: [
        "Updates can overshoot the minimum and cause training loss to diverge",
        "The model immediately reaches 100% accuracy in zero steps",
        "The activation function turns into a sorting algorithm",
        "All weights permanently freeze at zero",
      ],
      correctIndex: 0,
      explanation: "An overly large learning rate causes gradient steps to bounce past or away from the optimum.",
    },
  ]);
})();
