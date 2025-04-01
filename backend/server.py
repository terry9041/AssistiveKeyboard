'''
This file contains the FastAPI web server that our assistive keyboard frontend UI in React calls.
The /docs route is auto-generated with an OpenAPI specification based on the Pythonic models defined in your codebase

Sources:
- https://fastapi.tiangolo.com/ -> official docs page for FastAPI (defining endpoints, streaming HTTP responses, etc)
- https://fastapi.tiangolo.com/advanced/events/#lifespan -> lifespans around the start/end of the server
'''

from fastapi import FastAPI, Request, Response, HTTPException
from contextlib import asynccontextmanager
from fastapi.responses import StreamingResponse
from dotenv import load_dotenv
from fastapi.middleware.cors import CORSMiddleware
from utils.autosuggestions import get_sentence_suggestions_given_sentence, get_top_k_token_predictions
from utils.transcription import finalize_transcription_chunk, clear_temporary_audio_file_folder, transcribe_audio_through_whisper_cpp, write_audio_to_file, force_model_to_be_freed_from_memory, bootup_whisper_model
from models.autosuggestions import SentenceSuggestionGenerationInput, TokenSuggestionGenerationInput, MedicalTokenSuggestions
import uvicorn
import os

APP_TITLE = 'Medical Token/Sentence Suggestion and Transcription API'
APP_DESCRIPTION = '''
This API provides the following functionalities:
- Generate sentence suggestions based on the input sentence and care category
- Generate token suggestions based on the input token
- Generate medical token suggestions based on an input text field
- Transcribe audio file by streaming chunks of text back to a client
'''


@asynccontextmanager
async def lifespan(_: FastAPI):
    bootup_whisper_model()
    clear_temporary_audio_file_folder()

    yield
    force_model_to_be_freed_from_memory()
    clear_temporary_audio_file_folder()

# define the FastAPI app instance
app = FastAPI(
    title=APP_TITLE,
    description=APP_DESCRIPTION,
    lifespan=lifespan
)


# define the cors configuration for FE communication with the server

# Added a rstrip here as the os.getenv might return a string with a trailing slash and broke the CORS
origins_allowed: list[str] = [os.getenv('FRONTEND_APP_URL').rstrip('/')]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins_allowed,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Middleware to add cache headers to the response


@app.middleware("http")
async def add_cache_headers(request: Request, call_next):
    response: Response = await call_next(request)

    if "/autosuggestions" in request.url.path:
        response.headers["Cache-Control"] = "public, max-age=600"
    return response

# register API routes


@app.post('/autosuggestions/medical')
def handle_get_medical_tokens(body: MedicalTokenSuggestions):
    text = body.text
    output_data = finalize_transcription_chunk(
        {"text": text}, autotranslate_chunk=False, format='json')
    medical_tokens = output_data.get('medical_tokens', [])

    return {
        "success": "ok",
        "data": {
            "medical_tokens": medical_tokens
        }
    }


@app.post('/autosuggestions/sentences')
def handle_get_sentence_suggestions_with_ai(body: SentenceSuggestionGenerationInput):
    suggestion_result = get_sentence_suggestions_given_sentence(
        body.sentence, body.care_category)

    return {
        "success": "ok",
        "data": {
            "original_sentence": body.sentence,
            "suggestions": suggestion_result
        }
    }


@app.post('/autosuggestions/tokens')
def handle_get_token_suggestions(body: TokenSuggestionGenerationInput):
    token_suggestions = get_top_k_token_predictions(
        body.current_token, body.total_similar_tokens)

    return {
        "success": "ok",
        "data": {
            "original_token": body.current_token,
            "suggestions": token_suggestions
        }
    }


@app.post('/transcribe')
async def handle_transcribe_audio(request: Request):
    audio_bytes = await request.body()
    file_id, total_audio_chunks = write_audio_to_file(
        raw_audio_bytes=audio_bytes)

    if file_id == '' or total_audio_chunks == 0:
        raise HTTPException(
            status_code=500, detail="Failed to process the audio file")

    return StreamingResponse(
        transcribe_audio_through_whisper_cpp(file_id, total_audio_chunks),
        media_type="text/plain",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
        }
    )


@app.get('/health-check')
def handle_health_check():
    return {
        "success": "ok",
        "message": "Server is up and running"
    }


def main():
    load_dotenv()

    server_port = int(os.environ.get('PORT', 8000))
    server_mode = os.environ.get('MODE', 'dev')

    uvicorn.run("server:app", host="127.0.0.1",
                port=server_port, reload=server_mode == 'dev')


if __name__ == "__main__":
    main()
