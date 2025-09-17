require('dotenv').config({ path: './.env' });
const mongoose = require('mongoose');
const KnowledgeArticle = require('../models/KnowledgeArticle');

const knowledgeContent = [
  {
    type: "INFO",
    title: "Biosecurity Best Practices for Poultry Farms",
    description: "Learn essential biosecurity measures to protect your poultry from disease outbreaks and maintain healthy flocks.",
    author: "BIOSECURE TEAM",
    authorType: "Verified Vet",
    category: "Biosecurity",
    featured: true,
    thumbnail: "https://img.youtube.com/vi/3s_4yXW-s_c/hqdefault.jpg", // Placeholder thumbnail
    content: "## Biosecurity Best Practices for Poultry Farms\n\nThis video provides an in-depth look at the most effective biosecurity measures you can implement on your poultry farm. Protecting your flock from diseases is crucial for their health and your farm's productivity.\n\n### Key Takeaways:\n\n*   **Perimeter Security:** Establish a clear perimeter around your farm to control access.\n*   **Visitor Management:** Implement strict protocols for all visitors, including requiring clean clothing and footwear, and vehicle disinfection.\n*   **Flock Health Monitoring:** Regularly observe your birds for any signs of illness and report unusual behavior immediately.\n*   **Cleaning and Disinfection:** Maintain a rigorous cleaning and disinfection schedule for all equipment, housing, and vehicles.\n*   **Pest Control:** Implement effective pest control measures to prevent the spread of disease by rodents and insects.\n\nWatch the full video to learn how to create a robust biosecurity plan tailored to your farm's needs.",
    videoUrl: "https://www.youtube.com/watch?v=3s_4yXW-s_c"
  },
  {
    type: "article",
    title: "Understanding Avian Influenza: Prevention and Control",
    description: "Comprehensive guide on identifying, preventing, and managing avian influenza outbreaks in commercial poultry operations.",
    author: "Regional Vet Office",
    authorType: "Official",
    category: "Disease Control",
    featured: false,
    content: "## Understanding Avian Influenza: Prevention and Control\n\nAvian Influenza (AI), commonly known as bird flu, is a highly contagious viral disease that can affect all species of birds. It can cause severe illness and death in poultry, leading to significant economic losses for farmers.\n\n### How AI Spreads:\n\n*   **Direct Contact:** Contact with infected birds, their droppings, or secretions.\n*   **Contaminated Equipment:** Spread through contaminated feed, water, equipment, and vehicles.\n*   **Wild Birds:** Wild birds, particularly waterfowl, are natural carriers of AI viruses and can introduce the disease to domestic flocks.\n\n### Prevention Strategies:\n\n*   **Strict Biosecurity:** Implement and maintain rigorous biosecurity measures, including limiting access to your farm, cleaning and disinfecting equipment, and controlling pests.\n*   **Flock Monitoring:** Regularly monitor your birds for signs of illness, such as decreased appetite, respiratory distress, or sudden death.\n*   **Vaccination:** In some regions, vaccination may be used as part of a comprehensive AI control program.\n*   **Reporting:** Report any suspected cases of AI to your local veterinary authorities immediately.\n\n### Control Measures During an Outbreak:\n\n*   **Quarantine:** Immediately quarantine affected premises to prevent further spread.\n*   **Culling:** In severe outbreaks, culling of infected and exposed birds may be necessary to control the disease.\n*   **Disinfection:** Thoroughly clean and disinfect all affected premises and equipment.\n\nFor more detailed information, refer to the official guidelines provided by the USDA APHIS.",
    fileUrl: "https://www.aphis.usda.gov/animal_health/downloads/animal_diseases/ai/hpaifactsheet_recommendations-non-poultry-species.pdf"
  },
  {
    type: "infographic",
    title: "Visitor Protocol Checklist",
    description: "Visual guide showing step-by-step visitor entry procedures and required protective equipment.",
    author: "BioSecure Team",
    authorType: "Expert",
    category: "Protocols",
    featured: true,
    thumbnail: "https://www.maine.gov/dacf/ahw/animal_health/images/biosecurity_visitor_checklist_thumb.jpg", // Placeholder thumbnail
    content: "## Visitor Protocol Checklist\n\nControlling visitor access is a critical component of any effective biosecurity plan. This checklist provides a step-by-step guide to ensure that all visitors to your farm adhere to strict biosecurity protocols, minimizing the risk of disease introduction.\n\n### Before Entry:\n\n*   **Schedule Visits:** All visits should be scheduled in advance.\n*   **Health Declaration:** Visitors must complete a health declaration form, confirming they have not been in contact with sick animals or visited other farms recently.\n*   **Clean Clothing:** Require visitors to wear clean clothing and footwear, or provide disposable coveralls and boots.\n*   **Vehicle Disinfection:** All vehicles entering the farm perimeter should be disinfected.\n\n### During Visit:\n\n*   **Supervision:** Visitors must be supervised at all times.\n*   **Restricted Areas:** Clearly mark and restrict access to animal housing areas.\n*   **Hand Hygiene:** Ensure visitors use hand sanitizers or wash their hands thoroughly before and after contact with animals or equipment.\n\n### After Visit:\n\n*   **Exit Procedures:** Follow proper exit procedures, including removal of disposable protective gear and hand washing.\n\nDownload the full PDF checklist for a comprehensive guide to implementing a robust visitor protocol on your farm.",
    fileUrl: "https://www.maine.gov/dacf/ahw/animal_health/documents/biosecurity/Visitor_Checklist.pdf"
  },
  {
    type: "guideline",
    title: "Feed Safety and Storage Guidelines",
    description: "Official guidelines for safe feed handling, storage, and quality control to prevent contamination.",
    author: "Ministry of Agriculture",
    authorType: "Official",
    category: "Feed Safety",
    featured: false,
    content: "## Feed Safety and Storage Guidelines\n\nEnsuring the safety and quality of animal feed is paramount for maintaining animal health and preventing the spread of disease. Contaminated feed can introduce pathogens and toxins into your flock, leading to illness and reduced productivity.\n\n### Key Principles of Feed Safety:\n\n*   **Source Quality:** Obtain feed from reputable suppliers who adhere to strict quality control standards.\n*   **Proper Storage:** Store feed in a dry, cool, and well-ventilated area, protected from pests and rodents.\n*   **Prevent Contamination:** Implement measures to prevent contamination of feed by feces, urine, or other foreign materials.\n*   **First-In, First-Out (FIFO):m Use older feed before newer feed to ensure freshness and prevent spoilage.\n*   **Regular Inspection:** Regularly inspect feed for signs of mold, spoilage, or pest infestation.\n\n### Storage Best Practices:\n\n*   **Elevated Storage:** Store feed bags on pallets or elevated platforms to prevent moisture absorption and pest access.\n*   **Sealed Containers:** Use sealed, rodent-proof containers for bulk feed storage.\n*   **Cleanliness:** Keep feed storage areas clean and free of debris.\n\nAdhering to these guidelines will help safeguard your animals' health and the overall biosecurity of your farm.",
    fileUrl: "https://www.fao.org/3/a-i9729e.pdf" // Placeholder for a generic FAO emergency response guideline
  },
  {
    type: "INFO",
    title: "Proper Disinfection Techniques",
    description: "Step-by-step demonstration of effective disinfection methods for facilities, equipment, and vehicles.",
    author: "BIOSECURE TEAM",
    authorType: "Verified Vet",
    category: "Hygiene",
    featured: false,
    thumbnail: "https://img.youtube.com/vi/VIOwydNgAVY/hqdefault.jpg", // Placeholder thumbnail
    content: "## Proper Disinfection Techniques\n\nEffective disinfection is a cornerstone of biosecurity, crucial for eliminating pathogens and preventing disease transmission on your farm. This video demonstrates the correct procedures for disinfecting various surfaces and equipment.\n\n### Steps for Effective Disinfection:\n\n1.  **Clean First:** Always clean surfaces thoroughly with soap and water to remove organic matter before applying disinfectant. Disinfectants are less effective on dirty surfaces.\n2.  **Choose the Right Disinfectant:** Select a disinfectant that is effective against the specific pathogens you are targeting and safe for your animals and environment.\n3.  **Follow Manufacturer's Instructions:** Adhere strictly to the recommended dilution rates, contact times, and application methods specified by the disinfectant manufacturer.\n4.  **Apply Thoroughly:** Ensure the disinfectant makes full contact with all surfaces for the recommended duration.\n5.  **Rinse (if necessary):m Some disinfectants require rinsing after the contact time to prevent residue buildup.\n\nRegular and proper disinfection practices significantly reduce the risk of disease outbreaks on your farm.",
    videoUrl: "https://youtu.be/VIOwydNgAVY?si=shDrcxnUoHp3zfpo"
  },
  {
    type: "article",
    title: "Emergency Response Planning",
    description: "How to develop and implement emergency response plans for disease outbreaks and biosecurity breaches.",
    author: "Farm Safety Institute",
    authorType: "Expert", 
    category: "Emergency",
    featured: false,
    content: "## Emergency Response Planning for Farms\n\nHaving a well-defined emergency response plan is vital for any farm, especially when facing potential disease outbreaks or biosecurity breaches. A swift and coordinated response can mitigate losses and protect your animals and livelihood.\n\n### Key Components of an Emergency Plan:\n\n*   **Identification and Reporting:** Clearly define procedures for identifying and reporting suspected disease outbreaks to relevant authorities.\n*   **Containment Measures:** Outline steps to immediately contain the spread of disease, including isolating affected animals and restricting movement.\n*   **Communication Strategy:** Establish communication channels with staff, veterinarians, and regulatory bodies.\n*   **Resource Allocation:** Identify and allocate necessary resources, suchs as protective equipment, disinfectants, and emergency housing.\n\n### Training and Drills:\n\n*   **Regular Training:** Conduct regular training sessions for all staff on emergency procedures, including proper use of PPE and communication protocols.\n*   **Drills:** Conduct periodic drills to test the effectiveness of the emergency plan and identify areas for improvement.\n\nDeveloping a comprehensive emergency response plan is an investment in your farm's resilience and ability to recover from unforeseen events.",
    fileUrl: "https://www.fao.org/3/i7270e/i7270e.pdf" // Placeholder for a generic FAO emergency response guideline
  }
];

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected...');

    await KnowledgeArticle.deleteMany();
    console.log('Previous articles deleted.');

    // Map knowledgeContent to ensure _id is not passed and content is correctly formatted
    const articlesToInsert = knowledgeContent.map(article => {
      const { id, ...rest } = article; // Remove the 'id' field as MongoDB will generate _id
      return { ...rest };
    });

    await KnowledgeArticle.insertMany(articlesToInsert);
    console.log('Database seeded!');

    await mongoose.disconnect();
    console.log('MongoDB Disconnected.');
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seedDB();