import crypto from 'crypto';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/db.js';
import User from '../models/User.js';
import Job from '../models/Job.js';
import Candidate from '../models/Candidate.js';
import Evaluation from '../models/Evaluation.js';
import Activity from '../models/Activity.js';
import JobPosting from '../models/JobPosting.js';

const DEMO_EMAIL = 'demo@vettora.ai';
const DEMO_PASSWORD = 'DemoPassword123!';

async function resetDemoData() {
  const demoUser = await User.findOne({ email: DEMO_EMAIL });
  if (!demoUser) {
    console.log('[Vettora Demo] No demo recruiter account found. Nothing to reset.');
    return;
  }

  await Promise.all([
    Evaluation.deleteMany({ evaluatedBy: demoUser._id }),
    Candidate.deleteMany({ uploadedBy: demoUser._id }),
    Job.deleteMany({ createdBy: demoUser._id }),
    JobPosting.deleteMany({ recruiterId: demoUser._id }),
    Activity.deleteMany({ userId: demoUser._id }),
    User.deleteOne({ _id: demoUser._id }),
  ]);

  console.log('[Vettora Demo] Demo data for demo@vettora.ai removed cleanly.');
}

async function seedDemoData() {
  let demoUser = await User.findOne({ email: DEMO_EMAIL });
  if (demoUser) {
    console.log('[Vettora Demo] Resetting previous demo@vettora.ai data first...');
    await resetDemoData();
  }

  demoUser = await User.create({
    name: 'Aarav Mehta (Demo)',
    email: DEMO_EMAIL,
    password: DEMO_PASSWORD,
    role: 'recruiter',
  });

  const jobs = await Job.insertMany([
    {
      title: 'Senior Full-Stack Engineer',
      department: 'Engineering',
      employmentType: 'Full-time',
      workMode: 'Hybrid',
      location: 'Bengaluru, India',
      experience: '4–6 years',
      salaryRange: '₹28L – ₹38L',
      description:
        'Build and scale Vettora’s core React, Node.js, and MongoDB recruitment intelligence platform.',
      requiredSkills: ['React', 'Node.js', 'MongoDB', 'TypeScript', 'REST APIs'],
      preferredSkills: ['Docker', 'AWS', 'Tailwind CSS'],
      education: "Bachelor's in Computer Science or equivalent",
      responsibilities: [
        'Architect scalable backend APIs and MongoDB schemas',
        'Build responsive React interfaces with strong UX polish',
        'Collaborate with product and AI engineering teams',
      ],
      openings: 2,
      status: 'active',
      applicationCount: 3,
      createdBy: demoUser._id,
    },
    {
      title: 'Product Designer (SaaS)',
      department: 'Design',
      employmentType: 'Full-time',
      workMode: 'Remote',
      location: 'Remote (India)',
      experience: '3–5 years',
      salaryRange: '₹20L – ₹28L',
      description:
        'Design clean, high-trust enterprise SaaS workflows for modern talent acquisition teams.',
      requiredSkills: ['Figma', 'Design Systems', 'User Research', 'Prototyping'],
      preferredSkills: ['HTML/CSS', 'B2B SaaS'],
      education: 'Design degree or equivalent portfolio',
      responsibilities: [
        'Own end-to-end UX flows across Vettora modules',
        'Maintain our Figma and Tailwind design tokens',
      ],
      openings: 1,
      status: 'active',
      applicationCount: 0,
      createdBy: demoUser._id,
    },
    {
      title: 'Applied AI Engineer',
      department: 'Data Science',
      employmentType: 'Full-time',
      workMode: 'Hybrid',
      location: 'San Francisco, CA',
      experience: '3+ years',
      salaryRange: '$155,000 – $190,000',
      description:
        'Develop structured LLM evaluation pipelines, prompt guardrails, and explainable ranking systems.',
      requiredSkills: ['Python', 'Node.js', 'LLMs', 'Prompt Engineering', 'Zod'],
      preferredSkills: ['Gemini API', 'Vector Search'],
      education: 'B.S. or M.S. in Computer Science / AI',
      responsibilities: [
        'Design deterministic scoring and schema validation pipelines',
        'Improve evaluation reliability and fairness guardrails',
      ],
      openings: 1,
      status: 'draft',
      applicationCount: 0,
      createdBy: demoUser._id,
    },
  ]);

  const primaryJob = jobs[0];

  const sampleCandidates = [
    {
      fullName: 'Priya Sharma (Demo)',
      email: 'priya.sharma.demo@example.com',
      phone: '+91 98765 00001',
      location: 'Bengaluru, India',
      totalExperience: '5 years',
      experienceYears: 5,
      skills: ['React', 'Node.js', 'MongoDB', 'TypeScript', 'Docker', 'AWS'],
      previousCompanies: ['Razorpay', 'Freshworks'],
      education: [
        { degree: 'B.Tech Computer Science', institution: 'NIT Surathkal', year: '2021' },
      ],
      projects: [
        {
          name: 'Multi-tenant Analytics Dashboard',
          description: 'Built real-time React + Node.js + MongoDB analytics serving 50k MAU.',
          technologies: ['React', 'Node.js', 'MongoDB'],
        },
      ],
      resumeFileName: 'priya_sharma_demo.pdf',
      recruiterStatus: 'shortlisted',
      demoScores: {
        overallScore: 91,
        skillsScore: 94,
        experienceScore: 90,
        projectScore: 92,
        educationScore: 85,
        requirementScore: 88,
        matchCategory: 'Strong Match',
        recommendation: 'strong_match',
      },
    },
    {
      fullName: 'Rohan Kapoor (Demo)',
      email: 'rohan.kapoor.demo@example.com',
      phone: '+91 98765 00002',
      location: 'Pune, India',
      totalExperience: '4 years',
      experienceYears: 4,
      skills: ['React', 'Node.js', 'PostgreSQL', 'Express', 'Tailwind CSS'],
      previousCompanies: ['Zoho'],
      education: [
        { degree: 'B.E. Information Technology', institution: 'Pune University', year: '2022' },
      ],
      projects: [
        {
          name: 'Workflow Automation Engine',
          description: 'Developed REST APIs in Node.js and React builder UI.',
          technologies: ['React', 'Node.js', 'Express'],
        },
      ],
      resumeFileName: 'rohan_kapoor_demo.pdf',
      recruiterStatus: 'under_review',
      demoScores: {
        overallScore: 76,
        skillsScore: 78,
        experienceScore: 75,
        projectScore: 80,
        educationScore: 75,
        requirementScore: 70,
        matchCategory: 'Potential Match',
        recommendation: 'potential_match',
      },
    },
    {
      fullName: 'Ananya Iyer (Demo)',
      email: 'ananya.iyer.demo@example.com',
      phone: '+91 98765 00003',
      location: 'Chennai, India',
      totalExperience: '2 years',
      experienceYears: 2,
      skills: ['React', 'JavaScript', 'CSS', 'Figma'],
      previousCompanies: ['TCS'],
      education: [
        { degree: 'B.Sc Computer Science', institution: 'Madras University', year: '2024' },
      ],
      projects: [
        {
          name: 'Customer Portal UI',
          description: 'Built responsive frontend components in React.',
          technologies: ['React', 'JavaScript'],
        },
      ],
      resumeFileName: 'ananya_iyer_demo.pdf',
      recruiterStatus: 'new',
      demoScores: {
        overallScore: 54,
        skillsScore: 55,
        experienceScore: 45,
        projectScore: 60,
        educationScore: 70,
        requirementScore: 50,
        matchCategory: 'Needs Review',
        recommendation: 'review',
      },
    },
  ];

  for (const item of sampleCandidates) {
    const fileHash = crypto
      .createHash('sha256')
      .update(item.resumeFileName)
      .digest('hex');

    const cand = await Candidate.create({
      jobId: primaryJob._id,
      fullName: item.fullName,
      email: item.email,
      phone: item.phone,
      location: item.location,
      education: item.education,
      totalExperience: item.totalExperience,
      experienceYears: item.experienceYears,
      skills: item.skills,
      projects: item.projects,
      previousCompanies: item.previousCompanies,
      resumeFileName: item.resumeFileName,
      resumeStoragePath: `/demo/${item.resumeFileName}`,
      resumeMimeType: 'application/pdf',
      resumeFileSize: 102400,
      fileHash,
      resumeText: `[DEMO RESUME EXCERPT] ${item.fullName} — ${item.totalExperience} experience with ${item.skills.join(', ')}.`,
      parsingStatus: 'parsed',
      screeningStatus: 'completed',
      recruiterStatus: item.recruiterStatus,
      uploadedBy: demoUser._id,
    });

    await Evaluation.create({
      candidateId: cand._id,
      jobId: primaryJob._id,
      ...item.demoScores,
      matchingSkills: item.skills.slice(0, 3).map((s) => ({
        skill: s,
        evidence: `[DEMO] Demonstrated ${s} in production projects.`,
        verified: true,
      })),
      missingSkills:
        item.demoScores.overallScore < 80 ? ['MongoDB', 'TypeScript'] : [],
      strengths: [
        `[DEMO EVALUATION] ${item.totalExperience} relevant software engineering experience.`,
      ],
      concerns:
        item.demoScores.overallScore < 80
          ? ['[DEMO EVALUATION] Verify backend MongoDB depth during technical round.']
          : [],
      reasoning:
        '[DEMO EVALUATION] Sample seeded evaluation for demonstration purposes only.',
      evaluationStatus: 'completed',
      provider: 'demo-seed',
      evaluatedBy: demoUser._id,
      evaluatedAt: new Date(),
    });
  }

  await Activity.insertMany([
    {
      userId: demoUser._id,
      type: 'job_created',
      title: 'New job created',
      description: `${primaryJob.title} (${primaryJob.department})`,
      entityId: primaryJob._id,
      entityType: 'Job',
    },
    {
      userId: demoUser._id,
      type: 'screening_completed',
      title: 'Screening completed',
      description: `[DEMO] 3/3 candidates evaluated for ${primaryJob.title}`,
      entityId: primaryJob._id,
      entityType: 'Job',
    },
  ]);

  console.log('[Vettora Demo] Seeded demo environment successfully.');
  console.log(`[Vettora Demo] Login Email: ${DEMO_EMAIL}`);
  console.log(`[Vettora Demo] Password:    ${DEMO_PASSWORD}`);
}

async function main() {
  await connectDatabase();
  const isReset = process.argv.includes('--reset');
  if (isReset) {
    await resetDemoData();
  } else {
    await seedDemoData();
  }
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error('[Vettora Demo] Error:', err);
  process.exit(1);
});
