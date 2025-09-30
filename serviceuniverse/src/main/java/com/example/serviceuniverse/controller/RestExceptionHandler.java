package com.example.serviceuniverse.controller;

import com.example.serviceuniverse.exception.InvalidInputException;
import com.example.serviceuniverse.exception.UpstreamUnavailableException;
import com.example.serviceuniverse.model.ErrorEnvelope;
import com.example.serviceuniverse.model.ErrorEnvelope.ErrorDetail;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;

import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@ControllerAdvice
public class RestExceptionHandler {

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorEnvelope> handleValidation(MethodArgumentNotValidException ex) {
        Map<String, Object> details = new HashMap<>();
        for (FieldError fe : ex.getBindingResult().getFieldErrors()) {
            details.put(fe.getField(), fe.getDefaultMessage());
        }
        ErrorDetail d = new ErrorDetail();
        d.setCode("INVALID_INPUT");
        d.setMessage("Validation failed");
        d.setDetails(details);

        ErrorEnvelope env = new ErrorEnvelope();
        env.setError(d);
        env.setCorrelationId(UUID.randomUUID().toString());
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(env);
    }

    @ExceptionHandler(InvalidInputException.class)
    public ResponseEntity<ErrorEnvelope> handleInvalidInput(InvalidInputException ex) {
        ErrorDetail d = new ErrorDetail();
        d.setCode("INVALID_INPUT");
        d.setMessage(ex.getMessage());

        ErrorEnvelope env = new ErrorEnvelope();
        env.setError(d);
        env.setCorrelationId(UUID.randomUUID().toString());
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(env);
    }

    @ExceptionHandler(UpstreamUnavailableException.class)
    public ResponseEntity<ErrorEnvelope> handleUpstream(UpstreamUnavailableException ex) {
        ErrorDetail d = new ErrorDetail();
        d.setCode("UPSTREAM_UNAVAILABLE");
        d.setMessage(ex.getMessage());

        ErrorEnvelope env = new ErrorEnvelope();
        env.setError(d);
        env.setCorrelationId(UUID.randomUUID().toString());
        return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(env);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorEnvelope> handleAny(Exception ex) {
        ErrorDetail d = new ErrorDetail();
        d.setCode("INTERNAL_ERROR");
        d.setMessage("Unexpected error");

        ErrorEnvelope env = new ErrorEnvelope();
        env.setError(d);
        env.setCorrelationId(UUID.randomUUID().toString());
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(env);
    }
}