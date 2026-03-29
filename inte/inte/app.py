from flask import Flask, render_template, jsonify, request
from backend.weather_backend import get_live_readings, get_dashboard_data, get_forecast, get_dashboard_data_range

app = Flask(__name__)

@app.route("/")
def home():
    return render_template("home.html")

@app.route("/dashboard")
def dashboard():
    return render_template("dashboard.html")

@app.route("/settings")
def settings():
    return render_template("settings.html")

@app.route("/about")
def about():
    return render_template("about.html")

@app.route("/forecasting")
def forecasting():
    return render_template("forecasting.html")

@app.route("/drying-info")
def drying_info():
    return render_template("drying_info.html")

@app.route("/api/live")
def live_data():
    return jsonify(get_live_readings())

@app.route("/api/dashboard")
def dashboard_data():
    start_date = request.args.get("start_date")
    end_date = request.args.get("end_date")
    
    if start_date and end_date:
        timestamps, data = get_dashboard_data_range(start_date, end_date)
    else:
        interval = int(request.args.get("interval", 60))
        timestamps, data = get_dashboard_data(interval)
        
    return jsonify({
        "timestamps": timestamps,
        "data": data
    })

@app.route("/api/forecast")
def get_forecast_api():
    date = request.args.get("date")
    time = request.args.get("time")
    am_pm = request.args.get("am_pm")
    
    result = get_forecast(date, time, am_pm)
    if result:
        return jsonify(result)
    else:
        return jsonify({"error": "Data unavailable"}), 404

if __name__ == "__main__":
    app.run(debug=True)
