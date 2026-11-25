FROM maven:3.9.9-eclipse-temurin-17 AS build

WORKDIR /workspace

COPY backend/pom.xml backend/pom.xml
COPY backend/mvnw backend/mvnw
COPY backend/.mvn backend/.mvn
RUN chmod +x backend/mvnw \
    && cd backend \
    && ./mvnw -q -DskipTests dependency:go-offline

COPY backend/src backend/src
COPY frontend frontend
RUN cd backend \
    && ./mvnw -q -DskipTests package

FROM eclipse-temurin:17-jre

WORKDIR /app
COPY --from=build /workspace/backend/target/lululemon-clone-1.0.0.jar /app/app.jar

RUN mkdir -p /var/data
EXPOSE 8080

ENTRYPOINT ["sh", "-c", "exec java ${JAVA_OPTS:-} -jar /app/app.jar"]
