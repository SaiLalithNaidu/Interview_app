# Backend Interview Preparation Kit (Node.js, Express.js, MongoDB)

Welcome to the **Backend Interview Preparation Kit**. This guide covers core backend concepts across Node.js, Express.js, and MongoDB, ranging from basic questions to advanced system-design level architectures, supplemented with graphical explanations.

---

## Table of Contents

*   [Node.js Core & Architecture](#nodejs-core-architecture)
    *   [1. Node.js Single-Threaded Architecture](#1-nodejs-single-threaded-architecture)
    *   [2. The Node.js Event Loop Phases](#2-the-nodejs-event-loop-phases)
    *   [3. process.nextTick() vs setImmediate()](#3-processnexttick-vs-setimmediate)
    *   [4. Worker Threads vs Child Processes vs Clustering](#4-worker-threads-vs-child-processes-vs-clustering)
    *   [5. Streams and Backpressure](#5-streams-and-backpressure)
*   [Express.js Framework](#expressjs-framework)
    *   [6. Request-Response Lifecycle](#6-request-response-lifecycle)
    *   [7. Middleware Mechanics & Chaining](#7-middleware-mechanics-chaining)
    *   [8. Centralized Error Handling Pipeline](#8-centralized-error-handling-pipeline)
    *   [9. CORS & Preflight Requests](#9-cors-preflight-requests)
*   [MongoDB Database](#mongodb-database)
    *   [10. Document Model vs Relational Database](#10-document-model-vs-relational-database)
    *   [11. Indexing & Query Execution (B-Trees)](#11-indexing-query-execution-b-trees)
    *   [12. Normalization (References) vs Denormalization (Embedding)](#12-normalization-references-vs-denormalization-embedding)
    *   [13. Aggregation Pipeline Stages](#13-aggregation-pipeline-stages)
    *   [14. Scaling: Replica Sets & Sharding](#14-scaling-replica-sets-sharding)

---

## Node.js Core & Architecture

### 1. Node.js Single-Threaded Architecture

**Question:** How does Node.js handle concurrency if it runs on a single thread?

**Answer:**
Node.js runs on a **single-threaded event loop** (via the V8 engine), but it delegates I/O-heavy operations (file system, network requests, cryptography, database drivers) to **libuv**, a multi-platform C library that manages an internal thread pool (Worker Pool) and leverages OS-native asynchronous interfaces (like epoll on Linux, kqueue on macOS, or IOCP on Windows).

When an asynchronous request is made:
1.  V8 registers the callback and delegates the actual job to libuv.
2.  Libuv passes the task to the operating system's async kernel interface or uses its internal thread pool (default 4 threads).
3.  Once the task completes, the operating system (or libuv thread) triggers an event, placing the associated callback in the event loop's task queue.
4.  When the V8 execution stack becomes empty, the Event Loop takes the callback and executes it on the main thread.

#### Architectural Diagram

```mermaid
graph TD
    Client[Client Requests] --> V8[V8 Main Thread Call Stack]
    V8 -- Synchronous Task --> Done[Execute & Return]
    V8 -- Asynchronous I/O Task --> Libuv[Libuv Event Loop]
    Libuv -- Kernel Async API --> OS[OS Kernel e.g., epoll/IOCP]
    Libuv -- CPU/File Task --> ThreadPool[Libuv Thread Pool default: 4 threads]
    OS -- Task Complete --> EventQueue[Event/Callback Queue]
    ThreadPool -- Task Complete --> EventQueue
    EventQueue -- Loop Polls and Pushes when stack is empty --> V8
```

---

### 2. The Node.js Event Loop Phases

**Question:** What are the different phases of the Node.js Event Loop, and in what order do they execute?

**Answer:**
The event loop executes in a continuous loop composed of several distinct phases, each maintaining a FIFO queue of callbacks.

1.  **Timers**: Executes callbacks scheduled by `setTimeout()` and `setInterval()`.
2.  **Pending Callbacks**: Executes I/O callbacks deferred from the previous loop iteration (e.g., certain TCP errors).
3.  **Idle, Prepare**: Used internally by libuv for housekeeping.
4.  **Poll**: Retrieves new I/O events; executes I/O-related callbacks (except timers, close callbacks, and `setImmediate`). If the queue is empty, the loop may block here to wait for incoming I/O events.
5.  **Check**: Executes callbacks scheduled by `setImmediate()`.
6.  **Close Callbacks**: Executes callbacks for closed connections/sockets (e.g., `socket.on('close', ...)`).

Between each phase, Node.js immediately drains the **Microtask Queues** (which consist of `process.nextTick()` callbacks first, followed by Promise resolutions).

#### Event Loop Flowchart

```mermaid
graph TD
    Start([Start Event Loop Iteration]) --> Timers[1. Timers Phase setTimeout/setInterval]
    Timers --> Micro1[Drain Microtask Queue nextTick -> Promises]
    Micro1 --> Pending[2. Pending Callbacks Phase System I/O]
    Pending --> Micro2[Drain Microtask Queue nextTick -> Promises]
    Micro2 --> Poll[3. Poll Phase Retrieve new I/O Callbacks]
    Poll --> Micro3[Drain Microtask Queue nextTick -> Promises]
    Micro3 --> Check[4. Check Phase setImmediate Callbacks]
    Check --> Micro4[Drain Microtask Queue nextTick -> Promises]
    Micro4 --> Close[5. Close Callbacks Phase socket.on close]
    Close --> Micro5[Drain Microtask Queue nextTick -> Promises]
    Micro5 --> CheckEnd{Any active handles/requests?}
    CheckEnd -- Yes --> Start
    CheckEnd -- No --> Exit([Exit Process])
```

---

### 3. process.nextTick() vs setImmediate()

**Question:** What is the difference between `process.nextTick()` and `setImmediate()` in Node.js?

**Answer:**
*   **`process.nextTick()`**: It is **not** actually part of the event loop. Instead, it places the callback into the **Microtask Queue**, which is processed immediately after the current operation finishes, *before* the event loop moves to the next phase. Overusing `process.nextTick()` can starve the event loop, preventing it from ever reaching the Poll phase.
*   **`setImmediate()`**: Schedules callbacks to be executed in the **Check Phase** of the event loop, which occurs *after* the Poll phase. It yields control back to the event loop's cycle, ensuring that I/O operations are not starved.

#### Queue Priority Model

```mermaid
graph LR
    subgraph Synchronous Call Stack
        Task[Current JS Code]
    end
    subgraph Microtask Queues processed next
        NextTickQueue[process.nextTick Queue] --> PromiseQueue[Promise Queue]
    end
    subgraph Macrotask Event Loop Phases
        TimersPhase[Timer Phase setTimeout] --> PollPhase[Poll Phase I/O Callbacks] --> CheckPhase[Check Phase setImmediate]
    end
    
    Task -- registers --> NextTickQueue
    Task -- registers --> PromiseQueue
    Task -- registers --> CheckPhase
    
    NextTickQueue -.-> PromiseQueue
    PromiseQueue -.-> TimersPhase
```

---

### 4. Worker Threads vs Child Processes vs Clustering

**Question:** How does CPU-bound scaling work in Node.js? Compare Worker Threads, Child Processes, and Clustering.

**Answer:**
Because the main thread is single-threaded, running long-running synchronous CPU-bound operations (like image processing or video encoding) will freeze the application. Node.js provides three main ways to handle this:

1.  **Clustering**: Leverages the `cluster` module to spawn multiple instances of the same Node.js application (one per CPU core). They all share the same server port and requests are load-balanced via round-robin. Each worker runs in its own process with its own V8 instance, memory space, and event loop.
2.  **Child Processes**: Uses the `child_process` module to spawn a completely separate OS process executing any command/script. Communicates via IPC (Inter-Process Communication). Useful for running non-Node.js scripts (like Python or Bash scripts).
3.  **Worker Threads**: Uses the `worker_threads` module to execute CPU-bound Javascript tasks on separate threads *within the same process*. Unlike processes, Worker Threads share the same memory space (via `SharedArrayBuffer`), avoiding expensive IPC serialization overhead.

#### Scaling Comparison Diagram

```mermaid
graph TD
    subgraph Clustering
        MasterProcess[Master Process Port 8080]
        MasterProcess -- Load Balancer --> ChildProcess1[Worker Process 1 Memory: Isolated]
        MasterProcess -- Load Balancer --> ChildProcess2[Worker Process 2 Memory: Isolated]
    end

    subgraph Worker Threads
        SingleProcess[Node Process PID: 1234]
        SingleProcess --> MainThread[Main Thread Event Loop]
        SingleProcess --> SharedMem[(Shared Array Buffer)]
        SingleProcess --> Worker1[Worker Thread 1 V8 Sandbox]
        SingleProcess --> Worker2[Worker Thread 2 V8 Sandbox]
        Worker1 <--> SharedMem
        Worker2 <--> SharedMem
    end
```

---

### 5. Streams and Backpressure

**Question:** What are Streams in Node.js, and how does backpressure happen?

**Answer:**
Streams are collection interfaces for reading or writing data chunk-by-chunk instead of loading the entire dataset into RAM.
*   **Readable**: Data source (e.g., `fs.createReadStream`).
*   **Writable**: Data destination (e.g., `fs.createWriteStream`).
*   **Duplex**: Readable and Writable (e.g., TCP socket).
*   **Transform**: Duplex streams that modify data as it is read/written (e.g., `zlib.createGzip`).

**Backpressure** occurs when a Readable stream pushes data faster than the Writable stream can write it. If unresolved, data accumulates in the memory buffer (RAM), leading to high memory usage and potential crash.
*   When a Writable buffer fills up (reaches its `highWaterMark`), `write(chunk)` returns `false`.
*   The Readable stream must listen to this and execute `.pause()`.
*   Once the Writable stream drains its buffer, it fires a `'drain'` event, telling the Readable stream to call `.resume()`.
*   This is automated under the hood by the `.pipe()` method.

#### Backpressure Pipeline Diagram

```mermaid
graph LR
    Source[Readable Stream Source] -- 1. Pushes data chunks --> Buffer[Writable Buffer highWaterMark reached]
    Buffer -- 2. write returns false --> Pause[Pause Readable Stream]
    Buffer -- 3. Flushes data to disk/socket --> Empty[Buffer Drained]
    Empty -- 4. Fires drain event --> Resume[Resume Readable Stream]
```

---

## Express.js Framework

### 6. Request-Response Lifecycle

**Question:** Explain the lifecycle of an HTTP request in an Express.js application.

**Answer:**
When an HTTP request hits an Express.js server:
1.  **Parsing & TCP Connection**: The underlying Node.js `http.Server` parses TCP packets and wraps the connection into request (`req`) and response (`res`) objects.
2.  **Global Middleware Execution**: The request passes through global middlewares (e.g., logger, body parser, CORS config) in the order they were defined with `app.use()`.
3.  **Routing Matching**: Express attempts to match the request method and path (e.g., `GET /users/:id`) to a defined route.
4.  **Route-Level Middlewares**: If matching is successful, any route-specific middlewares are executed sequentially.
5.  **Route Handler**: The route controller handler computes business logic, communicates with database, and builds a response.
6.  **Response Out**: `res.send()`, `res.json()`, or `res.end()` is invoked, formatting the response and closing the TCP connection.

#### Request Lifecycle Flow

```mermaid
graph LR
    Request[HTTP Request] --> GlobalMW[Global Middlewares e.g., Helmet, CORS, BodyParser]
    GlobalMW --> Router[Express Router Match path & method]
    Router -- Match found --> RouteMW[Route-specific Middlewares auth checks]
    RouteMW --> Handler[Route Controller Handler]
    Handler -- res.json / res.send --> Response[HTTP Response sent to Client]
    Router -- No Match --> Error404[404 Route handler]
    Error404 --> ErrorMW[Error Handling Middleware]
```

---

### 7. Middleware Mechanics & Chaining

**Question:** How does middleware execution work, and what is the "onion model"?

**Answer:**
Express middlewares are functions that have access to the Request object (`req`), the Response object (`res`), and the `next` function in the application’s request-response cycle. Middlewares must call `next()` to pass control to the subsequent middleware function; otherwise, the request will hang indefinitely.

The execution model behaves like an **Onion (Stack-like execution)**:
1.  Request enters middleware 1, runs code *before* `next()`.
2.  Calls `next()`, jumps to middleware 2, runs code *before* `next()`.
3.  Jumps to controller handler.
4.  Once controller is done and returns, the thread execution returns backwards through the middleware stack (executing statements *after* `next()` was called in reverse order, if any).

#### The onion middleware model

```mermaid
graph TD
    subgraph Request Journey
        Req[Request Received] --> MW1_Start[1. MW 1 Code before next]
        MW1_Start --> MW2_Start[2. MW 2 Code before next]
        MW2_Start --> Controller[3. Route Controller Logic]
    end
    subgraph Response Journey
        Controller --> MW2_End[4. MW 2 Code after next]
        MW2_End --> MW1_End[5. MW 1 Code after next]
        MW1_End --> Res[Response Transmitted]
    end
```

---

### 8. Centralized Error Handling Pipeline

**Question:** How do you structure global, centralized error handling in Express?

**Answer:**
Express uses a special middleware signature to handle errors. By defining a middleware with **exactly four arguments** `(err, req, res, next)`, Express recognizes it as an error-handling middleware.

*   When an error occurs anywhere in sync code (or is caught in async blocks and passed down via `next(error)`), Express skips all remaining standard middlewares in the routing chain and jumps directly to the nearest error-handling middleware.
*   This centralizes error logging, alerts, and keeps response shapes consistent.

#### Error Pipeline Diagram

```mermaid
graph TD
    Router[Controller Handler] -- 1. Async Catch Block next err --> ErrorRouter[Passes to next err]
    Router -- 2. Sync Error thrown --> CatchAll[Express Engine Catches]
    ErrorRouter --> ErrorMW[Centralized Error Middleware err, req, res, next]
    CatchAll --> ErrorMW
    ErrorMW -- 3. Format Error Stack/Message --> Client[Send styled 500 JSON Response]
```

---

### 9. CORS & Preflight Requests

**Question:** What is CORS, and how does Express handle preflight options requests?

**Answer:**
**CORS (Cross-Origin Resource Sharing)** is a browser security mechanism that restricts web pages from making requests to a different domain than the one that served the web page.

For "non-simple" requests (e.g., requests using methods like `PUT`/`DELETE`, or headers like `Content-Type: application/json`):
1.  The browser automatically sends an HTTP request using the `OPTIONS` method (called a **Preflight request**) to the server.
2.  The preflight request asks the server if it permits the actual cross-origin request.
3.  The server must respond with the correct CORS headers (`Access-Control-Allow-Origin`, `Access-Control-Allow-Methods`, `Access-Control-Allow-Headers`).
4.  If approved, the browser sends the actual request.
5.  In Express, using the `cors()` middleware automatically handles both options preflight interception and injecting the appropriate response headers.

#### CORS Flowchart

```mermaid
sequenceDiagram
    participant Browser as Browser (Origin A)
    participant Server as Express Server (Origin B)

    Note over Browser, Server: Triggering a PUT request (Preflight Required)
    Browser->>Server: 1. OPTIONS /api/data (Preflight)
    Note over Server: CORS middleware intercepts OPTIONS,<br/>validates Origin A is allowed
    Server-->>Browser: 2. 204 No Content (Access-Control-Allow-Origin: Origin A)
    
    Browser->>Server: 3. PUT /api/data (Actual Request)
    Note over Server: Executes Controller logic
    Server-->>Browser: 4. 200 OK (Response Data)
```

---

## MongoDB Database

### 10. Document Model vs Relational Database

**Question:** Contrast MongoDB's document model with relational SQL databases.

**Answer:**
*   **Relational Database (SQL)**: Stores data in strict tables with structured columns (schemas). Joins are used to pull related records together from multiple tables. Requires costly foreign key constraints and migrations.
*   **MongoDB (NoSQL)**: Stores data as **BSON documents** (Binary JSON) in collections. Documents can have nested subdocuments and arrays, meaning related data is often stored together in a single document (co-locating data), eliminating the need for expensive multi-table joins. Schemas are dynamic and flexible.

#### Table vs Document Visual Comparison

```mermaid
graph TD
    subgraph Relational SQL joins
        UserTable[Users Table: id, name, email]
        OrdersTable[Orders Table: id, user_id, total]
        UserTable -- Primary to Foreign Key --> OrdersTable
        Query[SQL: SELECT * FROM Users JOIN Orders]
    end
    subgraph MongoDB Document Co-location
        MongoColl[Users Collection]
        Doc["Document: {<br>&nbsp;&nbsp;_id: 1,<br>&nbsp;&nbsp;name: 'Alice',<br>&nbsp;&nbsp;orders: [<br>&nbsp;&nbsp;&nbsp;&nbsp;{ id: 101, total: 50 },<br>&nbsp;&nbsp;&nbsp;&nbsp;{ id: 102, total: 100 }<br>&nbsp;&nbsp;]<br>}"]
        MongoColl --> Doc
    end
```

---

### 11. Indexing & Query Execution (B-Trees)

**Question:** How does MongoDB indexing work, and what is the difference between a COLLSCAN and an IXSCAN?

**Answer:**
Without indexes, MongoDB must perform a **COLLSCAN (Collection Scan)**, which reads every single document in a collection to find matches. This is highly inefficient ($O(N)$ complexity).

By creating an index on a field (e.g., `db.users.createIndex({ email: 1 })`), MongoDB builds a **B-Tree** index structure.
*   Queries can now perform an **IXSCAN (Index Scan)**, searching the B-Tree in logarithmic time ($O(\log N)$) to find the matching node, which points directly to the document's location on disk.
*   **Compound Indexes**: Indexes built on multiple fields (e.g. `{ lastName: 1, age: -1 }`). The order of the fields matters. A compound index supports queries matching prefixes of the index path.

#### Index Search Flow

```mermaid
graph TD
    Query[Query: Find User where email = alice@abc.com] --> SearchType{Is Email Indexed?}
    SearchType -- No Index --> COLLSCAN[COLLSCAN: Linear scan of all documents on disk]
    SearchType -- Has Index --> IXSCAN[IXSCAN: Traverse B-Tree index]
    IXSCAN --> FindNode[Find leaf node containing email]
    FindNode --> Pointer[Retrieve Record ID / Disk pointer]
    Pointer --> FetchDoc[Fetch document from disk storage]
```

---

### 12. Normalization (References) vs Denormalization (Embedding)

**Question:** When should you Normalize (Reference) vs Denormalize (Embed) documents in MongoDB?

**Answer:**
*   **Denormalization (Embedding)**: Subdocuments are nested directly inside parent documents.
    *   *Best for*: One-to-Few relationships, data that is read together, or data that rarely changes (e.g., address list for a user).
    *   *Pros*: Fast read performance in a single query; atomic updates.
    *   *Cons*: Max document size limit is 16MB; potential data duplication and stale data if embedded fields change frequently.
*   **Normalization (Referencing)**: Documents store the `_id` of other documents (like foreign keys).
    *   *Best for*: One-to-Many or Many-to-Many relationships, data that changes frequently, or when the referenced documents grow boundlessly (e.g., a post with millions of comments).
    *   *Pros*: Avoids data duplication; keeps document sizes small.
    *   *Cons*: Requires multiple queries or `$lookup` aggregation stages, which are resource-heavy.

#### Normalization vs Denormalization Structure

```mermaid
graph TD
    subgraph Embedding Denormalized
        Parent[User Document]
        Parent --> Addr1[Embedded Address 1]
        Parent --> Addr2[Embedded Address 2]
    end
    subgraph Referencing Normalized
        UserDoc[User Document]
        OrderDoc1[Order Document 1]
        OrderDoc2[Order Document 2]
        OrderDoc1 -- holds ref user_id --> UserDoc
        OrderDoc2 -- holds ref user_id --> UserDoc
    end
```

---

### 13. Aggregation Pipeline Stages

**Question:** What is the MongoDB Aggregation Pipeline, and how do stages work?

**Answer:**
The aggregation pipeline is a framework for data processing and analysis. Documents enter the pipeline and pass through a sequence of stages that transform the documents into aggregated results (analogous to assembly lines).

Common stages:
1.  **`$match`**: Filters documents to pass only matching documents to the next stage (equivalent to SQL `WHERE`).
2.  **`$group`**: Groups documents by a specified key and performs accumulators like `$sum` or `$avg` (equivalent to SQL `GROUP BY`).
3.  **`$project`**: Reshapes documents by adding, renaming, or removing fields (equivalent to SQL `SELECT`).
4.  **`$sort`**: Orders documents.
5.  **`$lookup`**: Performs a left outer join to another collection (equivalent to SQL `LEFT JOIN`).

#### Pipeline Pipeline Flow

```mermaid
graph LR
    Input[Raw User Collection] --> Match["Stage 1: $match (status: 'active')"]
    Match --> Group["Stage 2: $group (by: 'country', sum: '$spend')"]
    Group --> Project["Stage 3: $project (hide '_id', show 'totalSpend')"]
    Project --> Sort["Stage 4: $sort (totalSpend: -1)"]
    Sort --> Output[Final Aggregated Report]
```

---

### 14. Scaling: Replica Sets & Sharding

**Question:** How does MongoDB achieve high availability and horizontal scalability?

**Answer:**
MongoDB scales and stays resilient through two mechanisms:

1.  **Replica Sets (High Availability & Redundancy)**:
    A replica set is a group of `mongod` instances that maintain the same data set.
    *   **Primary Node**: Receives all write operations.
    *   **Secondary Nodes**: Replicate the Primary's oplog (operations log) and apply it to their data. Clients can read from secondaries if configured.
    *   **Automatic Failover**: If the Primary goes offline, secondaries hold an election to automatically choose a new Primary.
2.  **Sharding (Horizontal Partitioning & Scalability)**:
    Distributes data across multiple physical servers (shards) based on a **shard key**.
    *   **Mongos Router**: Serves as the entry point, routing client queries to the correct shard.
    *   **Config Servers**: Store the metadata and routing information regarding which shard holds which range of data.
    *   **Shards**: Each shard holds a subset of partitioned database collections.

#### Replica Set & Sharding Topologies

```mermaid
graph TD
    subgraph Replica Set Setup
        Primary[Primary Node Write/Read] -- Replicates oplog --> Secondary1[Secondary Node Read-only]
        Primary -- Replicates oplog --> Secondary2[Secondary Node Read-only]
        Secondary1 -. Election heartbeat .-> Primary
        Secondary2 -. Election heartbeat .-> Primary
    end

    subgraph Sharded Cluster Setup
        Client[Client Application] --> Mongos[Mongos Query Router]
        ConfigDb[(Config Servers metadata)] <--> Mongos
        Mongos --> ShardA[Shard A: range A-M]
        Mongos --> ShardB[Shard B: range N-Z]
    end
```
