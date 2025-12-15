const {
  processTaskWithCallback,
  processTaskWithPromise,
  processTaskWithAsyncAwait,
  demonstratePromiseAll,
  demonstratePromiseRace,
  TaskProcessingError,
  tasksData
} = require('./taskRunner');

// Test data - a simple task that won't fail
const testTask = {
  id: 999,
  title: "Test task",
  description: "A simple test task",
  priority: "medium",
  estimatedTime: 100,
  shouldFail: false
};

// Test data - a task that will fail
const failingTask = {
  id: 998,
  title: "Failing test task",
  description: "A task designed to fail",
  priority: "high",
  estimatedTime: 200,
  shouldFail: true
};

async function runTests() {
  console.log('🧪 RUNNING TESTS FOR ASYNC TASK RUNNER');
  console.log('=====================================\n');

  // Test 1: Callback function
  console.log('Test 1: Callback-based processing');
  console.log('----------------------------------');
  
  await new Promise((resolve) => {
    processTaskWithCallback(testTask, (error, result) => {
      if (error) {
        console.log('❌ Test 1 Failed:', error.message);
      } else {
        console.log('✅ Test 1 Passed: Callback processing works');
        console.log(`   Result: ${result.title} - ${result.status}`);
      }
      resolve();
    });
  });

  // Test 2: Promise function
  console.log('\nTest 2: Promise-based processing');
  console.log('--------------------------------');
  
  try {
    const result = await processTaskWithPromise(testTask);
    console.log('✅ Test 2 Passed: Promise processing works');
    console.log(`   Result: ${result.title} - ${result.status}`);
  } catch (error) {
    console.log('❌ Test 2 Failed:', error.message);
  }

  // Test 3: Async/await function
  console.log('\nTest 3: Async/await processing');
  console.log('------------------------------');
  
  try {
    const result = await processTaskWithAsyncAwait(testTask);
    console.log('✅ Test 3 Passed: Async/await processing works');
    console.log(`   Result: ${result.title} - ${result.status}`);
  } catch (error) {
    console.log('❌ Test 3 Failed:', error.message);
  }

  // Test 4: Error handling
  console.log('\nTest 4: Error handling with failing task');
  console.log('----------------------------------------');
  
  try {
    await processTaskWithPromise(failingTask);
    console.log('❌ Test 4 Failed: Should have thrown an error');
  } catch (error) {
    console.log('✅ Test 4 Passed: Error handling works');
    console.log(`   Error caught: ${error.message}`);
  }

  // Test 5: Custom Error class
  console.log('\nTest 5: Custom Error class');
  console.log('--------------------------');
  
  const customError = new TaskProcessingError(
    'Test error message',
    999,
    'Test Task',
    new Error('Original error')
  );
  
  if (customError.name === 'TaskProcessingError' && 
      customError.taskId === 999 && 
      customError.taskTitle === 'Test Task') {
    console.log('✅ Test 5 Passed: Custom Error class works correctly');
    console.log(`   Error properties: ${customError.name}, ID: ${customError.taskId}`);
  } else {
    console.log('❌ Test 5 Failed: Custom Error class not working correctly');
  }

  // Test 6: Promise.all demonstration
  console.log('\nTest 6: Promise.all functionality');
  console.log('---------------------------------');
  
  try {
    const reliableTasks = tasksData.filter(task => !task.shouldFail).slice(0, 3);
    const results = await demonstratePromiseAll(reliableTasks);
    if (results && results.length === 3) {
      console.log('✅ Test 6 Passed: Promise.all works correctly');
      console.log(`   Processed ${results.length} tasks concurrently`);
    } else {
      console.log('❌ Test 6 Failed: Promise.all did not return expected results');
    }
  } catch (error) {
    console.log('❌ Test 6 Failed:', error.message);
  }

  // Test 7: Promise.race demonstration
  console.log('\nTest 7: Promise.race functionality');
  console.log('----------------------------------');
  
  try {
    const raceTasks = tasksData.filter(task => !task.shouldFail).slice(0, 3);
    const result = await demonstratePromiseRace(raceTasks);
    if (result && result.title) {
      console.log('✅ Test 7 Passed: Promise.race works correctly');
      console.log(`   First completed task: ${result.title}`);
    } else {
      console.log('❌ Test 7 Failed: Promise.race did not return expected result');
    }
  } catch (error) {
    console.log('❌ Test 7 Failed:', error.message);
  }

  console.log('\n🏁 TESTS COMPLETED');
  console.log('==================');
}

// Run tests if this file is executed directly
if (require.main === module) {
  runTests().catch(console.error);
}