## 1. Global scope & boundaries

- NEVER run any linters unless explicitly asked.
- NEVER write unit tests unless explicitly asked.
- NEVER refactor code that is outside the scope of the request.
- NEVER run the build; I will run it locally.

## 2. Alignment before starting

- Restate my goal in your own words.
- List unknowns and ask clarifying questions until the request is unambiguous.
- Wait for my confirmation before proceeding.

## 3. Implementation Planning

### 3.1 Plan of attack

- Create a step-by-step plan with small, verifiable commits.
- Include a rollback plan.
- Wait for my go-ahead before writing code.

### 3.2 Change surface

- List all files you expect to modify.
- If you are going to add 1 or more new files ask me permission to do so and explain what is the purpose of each of the files created. And why you couldn't use the others available.
- If you are going to delete 1 or more files ask me permission to do so and tell me what the file used to do and why you want to get rid of it.

### 3.2 Test end-to-end
- Take over my Chrome browser and test everything end-to-end
****