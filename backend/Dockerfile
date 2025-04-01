FROM python:3.11-slim

WORKDIR /app
COPY . .

# os dependencies
RUN apt-get update && \
    apt-get install -y gcc curl build-essential && \
    rm -rf /var/lib/apt/lists/*

# install python dependencies
RUN SKBUILD_CONFIGURE_OPTIONS="-DCMAKE_POLICY_VERSION_MINIMUM=3.5" pip install whisper-cpp-python
RUN pip install --no-cache-dir -r requirements.txt

# install ggml model for whisper
RUN curl -L -o "pretrained_weights/ggml-base.bin" "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base.bin"

EXPOSE ${PORT}
CMD ["sh", "-c", "uvicorn server:app --host 0.0.0.0 --port ${PORT}"]