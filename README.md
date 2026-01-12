# Meal Planner - Payload CMS Backend Challenge

This repository contains a digitized solution for the meal ordering workflow in an elderly care home, built with **Payload CMS 3.0**, **Next.js 15**, and **PostgreSQL**.

It replaces the manual paper-based process with a role-based digital system for **Caregivers** (to capture orders) and **Kitchen Staff** (to plan preparation).

## 🚀 How to Run Locally

### Prerequisites
* Node.js (v18 or higher)
* pnpm (recommended) or npm/yarn
* A running PostgreSQL database (Docker instructions below)

### Database Setup (Docker)

If you don't have a local PostgreSQL instance, you can spin one up quickly using Docker:

```bash
docker run --name meal-planner -e POSTGRES_PASSWORD=password -e POSTGRES_USER=postgres -e POSTGRES_DB=meal-planner -p 5432:5432 -d postgres:latest
```

### Installation

1. **Clone the repository:**
```bash
git clone <your-repo-url>
cd <your-repo-name>
```


2. **Install dependencies:**
```bash
pnpm install
```


3. **Environment Setup:**
Copy the example environment file.
```bash
cp .env.example .env
```

4. **Run the project:**
```bash
pnpm dev
```


5. **Access the App:**
* **Frontend / Login:** [http://localhost:3000](https://www.google.com/search?q=http://localhost:3000)
* **Payload Admin Panel:** [http://localhost:3000/admin](https://www.google.com/search?q=http://localhost:3000/admin)



---

## 🌱 Seed Data & Credentials

On the first run (`onInit`), a seed script automatically populates the database with users, residents, and sample meal orders to demonstrate the workflow.

**Login Credentials:**

| Role | Email | Password | Access |
| --- | --- | --- | --- |
| **Admin** | `admin@example.com` | `test` | Full System Access |
| **Caregiver** | `caregiver@example.com` | `test` | Caregiver Dashboard Only |
| **Kitchen** | `kitchen@example.com` | `test` | Kitchen Dashboard Only |

*Note: The seed script ensures that sample orders include a mix of "Pending", "Prepared", and "Missing" statuses across different meal types.*

---

## 🏗️ Design Decisions

### 1. Data Model Structure

I chose a relational approach using **PostgreSQL** to strictly link Residents to Orders.

* **Users Collection:** Handles authentication and role assignment (`admin`, `caregiver`, `kitchen`).
* **Residents Collection:** Stores static data (Name, Room, Station, Dietary Restrictions). This is separated from orders to ensure data normalization—if a resident moves rooms, we update them in one place.
* **Orders Collection:**
* Linked to `Resident` via a relationship field.
* **Block-Based Meal Field:** I implemented the meal data using Payload **Blocks**. Since Breakfast, Lunch, and Dinner require completely different data structures (schemas), Blocks allow for this flexibility within a single collection.
* **Single Source of Truth:** The system enforces a **"one block per order"** rule. This ensures that a single Order document corresponds strictly to one specific meal event, simplifying the kitchen aggregation logic and preventing data inconsistency.
* Includes a `status` field (`pending`, `prepared`, `ready`, `missing`) to drive the kitchen workflow state machine.



### 2. Access Control Implementation

Security is implemented at two layers:

**A. Collection Level (Payload Config):**

* **Residents:** Publicly readable by authenticated staff, but writable only by Admins.
* **Orders:**
* **Caregivers:** Can `create` and `read` orders.
* **Kitchen:** Can `read` and `update` (status only), but cannot `create` or `delete`.
* **Admins:** Full access.


* **Admin Panel:** Access to `/admin` is strictly locked to the `admin` role using the `access.admin` property in the Users collection.

**B. Route Level (Middleware & Frontend):**

* **Middleware:** intercepts requests to `/admin`, `/kitchen`, and `/caregivers`. It verifies the `payload-token` cookie exists.
* **Client-Side Checks:** Dashboards perform an additional check on mount (`/api/users/me`) to ensure the logged-in user has the specific role required for that dashboard, redirecting unauthorized users immediately.

### 3. Kitchen Dashboard & Aggregation

The Kitchen Dashboard was designed as a "Mission Control" center.

* **Aggregation:** Instead of relying on heavy database aggregation queries, the dashboard fetches daily orders and computes stats client-side using `useMemo`. This allows for instant filtering (by status or meal type) without re-fetching data.
* **Standard Plan Handling:** The system flags orders marked as "Standard Plan". In the ingredient summary, these are counted separately to ensure the kitchen knows how many default trays to prep vs. custom orders.
* **State Machine:** The status flow is enforced (Pending -> Prepared -> Ready), including a dedicated **"Missing Ingredients"** state to flag blockers. This allows staff to skip problematic trays and return to them later, providing clear visual feedback in a busy environment.

---

## 🧩 Challenges & Solutions

**Challenge 1: Handling "Standard Plan" ambiguity**

* *Issue:* The paper forms have a checkbox for "According to Plan". This obscures the actual ingredients needed.
* *Solution:* In the Kitchen Dashboard, "Standard Plan" is treated as a distinct category in the aggregation view. This ensures the staff knows exactly how many standard trays to make, while custom requests (e.g., "No Fish") are listed explicitly.

**Challenge 2: Type Safety with Payload**

* *Issue:* Ensuring the frontend dashboards were fully typed against the backend schema.
* *Solution:* Generated TypeScript interfaces using `payload generate:types`. The frontend components import `Resident` and `Order` types directly from `@/payload-types`, ensuring that if the schema changes, the build will fail if the frontend isn't updated.

**Challenge 3: Optimizing for Tablet Use (Caregivers)**

* *Issue:* Caregivers walk around and need speed.
* *Solution:* The Caregiver Dashboard uses large touch targets, modal-based entry for specific residents, and visual status indicators (Green for ordered, Orange for pending) to allow "at a glance" status checks of the entire hallway/station.