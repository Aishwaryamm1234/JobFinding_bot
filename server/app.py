from flask import Flask, request, jsonify 
from flask_cors import CORS 
from utils.skill_extractor import extract_skills_and_location
from utils.job_finder import fetch_jobs


app=Flask(__name__)
CORS(app)



import fitz  # Add this at the top

@app.route('/parse', methods=['POST'])
def parse_resume():
    try:
        if 'file' in request.files:
            file = request.files['file']
            text = ""
            try:
                pdf = fitz.open(stream=file.read(), filetype="pdf")
                for page in pdf:
                    text += page.get_text().strip() + "\n"
            except Exception as e:
                return jsonify({"error": f"Failed to read PDF: {str(e)}"}), 500

        else:
            data = request.get_json()
            text = data.get('text', '')

        if not text.strip():
            return jsonify({"error": "No resume or file provided"}), 400

        info = extract_skills_and_location(text)
        return jsonify(info)

    
    except Exception as e:
        return jsonify({"error": str(e)}), 500

    
@app.route('/jobs', methods=['POST'])
def get_jobs():

    try:
        data = request.get_json()
        skills = data.get('skills', [])
        location = data.get('location', '')
        
        if not skills or not location:
            return jsonify({"error": "No skills provided"}), 400
        
        jobs = fetch_jobs(skills, location)
        return jsonify({"jobs": jobs})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True)