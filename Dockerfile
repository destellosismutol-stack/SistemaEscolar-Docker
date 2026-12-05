FROM eclipse-temurin:17-jdk AS builder
WORKDIR /app
COPY . .
RUN chmod +x mvnw && ./mvnw clean package -Dmaven.test.skip=true

FROM eclipse-temurin:17-jre
WORKDIR /app
ARG JAR_FILE=target/AppSesion04-0.0.1-SNAPSHOT.jar
COPY --from=builder /app/${JAR_FILE} sistemaescolar.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "sistemaescolar.jar"]