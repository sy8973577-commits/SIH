const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Animal = require('../models/Animal');
const HealthRecord = require('../models/HealthRecord');
require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize the GoogleGenerativeAI client
const genAI = new GoogleGenerativeAI(process.env.API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

// A function to get a prescription from the Generative AI model
async function getPrescriptionFromAI(animalType, symptoms) {
  const prompt = `You are a veterinary assistant. Provide a possible diagnosis and treatment plan for a ${animalType} with the following symptoms: ${symptoms}. Return the response as a JSON object with the following keys: "diagnosis", "treatment", and "medication" (which should be an object with "name", "dosage", and "frequency" keys).`;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    console.log("AI Response:", text);

    try {
        const jsonText = text.replace(/```json\n/g, '').replace(/```/g, '');
        const jsonResponse = JSON.parse(jsonText);
        return {
            diagnosis: jsonResponse.diagnosis || 'Could not determine diagnosis.',
            treatment: jsonResponse.treatment || 'Could not determine treatment.',
            medication: jsonResponse.medication || { name: 'Consult a veterinarian', dosage: '', frequency: '' }
        };
    } catch (error) {
        console.error('Error parsing AI response:', error);
        return {
            diagnosis: 'Could not parse AI response.',
            treatment: 'The AI returned a response, but it was not in the expected format.',
            medication: { name: 'None', dosage: '', frequency: '' }
        };
    }
  } catch (error) {
    console.error('Error generating content:', error);
    return {
      diagnosis: 'Error generating prescription',
      treatment: 'An error occurred while generating the prescription.',
      medication: { name: 'None', dosage: '', frequency: '' }
    };
  }
}

// @route   POST /api/ai/prescribe
// @desc    Get an AI-generated prescription
// @access  Private
router.post('/prescribe', auth, async (req, res) => {
  const { animalId, symptoms } = req.body;

  try {
    // Verify animal exists and belongs to user
    const existingAnimal = await Animal.findOne({ _id: animalId, user: req.user.id });
    if (!existingAnimal) {
      return res.status(404).json({ msg: 'Animal not found or does not belong to user' });
    }

    // Get the AI prescription
    const prescription = await getPrescriptionFromAI(existingAnimal.type, symptoms);

    // Create a new health record with the prescription
    const newRecord = new HealthRecord({
      animal: animalId,
      user: req.user.id,
      observationType: 'Symptom',
      description: `Symptoms: ${symptoms}`,
      symptoms: symptoms.split(',').map(s => s.trim()),
      diagnosis: prescription.diagnosis,
      treatment: prescription.treatment,
      medication: prescription.medication,
      recordedBy: 'AI',
    });

    const record = await newRecord.save();
    res.json(record);
  } catch (err) {
    console.error(err.message);
    res.status(400).json({ msg: err.message });
  }
});

module.exports = router;
