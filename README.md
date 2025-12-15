# Chapter 9 Assignment - Asynchronous Programming in Node.js

This is my assignment for learning async programming in Node.js using callbacks, Promises, and async/await.

## What I built

I created a task runner that processes a list of tasks using all three async patterns we learned about:
- Callbacks with error-first pattern
- Promises 
- Async/await

## Files

- `tasks.json` - Sample task data
- `taskRunner.js` - Main code with all three async patterns
- `testRunner.js` - Tests to make sure everything works
- `package.json` - Project setup

## How to run

```bash
node taskRunner.js
```

To run tests:
```bash
node testRunner.js
```

## Assignment requirements completed

- ✅ Sample data file (tasks.json)
- ✅ Function using callbacks with error-first pattern
- ✅ Same function rewritten with Promises
- ✅ Async/await version 
- ✅ Promise.all() example
- ✅ Promise.race() example
- ✅ Custom error handling
- ✅ setTimeout for simulated delays