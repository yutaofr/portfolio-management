# PDF Import Workflow Technical Documentation

## Overview

The PDF Import Workflow employs a "Vision-to-Text" approach. It converts brokerage statement PDFs into images locally and sends them to a Multimodal LLM to extract transaction data in JSON format.

## Architecture

### 1. Data Extraction Flow

1.  **Frontend**: User uploads PDF to `src/app/import/page.tsx`.
2.  **API**: `POST /api/upload` receives the file.
3.  **Image Rendering**: `PdfService` utilizes `pdf-img-convert` (built on `pdfjs-dist` and `canvas`) serverside to render the first page of the PDF into a **PNG Image**.
4.  **LLM Call**: `LlmClient` sends the Image Base64 data to LM Studio:
    - **Endpoint**: `POST /v1/chat/completions`
    - **Model**: `zai-org/glm-4.6v-flash`
    - **Payload**: `{ type: "image_url", image_url: { url: "data:image/png;base64,..." } }`
5.  **Extraction**: The Vision Model analyzes the document image and returns a structured JSON object.

### 2. Persistence Flow

1.  **Review**: The user verifies the extracted data in the interactive form.
2.  **Save**: Validated data is sent to `POST /api/transactions`.
3.  **Idempotency**: The system rejects duplicates based on the `External Transaction ID`.

## Configuration

- **LM_STUDIO_URL**: Defaults to `http://host.docker.internal:1234/v1/chat/completions`.
- **Infrastructure**: Requires `libc6-compat`, `build-base`, `cairo`, `pango`, `libjpeg` in Docker for `canvas` support.

## Key Components

- `PdfService`: Handles PDF rendering.
- `LlmClient`: Connects to local LLM with Vision payloads.
