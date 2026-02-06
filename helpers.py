import re

def convert_kube_time_to_seconds(time_str):
    total_seconds = 0

    # Regular expressions to match days, hours, minutes, and seconds
    days_match = re.search(r'(\d+)d', time_str)
    hours_match = re.search(r'(\d+)h', time_str)
    minutes_match = re.search(r'(\d+)m', time_str)
    seconds_match = re.search(r'(\d+)s', time_str)

    # Convert days, hours, minutes, and seconds to seconds
    if days_match:
        total_seconds += int(days_match.group(1)) * 24 * 60 * 60
    if hours_match:
        total_seconds += int(hours_match.group(1)) * 60 * 60
    if minutes_match:
        total_seconds += int(minutes_match.group(1)) * 60
    if seconds_match:
        total_seconds += int(seconds_match.group(1))

    return total_seconds