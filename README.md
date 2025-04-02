# Assistive Keyboard for Communication Disabilities

An assistive keyboard for patients with communication disabilities, built with an NLP interface for common language interactions.

## Table of Contents
- [Project Overview](#project-overview)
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

## Deployment

The project is deployed and can be accessed at the following link:
[Deployment Link](#)

## Tech Stack

The project is built using the following technologies:
- **Frontend**: ReactJS, TailwindCSS, Vite
- **Backend**: FastAPI
- **Machine Learning**: Whisper model from HuggingFace
- **Gaze Tracking**: WebGazer
- **Other**: Dockerfile for containerization
- **API**: Gemini 2.5 Pro

## Setup Instructions

### Prerequisites

- Docker and Docker Compose installed
- Gemini API key

### Steps

1. Clone the repository:
    ```bash
    git clone https://github.com/sfu-cmpt340/2025_1_project_18.git
    cd 2025_1_project_18
    ```

2. Create a `.env` file at the root level and add your Gemini API key:
    ```env
    GEMINI_API_KEY=your_gemini_api_key_here
    ```

3. Run the setup script:
    ```bash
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
  - Installs other backend dependencies from the `requirements.txt`.
  - Deactivates the virtual environment.

- **Model Download**:
  - Downloads the specified Whisper model from HuggingFace and saves it in the `pretrained_weights` directory.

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
