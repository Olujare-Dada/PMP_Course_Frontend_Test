// Simple test script to check if the backend API is working
const API_BASE_URL = 'https://pmp-course-backend.onrender.com';

async function testAPI() {
  console.log('Testing API endpoints...');
  
  // Test 1: Check if server is running
  try {
    const response = await fetch(`${API_BASE_URL}/docs`);
    console.log('Server status:', response.status);
    console.log('Server is running:', response.ok);
  } catch (error) {
    console.error('Server not accessible:', error.message);
  }
  
  // Test 2: Check milestones endpoint (without auth)
  try {
    const response = await fetch(`${API_BASE_URL}/quiz/milestones`);
    console.log('Milestones endpoint status:', response.status);
    if (response.ok) {
      const data = await response.json();
      console.log('Milestones response:', data);
    } else {
      console.log('Milestones endpoint requires authentication');
    }
  } catch (error) {
    console.error('Error testing milestones endpoint:', error.message);
  }
  
  // Test 3: Check questions endpoint (without auth)
  try {
    const response = await fetch(`${API_BASE_URL}/quiz/questions`);
    console.log('Questions endpoint status:', response.status);
    if (response.ok) {
      const data = await response.json();
      console.log('Questions response:', data);
    } else {
      console.log('Questions endpoint requires authentication');
    }
  } catch (error) {
    console.error('Error testing questions endpoint:', error.message);
  }
}

testAPI(); 