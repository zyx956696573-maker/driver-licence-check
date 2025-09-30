package com.example.serviceuniverse.model;

import java.util.Map;

public class ErrorEnvelope {

    public static class ErrorDetail {
        private String code;
        private String message;
        private Map<String, Object> details;

        public String getCode() { return code; }
        public void setCode(String code) { this.code = code; }

        public String getMessage() { return message; }
        public void setMessage(String message) { this.message = message; }

        public Map<String, Object> getDetails() { return details; }
        public void setDetails(Map<String, Object> details) { this.details = details; }
    }

    private ErrorDetail error;
    private String correlationId;

    public ErrorDetail getError() { return error; }
    public void setError(ErrorDetail error) { this.error = error; }

    public String getCorrelationId() { return correlationId; }
    public void setCorrelationId(String correlationId) { this.correlationId = correlationId; }
}