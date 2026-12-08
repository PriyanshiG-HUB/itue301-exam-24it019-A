# SwiftParcel Viva Preparation

## Concepts and questions

**Q: What is a React component? What are props?**  
A: A component is a reusable piece of UI, usually a function that returns JSX. Props are inputs from a parent; `ParcelCard` receives parcel details and a callback through props.

**Q: What does `useState` do?**  
A: It stores a component's changing data and gives a setter that causes React to render again. Form fields, loaded parcels, and loading/error flags use state.

**Q: What does `useEffect` do?**  
A: It runs side effects after rendering, such as fetching hubs or parcels. A dependency array controls when it runs, and its cleanup can stop stale state updates.

**Q: What does `useContext` do?**  
A: It reads shared values from a React context without passing them through every component. SwiftParcel uses `AuthContext` for the customer, token, role, login, and logout.

**Q: What is React Router?**  
A: It maps URL paths to React components and lets navigation happen in the browser without full-page reloads.

**Q: What is a protected route?**  
A: It checks authentication before rendering a route. SwiftParcel redirects unauthenticated visitors to `/` and sends non-agents away from `/agent`.

**Q: How do `React.lazy` and `Suspense` work?**  
A: `lazy` imports a component only when needed, creating a separate Vite chunk. `Suspense` displays fallback content while the browser downloads that chunk.

**Q: What are Express and a REST API?**  
A: Express is a Node.js web framework for defining middleware and HTTP routes. A REST-style API exposes resources through URLs and uses methods such as GET, POST, and PATCH.

**Q: What is middleware?**  
A: Middleware is a function that runs during the request/response path. It can log requests, verify tokens, enforce roles, validate input, or handle errors.

**Q: What are JWT and bcrypt?**  
A: A JWT is a signed token containing claims used to identify a caller; SwiftParcel tokens expire after one hour. bcrypt hashes passwords so the original password is not stored in MongoDB.

**Q: What are MongoDB and Mongoose?**  
A: MongoDB is a document database. Mongoose provides schemas, validation, models, references, and query helpers for Node.js applications.

**Q: What is schema validation?**  
A: It checks document fields against rules such as required values, enums, numeric ranges, and formats before saving. API middleware also checks parcel input before database work.

**Q: What does `populate()` do?**  
A: It replaces a referenced ObjectId with selected fields from the referenced collection. The parcel history populates the origin hub's name and city.

**Q: What is a compound index?**  
A: It indexes more than one field together. `{ customerId: 1, createdAt: -1 }` supports listing one customer's parcels newest first.

**Q: What is node-cache?**  
A: It is a process-local in-memory key/value cache. SwiftParcel caches all hubs at `hubs:all` for 60 seconds and reports `MISS` or `HIT`.

**Q: What is cache invalidation?**  
A: It removes or refreshes cached data when the source changes. Toggling a hub deletes `hubs:all`, forcing the next list request to query MongoDB.

**Q: What is EventEmitter?**  
A: It is Node.js's event-based communication utility. Parcel booking emits `parcel-booked`, which the registered listener uses to simulate a notification.

**Q: Why is notification processing asynchronous?**  
A: The listener waits two seconds without making the parcel API wait for that delay. The HTTP response is sent after the save, while notification work finishes separately.

**Q: What is the Richardson Maturity Model level of this API?**  
A: Level 2: it uses resource URLs, HTTP methods, and status codes. It does not provide Level 3 hypermedia controls.

**Q: What does stateless backend architecture mean?**  
A: Each API request carries the information needed to authenticate it, such as a JWT. The server does not need to keep a per-user login session in process memory.

## Important files

- `frontend/src/context/AuthContext.jsx`: stores and restores the customer, token, and role; provides login/logout.
- `frontend/src/App.jsx`: defines routes and lazy-loads the agent page.
- `frontend/src/components/ProtectedRoute.jsx`: checks token and role before rendering protected pages.
- `frontend/src/components/ParcelCard.jsx`: displays parcel details and conditionally renders the cancel action; it does not call the API.
- `frontend/src/pages/BookParcelPage.jsx`: controlled booking form and render-time estimate, then POSTs parcel details.
- `frontend/src/pages/MyParcelsPage.jsx`: fetches parcel history, filters locally, and patches one parcel on cancellation.
- `frontend/src/pages/AgentPanel.jsx`: lists hubs and toggles their operational state.
- `backend/config/appConfig.js` and `backend/config/db.js`: read environment configuration and connect to MongoDB.
- `backend/controllers/authController.js`: registers customers with hashed passwords and issues one-hour JWTs on login.
- `backend/models/Customer.js`, `Hub.js`, and `Parcel.js`: Mongoose schemas and database rules.
- `backend/middleware/authGuard.js`, `authorize.js`, and `validateParcel.js`: token, role, and parcel input checks.
- `backend/controllers/parcelController.js`: booking charge, tracking ID, ownership checks, and status flow.
- `backend/controllers/hubController.js`: hub cache behavior and invalidation.
- `backend/events/parcelEvents.js` and `backend/listeners/notificationListener.js`: shared event and delayed notification simulation.
- `backend/middleware/requestLogger.js`: logs method, path, status, and response time on response finish.
- `backend/seed/seedData.js`: creates the demo hubs and customer/agent accounts without overwriting existing records.
- `backend/server.js`: middleware order, routes, database connection, seed setup, listener registration, and server startup.
