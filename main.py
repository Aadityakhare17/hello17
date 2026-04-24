from flask import Flask, jsonify, request
from flask_cors import CORS

app = Flask(__name__)
CORS(app)  # Enable CORS for the frontend to communicate with this backend

# Simulated database containing election dates for various states
election_data = {
    'CA': {'registration': 'October 21st (or Same-Day)', 'primary': 'March 5th', 'general': 'November 5th'},
    'NY': {'registration': 'October 26th', 'primary': 'April 2nd', 'general': 'November 5th'},
    'TX': {'registration': 'October 7th', 'primary': 'March 5th', 'general': 'November 5th'},
    'FL': {'registration': 'October 7th', 'primary': 'March 19th', 'general': 'November 5th'},
    'OH': {'registration': 'October 7th', 'primary': 'March 19th', 'general': 'November 5th'}
}

# Glossary of common election terms
glossary = [
    { "term": "Incumbent", "def": "The person who currently holds the office being voted on." },
    { "term": "Referendum", "def": "A direct vote by the electorate on a particular proposal or issue." },
    { "term": "Write-in", "def": "Voting for a candidate whose name does not appear on the ballot by writing their name in." },
    { "term": "Electoral College", "def": "A body of people representing the states of the US, who formally cast votes for the election of the president and vice president." },
    { "term": "Swing State", "def": "A US state where the two major political parties have similar levels of support among voters." }
]

@app.route('/get_dates/<state>', methods=['GET'])
def get_dates(state):
    """Returns election dates for a specific state abbreviation."""
    state_upper = state.upper()
    if state_upper in election_data:
        return jsonify({"state": state_upper, "dates": election_data[state_upper]}), 200
    else:
        return jsonify({"error": "State not found. Please try CA, NY, TX, FL, or OH."}), 404

@app.route('/get_glossary', methods=['GET'])
def get_glossary():
    """Returns the list of common election terminology."""
    return jsonify({"glossary": glossary}), 200

@app.route('/check_eligibility', methods=['POST'])
def check_eligibility():
    """
    Evaluates voter eligibility based on Age, Citizenship, and generic Registration status.
    Expects json payload: {"age": int, "citizen": bool, "registered": bool}
    """
    data = request.get_json()
    if not data:
        return jsonify({"error": "Invalid request"}), 400

    age = data.get('age', 0)
    is_citizen = data.get('citizen', False)
    is_registered = data.get('registered', False)

    if not is_citizen:
        return jsonify({"eligible": False, "message": "Currently, only U.S. Citizens are eligible to vote in federal elections."}), 200

    if age < 18:
        return jsonify({"eligible": False, "message": "You must be at least 18 years old to vote in most elections."}), 200

    if not is_registered:
        return jsonify({"eligible": True, "message": "You are eligible to vote, but you need to register first! Check your local state guidelines for deadlines."}), 200

    return jsonify({"eligible": True, "message": "You are fully eligible and registered to vote! See you at the polls."}), 200

if __name__ == '__main__':
    # Run the Flask app on localhost, port 8080
    app.run(debug=True, host='0.0.0.0', port=8080)
