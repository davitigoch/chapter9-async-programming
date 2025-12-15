const fs = require('fs');
const path = require('path');

// Load task data
const tasksData = JSON.parse(fs.readFileSync(path.join(__dirname, 'tasks.json'), 'utf8'));

// Utility function to create random delays and simulate failures
function simulateAsyncOperation(task, callback) {
  const delay = task.estimatedTime;
  
  setTimeout(() => {
    if (task.shouldFail) {
      const error = new Error(`Task "${task.title}" failed during processing`);
      error.taskId = task.id;
      error.taskTitle = task.title;
      callback(error, null);
    } else {
      const result = {
        taskId: task.id,
        title: task.title,
        status: 'completed',
        processedAt: new Date().toISOString(),
        processingTime: delay
      };
      callback(null, result);
    }
  }, delay);
}

// =====================================
// 1. CALLBACK-BASED IMPLEMENTATION
// =====================================
console.log('🔄 1. CALLBACK-BASED TASK PROCESSING');
console.log('=====================================');

function processTaskWithCallback(task, callback) {
  console.log(`📋 Starting task: ${task.title} (Priority: ${task.priority})`);
  
  simulateAsyncOperation(task, (error, result) => {
    if (error) {
      console.error(`❌ Task failed: ${error.message}`);
      callback(error, null);
      return;
    }
    
    console.log(`✅ Task completed: ${result.title} (${result.processingTime}ms)`);
    callback(null, result);
  });
}

function processAllTasksWithCallbacks(tasks, callback) {
  const results = [];
  const errors = [];
  let completedCount = 0;
  
  if (tasks.length === 0) {
    callback(null, { results, errors });
    return;
  }
  
  tasks.forEach((task) => {
    processTaskWithCallback(task, (error, result) => {
      if (error) {
        errors.push({ taskId: task.id, error: error.message });
      } else {
        results.push(result);
      }
      
      completedCount++;
      
      if (completedCount === tasks.length) {
        callback(null, { results, errors });
      }
    });
  });
}

// =====================================
// 2. PROMISE-BASED IMPLEMENTATION
// =====================================

function processTaskWithPromise(task) {
  console.log(`📋 Starting task: ${task.title} (Priority: ${task.priority})`);
  
  return new Promise((resolve, reject) => {
    simulateAsyncOperation(task, (error, result) => {
      if (error) {
        console.error(`❌ Task failed: ${error.message}`);
        reject(error);
      } else {
        console.log(`✅ Task completed: ${result.title} (${result.processingTime}ms)`);
        resolve(result);
      }
    });
  });
}

function processAllTasksWithPromises(tasks) {
  const taskPromises = tasks.map(task => 
    processTaskWithPromise(task)
      .catch(error => ({ error: true, taskId: task.id, message: error.message }))
  );
  
  return Promise.all(taskPromises)
    .then(results => {
      const successful = results.filter(result => !result.error);
      const failed = results.filter(result => result.error);
      return { results: successful, errors: failed };
    });
}

// =====================================
// 3. ASYNC/AWAIT IMPLEMENTATION
// =====================================

async function processTaskWithAsyncAwait(task) {
  console.log(`📋 Starting task: ${task.title} (Priority: ${task.priority})`);
  
  try {
    const result = await processTaskWithPromise(task);
    return result;
  } catch (error) {
    throw error;
  }
}

async function processAllTasksWithAsyncAwait(tasks) {
  const results = [];
  const errors = [];
  
  for (const task of tasks) {
    try {
      const result = await processTaskWithAsyncAwait(task);
      results.push(result);
    } catch (error) {
      console.error(`❌ Task failed: ${error.message}`);
      errors.push({ taskId: task.id, message: error.message });
    }
  }
  
  return { results, errors };
}

// =====================================
// 4. PROMISE UTILITY DEMONSTRATIONS
// =====================================

async function demonstratePromiseAll(tasks) {
  console.log('\n🚀 PROMISE.ALL() DEMONSTRATION');
  console.log('===============================');
  
  // Get only tasks that won't fail for Promise.all demonstration
  const reliableTasks = tasks.filter(task => !task.shouldFail).slice(0, 3);
  
  try {
    console.log('Processing tasks concurrently with Promise.all()...');
    const startTime = Date.now();
    
    const results = await Promise.all(
      reliableTasks.map(task => processTaskWithPromise(task))
    );
    
    const endTime = Date.now();
    console.log(`🎉 All tasks completed in ${endTime - startTime}ms`);
    console.log(`📊 Processed ${results.length} tasks successfully`);
    
    return results;
  } catch (error) {
    console.error(`💥 Promise.all() failed: ${error.message}`);
    throw error;
  }
}

async function demonstratePromiseRace(tasks) {
  console.log('\n🏁 PROMISE.RACE() DEMONSTRATION');
  console.log('===============================');
  
  const raceTasks = tasks.slice(0, 4);
  
  try {
    console.log('Racing tasks to see which completes first...');
    const startTime = Date.now();
    
    const result = await Promise.race(
      raceTasks.map(task => processTaskWithPromise(task))
    );
    
    const endTime = Date.now();
    console.log(`🏆 First task completed: ${result.title} in ${endTime - startTime}ms`);
    
    return result;
  } catch (error) {
    console.error(`💥 Promise.race() failed: ${error.message}`);
    throw error;
  }
}

// =====================================
// 5. CUSTOM ERROR HANDLING
// =====================================

class TaskProcessingError extends Error {
  constructor(message, taskId, taskTitle, originalError) {
    super(message);
    this.name = 'TaskProcessingError';
    this.taskId = taskId;
    this.taskTitle = taskTitle;
    this.originalError = originalError;
    this.timestamp = new Date().toISOString();
  }
}

async function processTasksWithCustomErrorHandling(tasks) {
  console.log('\n🛡️  CUSTOM ERROR HANDLING DEMONSTRATION');
  console.log('==========================================');
  
  const results = [];
  const errors = [];
  
  for (const task of tasks) {
    try {
      const result = await processTaskWithPromise(task);
      results.push(result);
    } catch (originalError) {
      const customError = new TaskProcessingError(
        `Failed to process task: ${task.title}`,
        task.id,
        task.title,
        originalError
      );
      
      console.error(`🚨 Custom Error: ${customError.message}`);
      console.error(`   Task ID: ${customError.taskId}`);
      console.error(`   Timestamp: ${customError.timestamp}`);
      
      errors.push(customError);
    }
  }
  
  return { results, errors };
}

// =====================================
// 6. MAIN EXECUTION FUNCTION
// =====================================

async function runTaskRunner() {
  console.log('🎯 ASYNC TASK RUNNER STARTED');
  console.log('============================\n');
  
  try {
    // 1. Callback-based processing
    await new Promise((resolve, reject) => {
      processAllTasksWithCallbacks(tasksData.slice(0, 3), (error, result) => {
        if (error) {
          reject(error);
        } else {
          console.log(`\n📈 Callback Results: ${result.results.length} successful, ${result.errors.length} failed\n`);
          resolve(result);
        }
      });
    });
    
    // 2. Promise-based processing
    console.log('🔄 2. PROMISE-BASED TASK PROCESSING');
    console.log('===================================');
    
    const promiseResults = await processAllTasksWithPromises(tasksData.slice(3, 6));
    console.log(`\n📈 Promise Results: ${promiseResults.results.length} successful, ${promiseResults.errors.length} failed\n`);
    
    // 3. Async/await processing
    console.log('🔄 3. ASYNC/AWAIT TASK PROCESSING');
    console.log('=================================');
    
    const asyncResults = await processAllTasksWithAsyncAwait(tasksData.slice(0, 4));
    console.log(`\n📈 Async/Await Results: ${asyncResults.results.length} successful, ${asyncResults.errors.length} failed`);
    
    // 4. Promise utilities demonstration
    await demonstratePromiseAll(tasksData);
    await demonstratePromiseRace(tasksData);
    
    // 5. Custom error handling
    await processTasksWithCustomErrorHandling(tasksData.slice(0, 5));
    
    console.log('\n🎉 TASK RUNNER COMPLETED SUCCESSFULLY!');
    console.log('=====================================');
    
  } catch (error) {
    console.error('\n💥 TASK RUNNER FAILED:');
    console.error(error.message);
  }
}

// =====================================
// 7. UTILITY FUNCTIONS FOR TESTING
// =====================================

function printTaskSummary() {
  console.log('\n📊 TASK SUMMARY');
  console.log('===============');
  console.log(`Total tasks: ${tasksData.length}`);
  console.log(`High priority: ${tasksData.filter(t => t.priority === 'high').length}`);
  console.log(`Medium priority: ${tasksData.filter(t => t.priority === 'medium').length}`);
  console.log(`Low priority: ${tasksData.filter(t => t.priority === 'low').length}`);
  console.log(`Tasks that will fail: ${tasksData.filter(t => t.shouldFail).length}`);
  console.log(`Average estimated time: ${Math.round(tasksData.reduce((sum, t) => sum + t.estimatedTime, 0) / tasksData.length)}ms\n`);
}

// Run the task runner if this file is executed directly
if (require.main === module) {
  printTaskSummary();
  runTaskRunner().catch(console.error);
}

// Export functions for testing
module.exports = {
  processTaskWithCallback,
  processTaskWithPromise,
  processTaskWithAsyncAwait,
  processAllTasksWithCallbacks,
  processAllTasksWithPromises,
  processAllTasksWithAsyncAwait,
  demonstratePromiseAll,
  demonstratePromiseRace,
  processTasksWithCustomErrorHandling,
  TaskProcessingError,
  tasksData
};