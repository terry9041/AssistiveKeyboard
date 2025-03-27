#!/bin/bash

# setup frontend 
cd frontend
npm install

# setup backend
cd ../backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python -m nltk.downloader words
deactivate

cd ..