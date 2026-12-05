const auth = [{ bearerAuth: [] }];

export const swaggerDoc = {
  openapi: "3.0.0",
  info: { title: "TaskFlow API", version: "1.0.0", description: "Collaborative task boards" },
  components: {
    securitySchemes: { bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" } },
  },
  paths: {
    "/api/auth/register": { post: { summary: "Register a user", responses: { 201: { description: "Created" } } } },
    "/api/auth/login": { post: { summary: "Log in and get a token", responses: { 200: { description: "OK" } } } },
    "/api/boards": {
      get: { summary: "List my boards", security: auth, responses: { 200: { description: "OK" } } },
      post: { summary: "Create a board", security: auth, responses: { 201: { description: "Created" } } },
    },
    "/api/boards/{boardId}/members": {
      post: { summary: "Add a member (owner only)", security: auth, responses: { 201: { description: "Added" } } },
    },
    "/api/boards/{boardId}/tasks": {
      get: { summary: "List tasks (filter, search, sort, paginate)", security: auth, responses: { 200: { description: "OK" } } },
      post: { summary: "Create a task", security: auth, responses: { 201: { description: "Created" } } },
    },
    "/api/boards/{boardId}/tasks/{taskId}/comments": {
      get: { summary: "List comments", security: auth, responses: { 200: { description: "OK" } } },
      post: { summary: "Add a comment", security: auth, responses: { 201: { description: "Created" } } },
    },
    "/api/boards/{boardId}/stats": {
      get: { summary: "Task counts per status", security: auth, responses: { 200: { description: "OK" } } },
    },
  },
};