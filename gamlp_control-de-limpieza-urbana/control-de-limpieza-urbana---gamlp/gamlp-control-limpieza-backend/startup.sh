#!/bin/bash
# Startup script for Azure App Service
# This script is used by Azure to start the application

# Install dependencies
pip install -r requirements.txt

# Start gunicorn
gunicorn --config gunicorn.conf.py app:app
