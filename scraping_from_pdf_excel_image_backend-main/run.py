import uvicorn

if __name__ == "__main__":
    uvicorn.run(
        "api:app",
        host="0.0.0.0",
        port=8000,
        reload=True,  # Enable auto-reload during development
        limit_concurrency=100,  # Limit concurrent connections
        timeout_keep_alive=300, # Keep-alive timeout (5 minutes)
        limit_max_requests=104857600,  # 100MB max request size
        ws_ping_interval=20,    # WebSocket ping interval
        ws_ping_timeout=30,     # WebSocket ping timeout
        backlog=2048,          # Connection queue size
    ) 