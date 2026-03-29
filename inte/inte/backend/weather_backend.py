import pandas as pd
import numpy as np
from datetime import datetime, timedelta
import os

# Load Data Once
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_PATH = os.path.join(BASE_DIR, 'data', 'drying_forecast_data.csv')

try:
    df = pd.read_csv(DATA_PATH)
    # Ensure column whitespace is cleaned
    df.columns = [c.strip() for c in df.columns]
    # Check if 'Timestamp' exists
    if 'Timestamp' not in df.columns:
        raise ValueError("CSV missing 'Timestamp' column")
except Exception as e:
    print(f"Error loading data: {e}")
    # Fallback empty DF
    df = pd.DataFrame(columns=["Timestamp", "Temperature", "Humidity", "Rainfall", "Wind", "Solar"])

def get_current_time_str():
    return datetime.now().strftime("%H:%M")

def get_live_readings():
    """Returns the weather data for the current minute."""
    now_str = get_current_time_str()
    row = df[df['Timestamp'] == now_str]
    
    if row.empty:
        if not df.empty:
            row = df.iloc[[-1]] 
        else:
            return { k: 0 for k in ["temperature", "humidity", "rainfall", "wind_speed", "solar_radiation"] }

    data = row.iloc[0].to_dict()
    
    return {
        "temperature": round(data.get("Temperature", 0), 2),
        "humidity": round(data.get("Humidity", 0), 2),
        "rainfall": round(data.get("Rainfall", 0), 2),
        "wind_speed": round(data.get("Wind", 0), 2),  # Matches live gauge call
        "solar_radiation": round(data.get("Solar", 0), 2), # Matches live gauge call
        "wind_direction": np.random.randint(0, 360), # Simulated
        "time": now_str
    }

def get_dashboard_data(minutes=60):
    """Returns data for the NEXT 'minutes'."""
    try:
        now_index = df[df['Timestamp'] == get_current_time_str()].index
        start_idx = now_index[0] if not now_index.empty else 0
        minutes_needed = int(minutes)
        
        end_idx = start_idx + minutes_needed
        if end_idx < len(df):
            subset = df.iloc[start_idx:end_idx]
        else:
            remaining = end_idx - len(df)
            subset = pd.concat([df.iloc[start_idx:], df.iloc[:remaining]])
        
        # Adaptive step to keep chart readable
        step = 1
        if minutes_needed > 1000: # eg 24h (1440m)
            step = 30
        elif minutes_needed > 180: # eg > 3h
            step = 5
        elif minutes_needed > 60: # eg > 1h
            step = 2
        
        subset = subset.iloc[::step]

        return (
            subset['Timestamp'].tolist(),
            {
                "temperature": subset['Temperature'].tolist(),
                "humidity": subset['Humidity'].tolist(),
                "rainfall": subset['Rainfall'].tolist(),
                "wind": subset['Wind'].tolist(),   # Matches chart dataset key
                "solar": subset['Solar'].tolist(), # Matches chart dataset key
                "wind_direction": np.random.randint(0, 360, size=len(subset)).tolist() # Simulated
            }
        )
    except Exception as e:
        print(f"Error: {e}")
        return [], {}

def get_forecast(date_str, time_str, am_pm):
    """
    Returns predicted weather for specific date/time.
    Since CSV is 24h cycle, we lookup based on time.
    """
    try:
        # Convert Time + AM/PM to 24-hour format HH:MM
        full_time_str = f"{time_str} {am_pm}"
        dt = datetime.strptime(full_time_str, "%I:%M %p")
        lookup_time = dt.strftime("%H:%M")
        
        # Find nearest match in DF
        record = df[df['Timestamp'] == lookup_time]
        
        # If exact match not found, take nearest
        if record.empty:
            # logic to find nearest could go here, for now take head(1) or default
            record = df.iloc[[0]] 
        
        data = record.iloc[0].to_dict()
        
        return {
            "temperature": round(data.get("Temperature", 0), 2),
            "solar_radiation": round(data.get("Solar", 0), 2),
            "rainfall": round(data.get("Rainfall", 0), 2),
            "wind_speed": round(data.get("Wind", 0), 2),
            "humidity": round(data.get("Humidity", 0), 2),
            "wind_direction": "NW" # Simulated as it's not in CSV
        }
    except Exception as e:
        print(f"Forecast Error: {e}")
        return None

def get_dashboard_data_range(start_date_str, end_date_str):
    """
    Returns data for a specific date range.
    Simulates data by repeating the daily cycle CSV.
    """
    try:
        start_dt = datetime.strptime(start_date_str, "%Y-%m-%d")
        end_dt = datetime.strptime(end_date_str, "%Y-%m-%d")
        
        # Limit max range to avoid huge payload (e.g max 7 days)
        delta = end_dt - start_dt
        if delta.days > 7:
             end_dt = start_dt + timedelta(days=7)
             
        # Generate timestamps
        current = start_dt
        timestamps = []
        
        # We'll collect data. Since iterating minute by minute is expensive for days,
        # we'll take hourly steps for long ranges, or 10-min steps for short.
        step_minutes = 60 if delta.days > 1 else 15
        
        # Result lists
        temps = []
        hums = []
        rains = []
        winds = []
        solars = []
        dirs = []
        
        while current <= end_dt + timedelta(hours=23, minutes=59):
            # Lookup time in CSV (Cyclic)
            time_key = current.strftime("%H:%M")
            
            row = df[df['Timestamp'] == time_key]
            if not row.empty:
                d = row.iloc[0]
                timestamps.append(current.strftime("%Y-%m-%d %H:%M"))
                temps.append(d['Temperature'])
                hums.append(d['Humidity'])
                rains.append(d['Rainfall'])
                winds.append(d['Wind'])
                solars.append(d['Solar'])
                dirs.append(np.random.randint(0, 360)) # Simulated Wind Direction
            
            current += timedelta(minutes=step_minutes)

        return (
            timestamps,
            {
                "temperature": temps,
                "humidity": hums,
                "rainfall": rains,
                "wind": winds,
                "solar": solars,
                "wind_direction": dirs
            }
        )

    except Exception as e:
        print(f"Range Error: {e}")
        return [], {}
