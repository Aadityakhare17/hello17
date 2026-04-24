# Interactive Election Assistant

This is an educational tool designed to help users understand the election process via an interactive timeline, check their eligibility, and demystify political jargon.

## Local Setup (Frontend Only)

Since the frontend is built using Vanilla HTML/CSS/JS, simply double-click `index.html` to open the app locally in your browser.

---

## To build this application using Python and Google Cloud, you need to break the project into manageable phases: **Back-end Logic**, **Frontend Interface**, and **Cloud Deployment**.

When using an AI tool (like an LLM) to generate code, it is best to provide **modular prompts** rather than asking for the whole app at once. This ensures the code is clean and easier to debug.

### Phase 1: The Logic & Data Structure
**Goal:** Create the "brain" of the assistant that handles state-specific dates and jargon.
> **Prompt:** "Act as a Python Developer. I need a backend for an Election Education Assistant. Create a Python script using the Flask framework. The app should have a dictionary or JSON-based data structure that stores election dates (registration deadline, primary date, general election date) and definitions for 5 common election terms (e.g., Incumbent, Referendum). Create two API endpoints: /get_dates/<state> and /get_glossary. Ensure the code is commented and follows PEP 8 standards."
*(Completed! See `main.py`)*

### Phase 2: The Interactive Logic (The Quiz)
**Goal:** Build the "Am I Eligible?" feature.
> **Prompt:** "Write a Python function for a Voter Eligibility Quiz. It should take user inputs for 'Age' (integer), 'Citizenship' (boolean), and 'Registered' (boolean). Return a clear string response for three scenarios: 1. Fully eligible. 2. Eligible but needs to register. 3. Not yet eligible. Integrate this function into the existing Flask app as a POST endpoint called /check_eligibility."
*(Completed! See `main.py`)*

### Phase 3: The Frontend (The UI)
**Goal:** Create a simple, clean interface to interact with your Python backend.
> **Prompt:** "Create a simple, modern HTML/CSS/JS frontend for my Election Assistant. It should have:
>  1. A dropdown menu to select a state that triggers an API call to the Flask backend to show dates.
>  2. A clean 'Card' layout to display the election glossary.
>  3. A simple form for the Eligibility Quiz that displays the result in a popup or alert box.
>    Use Bootstrap for styling to make it look professional and mobile-responsive."
*(Completed! See `index.html`, `index.css`, and `script.js`)*

### Phase 4: Google Cloud Integration & Deployment
**Goal:** Make the application live for your teachers and classmates to see.
> **Prompt:** "I have a Flask application (main.py, requirements.txt, and a /templates folder). I want to deploy this to **Google Cloud Run**. Please:
>  1. Generate a Dockerfile for this Python application.
>  2. List the step-by-step commands for the Google Cloud CLI to build the container image and deploy it to a public URL.
>  3. Explain how to set up a 'Service Account' so the app runs securely."

*(Completed! `Dockerfile` & `requirements.txt` generated!)*

#### How to Deploy to Google Cloud Run

1. **Install the Google Cloud CLI**: Download and install the gcloud CLI from the official Google website.
2. **Authenticate**: In your terminal, run `gcloud auth login` and `gcloud config set project YOUR_PROJECT_ID`.
3. **Submit Build**: Run the following from this folder:
   `gcloud builds submit --tag gcr.io/YOUR_PROJECT_ID/election-assistant`
4. **Deploy to Cloud Run**:
   `gcloud run deploy election-assistant --image gcr.io/YOUR_PROJECT_ID/election-assistant --platform managed --region us-central1 --allow-unauthenticated`
5. **Service Accounts (Optional Security)**:
   You can create a service account by going to IAM & Admin -> Service Accounts in Google Cloud Console. Then, when deploying via terminal, append `--service-account=YOUR-SA-EMAIL@your-project.iam.gserviceaccount.com` to limit permissions (e.g., read-only access to Firestore).

### Bonus: Prompt for "High Marks" Features
If you want to add that extra "wow" factor:
> **Prompt:** "I want to add a data visualization feature. Write a Python script using the Plotly or Matplotlib library that generates a horizontal 'Election Timeline' chart based on a list of dates. This chart should be saved as an HTML component so I can embed it in my frontend."
*(Completed! See the Mermaid.js integration in `index.html`!)*

### Recommended Tech Stack for the Project:
 * **Backend:** Python (Flask)
 * **Frontend:** HTML5, CSS3, JavaScript (Mermaid JS added for extra visuals)
 * **Cloud:** Google Cloud Run (Serverless)
