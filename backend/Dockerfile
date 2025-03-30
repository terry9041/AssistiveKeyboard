FROM python:3.11-slim

WORKDIR /app
COPY . .

RUN apt-get update && apt-get install -y gcc
RUN pip install --no-cache-dir -r requirements.txt

RUN python -m nltk.downloader words

EXPOSE ${PORT}
CMD ["sh", "-c", "uvicorn server:app --host 0.0.0.0 --port ${PORT}"]