# source: https://fastapi.tiangolo.com/deployment/docker/#create-the-fastapi-code

# declare base image of container for Python app environment
FROM python:3.11-slim

# declare main working directory of container
WORKDIR /app

# copy requirements.txt file first
COPY requirements.txt ./

# os dependencies
RUN apt-get update && \
    apt-get install -y ffmpeg gcc curl build-essential && \
    rm -rf /var/lib/apt/lists/*

# install python dependencies and textblob datasets that are relevant
RUN SKBUILD_CONFIGURE_OPTIONS="-DCMAKE_POLICY_VERSION_MINIMUM=3.5" pip install whisper-cpp-python
RUN pip install --no-cache-dir -r requirements.txt
RUN python -m textblob.download_corpora

# install ggml model for whisper
RUN mkdir -p pretrained_weights && \
    curl -L -o "pretrained_weights/ggml-base.bin" "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base.bin"

# copy the rest of the project files into the container
COPY . .

# expose appropriate environment variable port and run the app
EXPOSE ${PORT}
CMD ["sh", "-c", "uvicorn server:app --host 0.0.0.0 --port ${PORT}"]