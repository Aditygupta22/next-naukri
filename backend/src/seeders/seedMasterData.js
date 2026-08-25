import { connectDB } from '../config/db.js';
import { syncModels, MasterState, MasterCity, MasterSkill, MasterIndustry, MasterStream, MasterCourse, MasterInterest } from '../models/index.js';

const STATES_WITH_CITIES = {
  'Delhi': ['New Delhi', 'Dwarka', 'Rohini'],
  'Maharashtra': ['Mumbai', 'Pune', 'Nagpur', 'Nashik', 'Thane'],
  'Karnataka': ['Bengaluru', 'Mysuru', 'Mangaluru', 'Hubballi'],
  'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Salem'],
  'Telangana': ['Hyderabad', 'Warangal', 'Nizamabad'],
  'Uttar Pradesh': ['Noida', 'Lucknow', 'Ghaziabad', 'Kanpur', 'Varanasi', 'Agra'],
  'Haryana': ['Gurugram', 'Faridabad', 'Panipat'],
  'West Bengal': ['Kolkata', 'Howrah', 'Durgapur'],
  'Gujarat': ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot'],
  'Rajasthan': ['Jaipur', 'Jodhpur', 'Udaipur', 'Kota'],
  'Punjab': ['Chandigarh', 'Ludhiana', 'Amritsar'],
  'Kerala': ['Kochi', 'Thiruvananthapuram', 'Kozhikode'],
  'Madhya Pradesh': ['Bhopal', 'Indore', 'Gwalior', 'Jabalpur'],
  'Bihar': ['Patna', 'Gaya'],
  'Andhra Pradesh': ['Visakhapatnam', 'Vijayawada', 'Guntur'],
  'Odisha': ['Bhubaneswar', 'Cuttack'],
  'Assam': ['Guwahati', 'Dibrugarh'],
  'Chandigarh': ['Chandigarh'],
};

const SKILLS = [
  'JavaScript', 'TypeScript', 'React.js', 'Next.js', 'Node.js', 'Express.js', 'Redux',
  'HTML5', 'CSS3', 'SCSS', 'Tailwind CSS', 'Bootstrap', 'Vue.js', 'Angular', 'Java',
  'Spring Boot', 'Python', 'Django', 'Flask', 'FastAPI', 'C++', 'C#', '.NET', 'PHP',
  'Laravel', 'Ruby on Rails', 'Go', 'Rust', 'Kotlin', 'Swift', 'Flutter', 'React Native',
  'SQL', 'PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'GraphQL', 'REST APIs', 'Docker',
  'Kubernetes', 'AWS', 'Azure', 'Google Cloud Platform', 'CI/CD', 'Jenkins', 'Git',
  'Linux', 'Machine Learning', 'Deep Learning', 'Data Analysis', 'Data Science',
  'Power BI', 'Tableau', 'Excel', 'Digital Marketing', 'SEO', 'Content Writing',
  'UI/UX Design', 'Figma', 'Adobe Photoshop', 'Product Management', 'Sales',
  'Business Development', 'Communication Skills', 'Project Management',
];

const INDUSTRIES = [
  'Information Technology', 'E-commerce', 'Banking & Finance', 'Healthcare',
  'Education', 'Manufacturing', 'Retail', 'Telecommunications', 'Automotive',
  'Real Estate', 'Media & Entertainment', 'Hospitality', 'Logistics & Supply Chain',
  'Consulting', 'Insurance', 'FMCG', 'Pharmaceuticals', 'Energy', 'Construction',
  'Agriculture',
];

const STREAMS = [
  'Computer Science', 'Information Technology', 'Electronics & Communication',
  'Electrical Engineering', 'Mechanical Engineering', 'Civil Engineering',
  'Commerce', 'Business Administration', 'Economics', 'Mathematics', 'Physics',
  'Statistics', 'Biotechnology', 'Design', 'Mass Communication',
];

const COURSES = [
  'B.Tech Computer Science', 'B.Tech Information Technology', 'B.Tech Electronics',
  'B.Tech Mechanical', 'B.Tech Civil', 'B.E. Computer Science', 'BCA', 'MCA',
  'B.Sc Computer Science', 'M.Sc Computer Science', 'B.Com', 'M.Com', 'BBA', 'MBA',
  'B.A. Economics', 'M.A. Economics', 'Diploma in Computer Engineering',
  'B.Design', 'M.Design', 'B.A. Mass Communication', 'Ph.D Computer Science',
  'B.Sc Data Science', 'M.Sc Data Science', 'B.Tech Biotechnology',
  'Bachelor of Pharmacy', 'B.Arch', 'Chartered Accountancy', 'Company Secretary',
  'B.Sc Statistics', 'Executive MBA',
];

const INTERESTS = [
  'Web Development', 'Mobile Development', 'Artificial Intelligence', 'Cybersecurity',
  'Cloud Computing', 'Blockchain', 'Game Development', 'Robotics', 'IoT',
  'Data Visualization', 'Product Design', 'Content Creation', 'Public Speaking',
  'Photography', 'Entrepreneurship', 'Finance & Investing', 'Sports Analytics',
  'Music Production', 'Travel & Exploration', 'Volunteering',
];

const seedSimpleEntity = async (Model, names, label) => {
  let created = 0;
  for (const name of names) {
    const [, wasCreated] = await Model.findOrCreate({ where: { name }, defaults: { name } });
    if (wasCreated) created += 1;
  }
  console.log(`${label}: ${created} new / ${names.length} total`);
};

const seedStatesAndCities = async () => {
  let stateCount = 0;
  let cityCount = 0;
  for (const [stateName, cities] of Object.entries(STATES_WITH_CITIES)) {
    const [state, stateCreated] = await MasterState.findOrCreate({
      where: { name: stateName },
      defaults: { name: stateName },
    });
    if (stateCreated) stateCount += 1;

    for (const cityName of cities) {
      const [, cityCreated] = await MasterCity.findOrCreate({
        where: { name: cityName, stateId: state.id },
        defaults: { name: cityName, stateId: state.id },
      });
      if (cityCreated) cityCount += 1;
    }
  }
  console.log(`States: ${stateCount} new. Cities: ${cityCount} new.`);
};

const run = async () => {
  try {
    await connectDB();
    await syncModels();

    await seedStatesAndCities();
    await seedSimpleEntity(MasterSkill, SKILLS, 'Skills');
    await seedSimpleEntity(MasterIndustry, INDUSTRIES, 'Industries');
    await seedSimpleEntity(MasterStream, STREAMS, 'Streams');
    await seedSimpleEntity(MasterCourse, COURSES, 'Courses');
    await seedSimpleEntity(MasterInterest, INTERESTS, 'Interests');

    console.log('Master data seed complete.');
    process.exit(0);
  } catch (error) {
    console.error('Master data seed failed:', error.message);
    process.exit(1);
  }
};

run();
