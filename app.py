from flask import Flask, render_template, request, jsonify
from dotenv import load_dotenv
import os
import markdown
import google.generativeai as genai

load_dotenv()
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

# Gemini 3.5 Flash (gemini-3.5-flash does not exist)
model = genai.GenerativeModel("gemini-3.5-flash")
chat = model.start_chat(history=[])

app = Flask(__name__)

@app.get("/")
def home():
    return render_template("index.html")

@app.post("/chat")
def chat_api():
    message = request.json["message"]
    response = chat.send_message(message)
    # Render markdown → HTML so code blocks, bold, lists display properly
    html_reply = markdown.markdown(
        response.text,
        extensions=["fenced_code", "codehilite", "tables"]
    )
    return jsonify({"reply": html_reply})

if __name__ == "__main__":
    # Port 5000 is reserved by AirPlay Receiver on macOS Monterey+.
    # Use 5001 to avoid the conflict.
    app.run(debug=True, port=5001)
