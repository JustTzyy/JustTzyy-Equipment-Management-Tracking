# ─── Stage 1: Build ───────────────────────────────────────────────────────────
FROM mcr.microsoft.com/dotnet/sdk:9.0 AS build
WORKDIR /app

# Copy solution/project files and restore dependencies first (layer caching)
COPY *.sln ./
COPY src/*.csproj ./src/
RUN dotnet restore ./src/*.csproj

# Copy the rest of the source and publish
COPY src/ ./src/
RUN dotnet publish ./src/*.csproj \
    --configuration Release \
    --no-restore \
    --output /app/publish

# ─── Stage 2: Runtime ─────────────────────────────────────────────────────────
FROM mcr.microsoft.com/dotnet/aspnet:9.0 AS runtime
WORKDIR /app

# Create a non-root user for security
RUN addgroup --system appgroup && adduser --system --ingroup appgroup appuser
USER appuser

# Copy published output from build stage
COPY --from=build /app/publish .

# ASP.NET default port
EXPOSE 8080

ENTRYPOINT ["dotnet", "JustTzyy.EMT.dll"]