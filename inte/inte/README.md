# EcoDry - Smart Food Drying System

## Project Overview
EcoDry is a Smart Food Drying System designed to simulate and monitor the drying process of various produce (like chillies, grains, mangoes, and fish). It leverages real-time environmental data—such as temperature, humidity, wind speed, and solar radiation—to provide actionable insights, predictive analytics, and process control.

The system acts as a digital twin for a drying unit, offering a comprehensive dashboard for users to track drying progress, monitor energy efficiency, and receive AI-driven recommendations for optimal drying conditions.

## Technology Stack

### Backend
*   **Language**: Python 3.x
*   **Framework**: Flask (Micro-framework for routing and API)
*   **Data Processing**:
    *   **Pandas**: For reading and manipulating time-series CSV data.
    *   **NumPy**: For numerical operations.
*   **Data Source**: CSV-based simulation (`drying_forecast_data.csv`) acting as a virtual sensor node.

### Frontend
*   **Structure**: HTML5 (Semantic and accessible)
*   **Styling**:
    *   **Vanilla CSS3**: featuring a modern "Glassmorphism" aesthetic.
    *   **Responsive Design**: Adaptable layouts for different screen sizes.
    *   **Theming**: Dark and Light mode support.
*   **Scripting**: Vanilla JavaScript (ES6+)
*   **Libraries**:
    *   **Chart.js**: For rendering dynamic, interactive line charts (forecasts).
    *   **Canvas Gauges**: For displaying live sensor data (Temperature, Humidity, etc.).
    *   **FontAwesome**: For UI icons.
    *   **Google Fonts**: "Inter" typeface for typography.

## Functionalities

### Backend Functionalities
1.  **API Data Delivery**:
    *   `/api/live`: Serves real-time weather data corresponding to the current system time. It handles data retrieval from the CSV dataset and formats it for the frontend.
    *   `/api/dashboard`: Provides historical or future weather data segments based on user-selected intervals (1m, 5m, 1h, 24h).
2.  **Data Logic & Simulation**:
    *   **Time Normalization**: Matches the real-world clock to the dataset's timestamps to simulate a "live" feed.
    *   **Adaptive Sampling**: Automatically downsamples large datasets (e.g., 24-hour views) to ensure the frontend remains fast and charts remain readable.
    *   **Robust Error Handling**: Includes fallbacks if data is missing or malformed.
3.  **Routing**:
    *   Serves standard web pages: Home, Dashboard, Settings, About.

### Frontend Functionalities
1.  **Dashboard Hub**:
    *   **Live Sensor Monitoring**: Animated radial gauges show real-time metrics (Temp, Humidity, Wind, Solar).
    *   **Dynamic Charts**: Interactive line chart displaying trends for all metrics over selectable timeframes.
2.  **AI & Smart Logic**:
    *   **DryBot Assistant**: A built-in chatbot that can answer questions like "Is it going to rain?", "Energy status?", or "How long until dry?".
    *   **Insight Panel**: Algorithms analyze live data to output text-based advice (e.g., "Humidity Alert: Turn on Dehumidifier").
    *   **Rain Prediction**: Automatically scans forecast data to warn users of incoming rain.
3.  **Process Control & Simulation**:
    *   **Control Panel**: Toggles for Heater, Fan, and Dehumidifier.
    *   **Energy Monitor**: Adjusts simulated Power Usage (kWh), Cost ($), and CO2 savings based on active controls.
    *   **Batch Tracking**: Users can select produce types (e.g., Mangoes) to see customized drying progress and consistency estimates.
4.  **User Experience (UX)**:
    *   **Visual Themes**: One-click toggle between Dark and Light modes.
    *   **Data Export**: Ability to download the currently viewed forecast data as a CSV file.
    *   **Notifications**: Visual indicators for system alerts and bot messages.

## Project Structure
*   `app.py`: Main Flask application entry point.
*   `backend/`:
    *   `weather_backend.py`: Core logic for data retrieval and processing.
    *   `data/`: Stores the source CSV datasets.
*   `static/`:
    *   `css/`: Stylesheets (`dashboard.css`, `home.css`, etc.).
    *   `js/`: Application logic (`dashboard.js`, `animations.js`).
*   `templates/`: HTML files (`dashboard.html`, `home.html`, `settings.html`, `about.html`).

## Setup & Running

1.  **Prerequisites**: Ensure Python 3.x is installed.
2.  **Install Dependencies**:
    ```bash
    pip install -r requirements.txt
    ```
3.  **Run Application**:
    ```bash
    python app.py
    ```
4.  **Access**: Open [http://127.0.0.1:5000](http://127.0.0.1:5000) in your browser.
