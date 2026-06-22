FROM python:3.11-slim

WORKDIR /app

# Install ping and nslookup for command injection demos
RUN apt-get update && apt-get install -y iputils-ping dnsutils && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY app.py .

RUN mkdir -p /app/uploads

EXPOSE 5000

CMD ["python", "app.py"]
