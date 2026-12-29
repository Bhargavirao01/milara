FROM python:3.12-slim

WORKDIR /app

# Copy application files (zero external pip packages required)
COPY server.py ./
COPY public ./public
COPY data/seed.json ./data/seed.json

ENV HOST=0.0.0.0
ENV PORT=8080
ENV PUBLIC_DEMO_MODE=1
ENV GEMINI_MODEL=gemini-3.8-flash

EXPOSE 8080

CMD ["python3", "server.py"]
