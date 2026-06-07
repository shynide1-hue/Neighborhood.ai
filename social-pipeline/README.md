# Social Media Content Pipeline

An automated pipeline that generates high-quality social media content (captions + images) and schedules it via Buffer.

## Features
- **AI Content Generation**: Uses GPT-4o to generate engaging captions and DALL-E 3 prompts.
- **AI Image Generation**: Uses DALL-E 3 to create brand-consistent images.
- **Buffer Integration**: Automatically schedules posts for Instagram, Facebook, and LinkedIn.
- **CLI Interface**: Simple command-line interface for manual content generation.

## Setup
1. Navigate to the `social-pipeline` directory.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env` and fill in your credentials:
   ```bash
   cp .env.example .env
   ```

## Usage
Run the pipeline with business info and a theme:
```bash
node pipeline.js "Joe's Coffee Shop - local, friendly, organic beans" "Summer Refreshment Specials"
```

## How it works
1. **GPT-4o** takes the business info and theme to generate a caption and a prompt for DALL-E 3.
2. **DALL-E 3** generates an image based on the prompt.
3. The **Buffer API** receives the caption and image URL and schedules the post across all configured profiles.
