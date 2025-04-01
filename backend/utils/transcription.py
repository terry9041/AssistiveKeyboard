'''
This file contains the functions that are used to transcribe audio files using the Whisper model.
We are using the Python wrapper around the open-source port of OpenAI's Whisper model for transcription of patient audio

Sources:
- https://github.com/kkroening/ffmpeg-python -> FFMEG wrapper in Python, to avoid directly calling the CLI tool using native subprocess module
- https://librosa.org/doc/latest/index.html -> audio analysis/processing before inputing to model
- https://github.com/carloscdias/whisper-cpp-python -> Whisper model wrapper library in Python by Carlos C Dias
- https://huggingface.co/ggerganov/whisper.cpp/tree/main -> Whisper model weights published and available on Hugging Face platform for free
- https://stackoverflow.com/questions/60105626/split-audio-on-timestamps-librosa -> splitting audio into equally sized chunks via SR
- https://wiki.python.org/moin/Generators -> employing generator pattern for more efficient memory usage of transcription on large samples (each chunk yielded)
- https://stackoverflow.com/questions/61491258/convert-mp4-to-wav-file-containing-signed-16-bit-pcm-samples-in-ffmpeg -> FFMEG conversion for 16k SR wav
'''

from dotenv import load_dotenv
from whisper_cpp_python import Whisper
from utils.files import remove_file_if_exists
from utils.logger import logger
import os
import uuid
import librosa
import soundfile
import numpy as np
import asyncio
import ffmpeg
import multiprocessing

load_dotenv()

# folder filepaths
TEMPORARY_AUDIO_FOLDER = './temporary_audio'

# whisper model
model_name = os.environ.get('WHISPER_MODEL_NAME', 'ggml-base.en.bin')
model_path = os.path.join('./pretrained_weights', model_name)
model_nthreads = min(multiprocessing.cpu_count(),
                     int(os.environ.get('WHISPER_MAXIMUM_THREADS_USAGE', 1)))
whisper_model = Whisper(model_path=model_path,
                        n_threads=model_nthreads)

# transcription parameters
TRANSCRIPTION_LANGUAGE = 'en'
TRANSCRIPTION_FORMAT = 'json'
TRANSCRIPTION_DELAY_SECONDS = 0.75
CHUNK_SIZE_SECONDS = 1.5


def finalize_transcription_chunk(transcription_result_chunk: dict) -> str:
    current_transcription_text = transcription_result_chunk.get('text', '')
    cleaned_transcription_text = current_transcription_text.strip().rstrip(
        '...').rstrip('-').lstrip('-').strip()
    return cleaned_transcription_text


def chunk_audio_file(sound_data: np.ndarray):
    # total samples in a chunk
    chunk_size = int(Whisper.WHISPER_SR * CHUNK_SIZE_SECONDS)
    # total chunks in the audio file
    num_chunks = len(sound_data) // chunk_size

    return [sound_data[i * chunk_size: (i + 1) * chunk_size] for i in range(num_chunks)]


def convert_to_wav(input_audio_filepath: str):
    output_audio_filepath = input_audio_filepath.replace('.ogg', '.wav')
    try:
        ffmpeg.input(input_audio_filepath).output(
            output_audio_filepath, ar=Whisper.WHISPER_SR, ac=1, format='wav').run(quiet=True, overwrite_output=True)
        return output_audio_filepath
    except Exception as error:
        logger.error(
            f'Error converting audio to wav with ffmpeg tool: {error}')

        return ''


def write_audio_to_file(raw_audio_bytes: bytes) -> str:
    file_id = str(uuid.uuid4())
    fullinput_audio_filepath = os.path.join(
        TEMPORARY_AUDIO_FOLDER, f'{file_id}.ogg')

    # save the file to disk temporarily, so it can be converted to WAV file format that Whisper model prefers with correct sampling rate
    with open(fullinput_audio_filepath, 'wb') as file:
        file.write(raw_audio_bytes)

    # convert the saved file to wav using FFMPEG and get the output WAV file, which is also temporary
    fulloutput_audio_filepath = convert_to_wav(fullinput_audio_filepath)
    if len(fulloutput_audio_filepath) == 0:
        remove_file_if_exists(fullinput_audio_filepath)
        return '', 0

    try:
        # load at the proper sampling rate that is needed as input to Whisper cpp model
        sound_data, _ = librosa.load(
            path=fulloutput_audio_filepath, sr=Whisper.WHISPER_SR)

        # generate chunks and write each one to disk temporarily for Whisper to read later
        audio_chunks = chunk_audio_file(sound_data)
        for chunk_index, audio_chunk in enumerate(audio_chunks):
            chunk_filepath = os.path.join(
                TEMPORARY_AUDIO_FOLDER, f'{file_id}_{chunk_index}.wav')
            soundfile.write(
                file=chunk_filepath, data=audio_chunk, samplerate=Whisper.WHISPER_SR)

        # remove the original and transformed audio file of full length after chunks are written to disk
        remove_file_if_exists(fullinput_audio_filepath)
        remove_file_if_exists(fulloutput_audio_filepath)

        return file_id, len(audio_chunks)
    except Exception as error:
        logger.error(f'Error processing audio file: {error}')

        remove_file_if_exists(fullinput_audio_filepath)
        remove_file_if_exists(fulloutput_audio_filepath)

        return '', 0


async def transcribe_audio_through_whisper_cpp(audio_file_id: str, total_chunks: int) -> str:
    logger.info(
        f'Processing {total_chunks} chunks from an audio file with id: {audio_file_id}')

    for chunk_index in range(total_chunks):
        logger.info(
            f'Transcribing chunk {chunk_index + 1}/{total_chunks} in file with id: {audio_file_id}')

        audio_chunk_filepath = os.path.join(
            TEMPORARY_AUDIO_FOLDER, f'{audio_file_id}_{chunk_index}.wav')

        try:
            transcription_result = whisper_model.transcribe(
                audio_chunk_filepath, response_format=TRANSCRIPTION_FORMAT, language=TRANSCRIPTION_LANGUAGE)
            remove_file_if_exists(audio_chunk_filepath)

            yield finalize_transcription_chunk(transcription_result)
            await asyncio.sleep(TRANSCRIPTION_DELAY_SECONDS)
        except Exception as error:
            logger.error(f'Error while transcribing audio chunk: {error}')

            remove_file_if_exists(audio_chunk_filepath)
            yield finalize_transcription_chunk('')
