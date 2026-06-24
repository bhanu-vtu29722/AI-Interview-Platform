# Use Eclipse Temurin JRE base image for run stage
FROM eclipse-temurin:21-jre-jammy

WORKDIR /app

# Copy the built jar from target folder
COPY target/*.jar app.jar

# Expose port
EXPOSE 8080

# Run Spring Boot
ENTRYPOINT ["java", "-jar", "app.jar"]
