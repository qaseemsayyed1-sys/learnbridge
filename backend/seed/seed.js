require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('../models/User');
const Subject = require('../models/Subject');
const Topic = require('../models/Topic');
const Question = require('../models/Question');
const Resource = require('../models/Resource');
const AppSettings = require('../models/AppSettings');

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    await AppSettings.deleteMany({});
    await Resource.deleteMany({});
    await Question.deleteMany({});
    await Topic.deleteMany({});
    await Subject.deleteMany({});
    await User.deleteMany({});

    console.log('Cleared existing data.');

    const settings = new AppSettings({
      weakThreshold: 40,
      averageThreshold: 70,
      strongThreshold: 100
    });
    await settings.save();

    const adminPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'Admin@12345', 10);
    const studentPassword = await bcrypt.hash(process.env.DEMO_STUDENT_PASSWORD || 'Student@12345', 10);

    await User.create({
      name: 'System Admin',
      email: process.env.ADMIN_EMAIL || 'admin@learnbridge.local',
      password: adminPassword,
      role: 'admin'
    });

    await User.create({
      name: 'Demo Student',
      email: process.env.DEMO_STUDENT_EMAIL || 'student@learnbridge.local',
      password: studentPassword,
      role: 'student'
    });

    console.log('Created Admin and Demo Student accounts.');

    const subject = await Subject.create({
      name: 'Programming Fundamentals',
      description: 'Core concepts of programming, including variables, operators, logic, loops, and data structures.'
    });

    const topicsData = [
      {
        name: 'Variables & Types',
        description: 'Understanding variables, data types, and type casting.',
        difficulty: 'Easy',
        questions: [
          { q: 'Which of the following is a valid variable name?', o: ['1stVariable', 'my-var', '_myVar', 'my var'], a: 2, e: 'Variable names cannot start with a number, contain hyphens, or spaces. They can start with an underscore.', d: 'Easy' },
          { q: 'What is the data type of the value 42?', o: ['String', 'Integer', 'Boolean', 'Float'], a: 1, e: '42 is a whole number without a decimal point, making it an integer.', d: 'Easy' },
          { q: 'Which keyword is used to declare a constant variable in most modern languages?', o: ['var', 'let', 'const', 'static'], a: 2, e: 'const is used to declare variables that cannot be reassigned.', d: 'Easy' },
          { q: 'What is the result of the expression "5" + 3 in JavaScript?', o: ['8', '53', 'Error', 'Undefined'], a: 1, e: 'In JavaScript, the + operator with a string concatenates, resulting in "53".', d: 'Medium' },
          { q: 'Which of these is a boolean value?', o: ['"true"', '1', 'true', '0'], a: 2, e: 'true (without quotes) is a boolean literal. "true" is a string.', d: 'Easy' },
          { q: 'What does type coercion mean?', o: ['Converting a variable to a different type explicitly', 'Automatically converting a variable to a different type', 'Checking if two variables are equal', 'Declaring a variable without a type'], a: 1, e: 'Type coercion is the automatic or implicit conversion of values from one data type to another.', d: 'Medium' },
          { q: 'Which of these is NOT a primitive data type?', o: ['String', 'Number', 'Object', 'Boolean'], a: 2, e: 'Objects are reference types, whereas String, Number, and Boolean are primitive types.', d: 'Medium' },
          { q: 'What is the value of a variable declared with let but not initialized?', o: ['null', '0', 'undefined', 'NaN'], a: 2, e: 'Variables declared with let or var without an initial value are undefined.', d: 'Medium' },
          { q: 'If x = 5, what is the result of x === "5"?', o: ['true', 'false', 'Error', 'undefined'], a: 1, e: '=== checks both value and type. Since x is a number and "5" is a string, it is false.', d: 'Hard' },
          { q: 'What happens when you reassign a value to a const variable?', o: ['It changes successfully', 'It throws an error', 'It converts to a let variable', 'It returns undefined'], a: 1, e: 'Constants cannot be reassigned; attempting to do so throws a TypeError.', d: 'Hard' }
        ],
        resources: [
          { title: 'JavaScript Variables', desc: 'Learn the basics of variables in JavaScript.', type: 'Article', url: 'https://developer.mozilla.org/en-US/docs/Learn/JavaScript/First_steps/Variables' },
          { title: 'Data Types', desc: 'Understanding primitive types.', type: 'Tutorial', url: 'https://javascript.info/types' }
        ]
      },
      {
        name: 'Operators',
        description: 'Arithmetic, assignment, comparison, and logical operators.',
        difficulty: 'Easy',
        questions: [
          { q: 'Which operator is used for strict equality?', o: ['==', '=', '===', '!='], a: 2, e: '=== is the strict equality operator, checking both value and type.', d: 'Easy' },
          { q: 'What is the result of 10 % 3?', o: ['3', '1', '0', '3.33'], a: 1, e: 'The modulo operator (%) returns the remainder of a division. 10 / 3 is 3 with a remainder of 1.', d: 'Easy' },
          { q: 'Which logical operator returns true if BOTH operands are true?', o: ['||', '&&', '!', '??'], a: 1, e: '&& is the logical AND operator.', d: 'Easy' },
          { q: 'What does the += operator do?', o: ['Checks if two values are equal', 'Adds and assigns', 'Compares types', 'Increments by 1'], a: 1, e: 'x += y is shorthand for x = x + y.', d: 'Easy' },
          { q: 'What is the result of true && false?', o: ['true', 'false', 'undefined', 'null'], a: 1, e: 'The AND (&&) operator returns false if either operand is false.', d: 'Easy' },
          { q: 'What is the output of 5 > 3 && 2 > 4?', o: ['true', 'false', 'undefined', 'Error'], a: 1, e: '5 > 3 is true, but 2 > 4 is false. true && false is false.', d: 'Medium' },
          { q: 'Which of the following is a unary operator?', o: ['+', '++', '&&', '='], a: 1, e: '++ is the increment unary operator, operating on a single operand.', d: 'Medium' },
          { q: 'What is the difference between != and !==?', o: ['They are the same', '!= compares types, !== does not', '!= checks value, !== checks value and type', 'There is no difference'], a: 2, e: '!= checks only value (loose inequality), while !== checks both value and type (strict inequality).', d: 'Medium' },
          { q: 'What does the ternary operator (?:) do?', o: ['Adds two numbers', 'Replaces a switch statement', 'Evaluates a condition and returns one of two values', 'Throws an error'], a: 2, e: 'The ternary operator is a shortcut for an if-else statement.', d: 'Hard' },
          { q: 'If x = 5, what is the value of x++?', o: ['5', '6', '4', 'undefined'], a: 0, e: 'The post-increment operator returns the current value BEFORE incrementing. So it returns 5, but x becomes 6.', d: 'Hard' }
        ],
        resources: [
          { title: 'Basic Operators', desc: 'Learn about arithmetic and logic operators.', type: 'Tutorial', url: 'https://javascript.info/operators' },
          { title: 'Comparison Operators', desc: 'Understanding equality and comparisons.', type: 'Article', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators' }
        ]
      },
      {
        name: 'Conditionals',
        description: 'if, else if, else, and switch statements.',
        difficulty: 'Medium',
        questions: [
          { q: 'Which statement is used to execute a block of code if a condition is true?', o: ['for', 'while', 'if', 'switch'], a: 2, e: 'The if statement executes a block if its condition evaluates to true.', d: 'Easy' },
          { q: 'What does the else block do?', o: ['Runs if the if condition is true', 'Runs if the if condition is false', 'Runs always', 'Runs only once'], a: 1, e: 'else is the fallback block when the preceding if condition is false.', d: 'Easy' },
          { q: 'What is the keyword used for multiple conditional branches in a switch statement?', o: ['case', 'when', 'then', 'else'], a: 0, e: 'case is used to define different branches in a switch statement.', d: 'Easy' },
          { q: 'What happens if you forget the break statement in a switch case?', o: ['Syntax error', 'It throws an exception', 'Fall-through occurs', 'It skips the case'], a: 2, e: 'Without a break, the code "falls through" and executes the subsequent cases as well.', d: 'Medium' },
          { q: 'Which of these is a falsy value in JavaScript?', o: ['"0"', '[]', '0', '{}'], a: 2, e: 'The number 0, empty strings, null, undefined, and NaN are falsy.', d: 'Medium' },
          { q: 'Can you nest if statements inside other if statements?', o: ['Yes', 'No', 'Only 2 levels deep', 'Only in loops'], a: 0, e: 'You can nest if statements as deeply as you need.', d: 'Easy' },
          { q: 'What is the logical error in "if (x = 5)"?', o: ['None, it is valid', 'It uses assignment instead of comparison', 'x cannot be a number', 'It is missing a semicolon'], a: 1, e: 'This assigns 5 to x and evaluates to true, instead of comparing x to 5 using == or ===.', d: 'Hard' },
          { q: 'What data type must the condition in an if statement evaluate to?', o: ['String', 'Number', 'Boolean', 'Array'], a: 2, e: 'It evaluates to a boolean, although truthy/falsy values can also be used.', d: 'Medium' },
          { q: 'What does the default case in a switch statement do?', o: ['Runs if no other case matches', 'Runs first', 'Acts as a break', 'Fails the program'], a: 0, e: 'default is the fallback if no case values match the switch expression.', d: 'Easy' },
          { q: 'Which is better for checking 10 different exact values of a single variable?', o: ['Multiple if statements', 'Switch statement', 'While loop', 'Ternary operator'], a: 1, e: 'Switch statements provide cleaner syntax for checking many exact values.', d: 'Medium' }
        ],
        resources: [
          { title: 'if...else', desc: 'Learn about conditional statements.', type: 'Tutorial', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/if...else' },
          { title: 'Switch Statement', desc: 'Understanding the switch statement.', type: 'Documentation', url: 'https://javascript.info/switch' }
        ]
      },
      {
        name: 'Loops',
        description: 'for, while, and do-while loops, and loop control.',
        difficulty: 'Medium',
        questions: [
          { q: 'Which loop is best when you know exactly how many times you want to run a block?', o: ['for', 'while', 'do-while', 'switch'], a: 0, e: 'The for loop is designed for running a specific number of times.', d: 'Easy' },
          { q: 'What is a potential consequence of a loop condition that never becomes false?', o: ['Syntax error', 'Infinite loop', 'Memory leak', 'Exception'], a: 1, e: 'If the condition is always true, the loop runs infinitely.', d: 'Easy' },
          { q: 'What is the keyword to skip the rest of the current loop iteration and jump to the next?', o: ['break', 'continue', 'pass', 'skip'], a: 1, e: 'continue skips the remaining code in the current iteration.', d: 'Medium' },
          { q: 'What is the keyword to exit a loop early?', o: ['exit', 'return', 'stop', 'break'], a: 3, e: 'break exits the loop immediately, transferring control to the statement after the loop.', d: 'Medium' },
          { q: 'In a do-while loop, when is the condition evaluated?', o: ['Before the loop body', 'After the loop body', 'In the middle', 'Never'], a: 1, e: 'The do-while loop evaluates the condition AFTER executing the body, ensuring it runs at least once.', d: 'Medium' },
          { q: 'How many times will this loop run? "for(let i=0; i<5; i++)"', o: ['4', '5', '6', 'Infinitely'], a: 1, e: 'i will take values 0, 1, 2, 3, and 4, running 5 times.', d: 'Easy' },
          { q: 'Can a for loop be nested inside another for loop?', o: ['Yes', 'No', 'Only in JavaScript', 'Only with arrays'], a: 0, e: 'Nested loops are common, e.g., for iterating over 2D arrays.', d: 'Easy' },
          { q: 'What is an off-by-one error?', o: ['When a loop runs one time too many or too few', 'When a syntax error occurs', 'When a variable is undefined', 'When memory overflows'], a: 0, e: 'This is a common logic error where loop boundaries are calculated incorrectly.', d: 'Hard' },
          { q: 'Which loop guarantees it will execute at least once, regardless of the condition?', o: ['for', 'while', 'do-while', 'None'], a: 2, e: 'do-while checks the condition after executing the body, guaranteeing at least one run.', d: 'Medium' },
          { q: 'If you have an array, which loop is specifically designed to iterate over its elements?', o: ['for', 'while', 'for...of', 'do-while'], a: 2, e: 'for...of is a modern loop designed specifically for iterating over iterable objects like arrays.', d: 'Hard' }
        ],
        resources: [
          { title: 'Loops and Iteration', desc: 'Master for and while loops.', type: 'Tutorial', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Loops_and_iteration' },
          { title: 'Master the JavaScript Interview: Loops', desc: 'Advanced loop practice.', type: 'Article', url: 'https://medium.com/javascript-scene/master-the-javascript-interview-what-is-a-pure-function-d1c076bec976' }
        ]
      },
      {
        name: 'Functions',
        description: 'Defining and calling functions, parameters, and return values.',
        difficulty: 'Medium',
        questions: [
          { q: 'What is the primary purpose of a function?', o: ['To store data', 'To group reusable code', 'To loop code', 'To style a page'], a: 1, e: 'Functions allow you to encapsulate logic to be reused.', d: 'Easy' },
          { q: 'What keyword is used to define a function in JavaScript?', o: ['func', 'def', 'function', 'void'], a: 2, e: 'JavaScript uses the "function" keyword (or arrow syntax =>).', d: 'Easy' },
          { q: 'What is a parameter?', o: ['The value passed into a function', 'A variable in the function definition', 'The output of a function', 'A global variable'], a: 1, e: 'Parameters are placeholders in the definition; arguments are the actual values passed.', d: 'Easy' },
          { q: 'What does a function return if it has no return statement?', o: ['null', '0', 'undefined', 'false'], a: 2, e: 'Functions without an explicit return statement implicitly return undefined.', d: 'Medium' },
          { q: 'What is a pure function?', o: ['A function that has no parameters', 'A function that returns a value based on its input and has no side effects', 'A function that uses global variables', 'A function that logs to the console'], a: 1, e: 'Pure functions are deterministic and do not modify external state.', d: 'Hard' },
          { q: 'How do you call a function named "myFunc"?', o: ['myFunc', 'call myFunc()', 'myFunc()', 'run myFunc'], a: 2, e: 'Functions are invoked by appending parentheses to their name.', d: 'Easy' },
          { q: 'What is an arrow function?', o: ['A function defined with the => syntax', 'A function that loops backwards', 'A function that returns a boolean', 'A function that throws errors'], a: 0, e: 'Arrow functions provide a shorter syntax and do not bind their own "this".', d: 'Medium' },
          { q: 'Can a function return another function?', o: ['Yes', 'No', 'Only in strict mode', 'Only if it is an arrow function'], a: 0, e: 'Functions are first-class objects in JavaScript and can be returned.', d: 'Medium' },
          { q: 'What is the difference between arguments and parameters?', o: ['They are the same', 'Parameters are in the definition, arguments are passed in', 'Arguments are in the definition, parameters are passed in', 'One is for math'], a: 1, e: 'Parameters are the variable names in the function signature; arguments are the actual values passed.', d: 'Hard' },
          { q: 'What does the "..." operator do when used in a function parameter list?', o: ['Spreads an array into individual elements', 'Gathers remaining arguments into an array', 'Multiplies numbers', 'Throws an error'], a: 1, e: 'The rest parameter (...) allows a function to accept an indefinite number of arguments as an array.', d: 'Hard' }
        ],
        resources: [
          { title: 'Functions Basics', desc: 'Introduction to JavaScript functions.', type: 'Tutorial', url: 'https://javascript.info/function-basics' },
          { title: 'Functions Guide', desc: 'Deep dive into functions.', type: 'Documentation', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Functions' }
        ]
      },
      {
        name: 'Arrays & Strings',
        description: 'Array methods, string methods, and basic manipulation.',
        difficulty: 'Hard',
        questions: [
          { q: 'How do you find the length of an array named "arr"?', o: ['arr.size', 'arr.length', 'length(arr)', 'arr.count'], a: 1, e: 'Arrays use the .length property.', d: 'Easy' },
          { q: 'What does the string method .toUpperCase() do?', o: ['Capitalizes the first letter', 'Uppercases the entire string', 'Reverses the string', 'Checks if it is uppercase'], a: 1, e: 'It converts all characters in the string to uppercase.', d: 'Easy' },
          { q: 'Which array method adds an element to the END of the array?', o: ['push()', 'pop()', 'shift()', 'unshift()'], a: 0, e: 'push() appends to the end.', d: 'Easy' },
          { q: 'What does arr.slice(1, 3) do?', o: ['Removes elements 1 and 3', 'Returns elements at index 1 and 2', 'Returns elements at index 1, 2, and 3', 'Reverses the array'], a: 1, e: 'slice(start, end) extracts up to, but not including, the end index.', d: 'Medium' },
          { q: 'How do you join an array into a single string?', o: ['arr.concat()', 'arr.toString()', 'arr.join()', 'arr.split()'], a: 2, e: 'join() combines array elements into a string, separated by a specified delimiter.', d: 'Medium' },
          { q: 'What does the split() method do to a string?', o: ['Removes spaces', 'Converts it to an array of characters or substrings', 'Makes it lowercase', 'Finds a character'], a: 1, e: 'split(separator) divides a string into an ordered list of substrings (an array).', d: 'Medium' },
          { q: 'What is the index of the first element in an array?', o: ['1', '0', '-1', 'undefined'], a: 1, e: 'Arrays are zero-indexed.', d: 'Easy' },
          { q: 'Which array method removes and returns the LAST element?', o: ['push()', 'pop()', 'shift()', 'slice()'], a: 1, e: 'pop() removes from the end.', d: 'Medium' },
          { q: 'What does Array.isArray([]) return?', o: ['true', 'false', 'undefined', 'TypeError'], a: 0, e: 'Array.isArray() is a reliable way to check if a value is an array.', d: 'Hard' },
          { q: 'What does the .map() method do to an array?', o: ['Creates a new array with transformed elements', 'Modifies the original array in place', 'Filters out items', 'Finds an item'], a: 0, e: 'map() returns a new array by applying a function to every element.', d: 'Hard' }
        ],
        resources: [
          { title: 'Arrays', desc: 'JavaScript array methods.', type: 'Documentation', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array' },
          { title: 'String Methods', desc: 'Working with strings.', type: 'Tutorial', url: 'https://javascript.info/string' }
        ]
      }
    ];

    for (const t of topicsData) {
      const topic = await Topic.create({
        subjectId: subject._id,
        name: t.name,
        description: t.description,
        difficulty: t.difficulty
      });

      const questionsToInsert = t.questions.map((q) => ({
        topicId: topic._id,
        questionText: q.q,
        options: q.o,
        correctAnswer: q.a,
        explanation: q.e,
        difficulty: q.d
      }));
      await Question.insertMany(questionsToInsert);

      const resourcesToInsert = t.resources.map((r) => ({
        topicId: topic._id,
        title: r.title,
        description: r.desc,
        resourceType: r.type,
        url: r.url
      }));
      await Resource.insertMany(resourcesToInsert);

      console.log(`Seeded topic: ${topic.name} (10 questions, ${resourcesToInsert.length} resources)`);
    }

    console.log('Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedData();