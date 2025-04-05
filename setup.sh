#!/bin/bash

# setup frontend 
cd frontend
npm install

# setup backend
cd ../backend
python -m venv venv
source venv/bin/activate
SKBUILD_CONFIGURE_OPTIONS="-DCMAKE_POLICY_VERSION_MINIMUM=3.5" pip install whisper-cpp-python
pip install -r requirements.txt
python -m textblob.download_corpora
deactivate


# download the provided English Whisper model from HuggingFace
MODEL_NAME="${WHISPER_MODEL_NAME:-ggml-base.en.bin}"
MODEL_PATH="pretrained_weights/$MODEL_NAME"

curl -L -o "$MODEL_PATH" "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/$MODEL_NAME"
cd ..