# Assistive Keyboard for Communication Disabilities

An assistive keyboard for patients with communication disabilities, built with an NLP interface for common language interactions.

## Table of Contents

- [Project Overview](#project-overview)
- [Application System Design Diagram](#application-system-design-diagram)
- [Deployment](#deployment)
- [Tech Stack](#tech-stack)
- [Setup Instructions](#setup-instructions)
- [Usage](#usage)
- [Contributing](#contributing)
- [License](#license)

## Project Overview

This project aims to create an assistive keyboard to help patients with communication disabilities. It features a Natural Language Processing (NLP) interface that facilitates common language interactions, making it easier for users to communicate effectively. The project also integrates with WebGazer, a web-based gaze tracking library that enables users to interact with the interface using eye movements.

### Key Features

- **NLP Interface**: Utilizes advanced NLP techniques to predict and suggest common phrases, reducing the effort required for patients to communicate.
- **Gaze Tracking**: Integrates WebGazer to allow users to control the keyboard and select options using their eye movements, providing an alternative input method for those with limited mobility.
- **Voice Input**: Allows users to input text using their voice, providing another accessible input option.
- **Customizable Interface**: Includes options for high contrast and dark mode to accommodate different visual preferences and needs.
- **Customizable Vocabulary**: Allows caregivers and users to customize the vocabulary and phrases used by the NLP model to better suit individual needs.
- **Cross-Platform Compatibility**: Built with web technologies to ensure compatibility across different devices and operating systems.
- **Secure and Private**: Ensures user data and interactions are secure and private, adhering to best practices in data security.

## Application System Design Diagram

![](docs/app_system_design.png)

## Deployment

The project is deployed and can be accessed at the following links:

- [Frontend User Interface](https://keyboard.neetbyte.fun)
- [Backend API Docs](https://keyboardapi.neetbyte.fun/docs)

_Note: Since the applications are hosted on one of your group member's Linux VPS, you might experience increased latency with the Whisper CPP model, as it provides inference through CPU_

We recommend cloning and running the project components locally in a build mode for the optimal experience.

## Tech Stack

The project is built using the following technologies:

- **Frontend**: JavaScript, ReactJS, TailwindCSS, Vite
- **Backend**: Python, FastAPI,
- **Machine Learning**: Whisper CPP model from HuggingFace and WebGazer.js
- **Third-party LLM API**: Gemini 2.5 Pro
- **Other**: Docker for containerization of application components

## Setup Instructions

### Prerequisites

#### Software

- Option 1: Docker and Docker Compose installed to run components in isolated container environment
- Option 2: Node, NPM, Python 3.11+, PIP, FFMPEG installed on machine

#### Google Gemini LLM API key

- You can log into Google AI Studio with your account, and gneerate a free API key here: https://aistudio.google.com/app/apikey

### Steps

1. Clone the repository:

   ```bash
   git clone https://github.com/sfu-cmpt340/2025_1_project_18.git
   cd 2025_1_project_18
   ```

2. Create two `.env` files in `/frontend` and `/backend` folders, relative to the root and follow the `template.env` key=value pairs:

   ```bash
   cd frontend
   touch .env
   cd ../backend
   touch .env
   ```

   ```env
   # backend values:
   GOOGLE_GENAI_API_KEY=your-gemini-api-key
   MODE=dev/production
   PORT=integer-port-value-free-on-machine
   FRONTEND_APP_URL=url-with-http-protocol
   WHISPER_MAXIMUM_THREADS_USAGE=integer-for-thread-usage
   WHISPER_MODEL_NAME=file-name-pretrained-weights-folder
   ```

   ```env
   # frontend values
   VITE_BACKEND_API_BASE_URL=url-with-http-protocol
   ```

3. Run the setup script:
   ```bash
   chmod +x setup.sh
   ./setup.sh
   ```

### What the Setup Script Does:

- **Frontend Setup**:

  - Navigates to the `frontend` directory.
  - Installs the necessary frontend dependencies using `npm install`.

- **Backend Setup**:

  - Navigates to the `backend` directory.
  - Creates a Python virtual environment.
  - Activates the virtual environment.
  - Installs the `whisper-cpp-python` package with specific build options.
  - Installs other backend dependencies from the `requirements.txt` with `pip install -r requirements.txt`.
  - Deactivates the virtual environment.

- **Model Download**:

  - Downloads the specified Whisper model from HuggingFace and saves it in the `backend/pretrained_weights` directory.

- **Note**:
  - If you don't want to use Docker, you can naviage to the respective directories for each component for the project, and follow the previous commands on each section

## Usage

To run the project, you can use Docker Compose:

1. At the root level of the project, run:

   ```bash
   docker compose up
   ```

2. To stop the project, run:
   ```bash
   docker compose down
   ```

## Contributing

We welcome contributions from the community. If you would like to contribute, please follow these steps:

1. Fork the repository.
2. Create a new branch (`git checkout -b feature-branch`).
3. Make your changes and commit them (`git commit -am 'Add new feature'`).
4. Push to the branch (`git push origin feature-branch`).
5. Create a new Pull Request.

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for more information.

## References:

- [Whisper CPP Python binding](https://github.com/carloscdias/whisper-cpp-python)
- [Hugging face models for Whisper CPP](https://huggingface.co/ggerganov/whisper.cpp)
- [FFMPEG Audio Resampling Docs](https://ffmpeg.org/ffmpeg-resampler.html)
- [Librosa Scientific Audio Processing Docs](https://librosa.org/doc/latest/index.html)
- [Text Streaming Article over FastAPI endpoint](https://medium.com/@ab.hassanein/streaming-responses-in-fastapi-d6a3397a4b7b)
- [MediaRecorder class MDN official docs](https://developer.mozilla.org/en-US/docs/Web/API/MediaRecorder)
- [SpeechRecognition class MDC official docs](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition)
- [WebGazerJS library](https://webgazer.cs.brown.edu/)
- [Google Gemini API Text Generation Docs](https://ai.google.dev/gemini-api/docs/text-generation)
- [TextBlob NLP Library Docs](https://textblob.readthedocs.io/en/dev/)
- [Common Medical words dataset from Kaggle](https://www.kaggle.com/datasets/raunakpandey030/common-medical-words)
- [Top 10,000 Most Common words dataset sourced from Google](https://github.com/first20hours/google-10000-english/blob/master/google-10000-english.txt)
- [Software to create system design application diagram](https://www.eraser.io/)
