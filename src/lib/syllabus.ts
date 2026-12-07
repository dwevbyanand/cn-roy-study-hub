// Course lists for each IIT Madras BS programme.
// Sources: https://study.iitm.ac.in/ds/academics.html and https://study.iitm.ac.in/mg/academics.html
import type { DegreeKey, Level } from './constants'

export const syllabus: Record<DegreeKey, Record<Level, string[]>> = {
  "mg": {
    "Foundation": [
      "Mathematics for Data Science 1",
      "Statistics for Data Science 1",
      "Computational Thinking",
      "English 1",
      "Principles of Economics",
      "Financial Accounting",
      "Business Statistics",
      "Management Thought and Practice"
    ],
    "Diploma": [
      "Python for Data Analytics",
      "Data Management",
      "Analysis of Economic Data",
      "Marketing Analytics",
      "HR Analytics",
      "Financial Analytics",
      "Operations Management",
      "Supply Chain Analytics",
      "Business Management Project",
      "Business Analytics Project",
      "Corporate Finance",
      "Organizational Behaviour",
      "Money Banking and Financial Markets",
      "Marketing Management",
      "Macroeconomics",
      "Managerial Economics"
    ],
    "Degree": [
      "Strategies for Professional Growth",
      "GenAI for Business",
      "Digital Business",
      "Logistics and Supply Chain Management",
      "Applied Time Series Analysis",
      "Market Intelligence",
      "Introduction to game theory",
      "Public finance",
      "Economics of AI",
      "Industrial Organisation",
      "Research design for social data science",
      "Project finance",
      "Corporate valuation",
      "Financial forensics",
      "ALM and Risk",
      "Capital markets and derivatives",
      "Digital marketing",
      "Brand Management",
      "Consumer behavior",
      "Design thinking",
      "Computational optimization",
      "Business research methods",
      "Sustainable business models",
      "Digital business strategy and models",
      "Family business",
      "Social media computing",
      "Performance Management",
      "Responsible AI"
    ]
  },
  "ds": {
    "Foundation": [
      "Mathematics for Data Science 1",
      "Statistics for Data Science 1",
      "Computational Thinking",
      "English 1",
      "Mathematics for Data Science 2",
      "Statistics for Data Science 2",
      "Programming in Python",
      "English 2"
    ],
    "Diploma": [
      "Database Management Systems",
      "Programming, Data Structures and Algorithms using Python",
      "Modern Application Development 1",
      "Modern Application Development I - Project",
      "Programming Concepts using Java",
      "Modern Application Development 2",
      "Modern Application Development II - Project",
      "System Commands",
      "Machine Learning Foundations",
      "Business Data Management",
      "Machine Learning Techniques",
      "Machine Learning Practice",
      "Machine Learning Practice - Project",
      "Tools in Data Science",
      "Business Data Management - Project",
      "Business Analytics",
      "Introduction to Deep Learning and Generative AI",
      "Deep Learning and Generative AI - Project"
    ],
    "Degree": [
      "Software Engineering",
      "Software Testing",
      "AI: Search Methods for Problem Solving",
      "Deep Learning",
      "Strategies for Professional Growth",
      "Algorithmic Thinking in Bioinformatics",
      "Big Data and Biological Networks",
      "Data Visualization Design",
      "Speech Technology",
      "Design Thinking for Data-Driven App Development",
      "Industry 4.0",
      "Market Research",
      "Privacy & Security in Online Social Media",
      "Introduction to Big Data",
      "Financial Forensics",
      "Linear Statistical Models",
      "Advanced Algorithms",
      "Statistical Computing",
      "Computer Systems Design",
      "Programming in C",
      "Mathematical Thinking",
      "Large Language Models",
      "Introduction to Natural Language Processing (i-NLP)",
      "Deep Learning for Computer Vision",
      "Managerial Economics",
      "Game Theory and Strategy",
      "Corporate Finance",
      "Deep Learning Practice",
      "Operating Systems",
      "Mathematical Foundations of Generative AI",
      "Algorithms for Data Science (ADS)",
      "Machine Learning Operations (MLOps)",
      "Data Science and AI Lab",
      "App Dev Lab",
      "Computer Networks",
      "Theory of Computation",
      "Reinforcement Learning",
      "Compiler Design",
      "Discrete Mathematics",
      "Sequential Decision Making",
      "Linear Models with Applications"
    ]
  }
}

/** Subject names for a degree ('both'/'all' merges the two), optionally for one level. */
export function subjectsFor(degree: DegreeKey | 'both' | 'all', level?: Level): string[] {
  const programmes =
    degree === 'both' || degree === 'all'
      ? Object.values(syllabus)
      : [syllabus[degree]]

  const names = programmes.flatMap(programme =>
    level ? programme?.[level] ?? [] : Object.values(programme ?? {}).flat(),
  )

  return [...new Set(names)].sort((a, b) =>
    a.localeCompare(b, 'en', { numeric: true }),
  )
}
