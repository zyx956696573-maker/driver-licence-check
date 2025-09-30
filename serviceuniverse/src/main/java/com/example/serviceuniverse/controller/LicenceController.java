package com.example.serviceuniverse.controller;

import com.example.serviceuniverse.exception.InvalidInputException;
import com.example.serviceuniverse.exception.UpstreamUnavailableException;
import com.example.serviceuniverse.model.HolderInfo;
import com.example.serviceuniverse.model.LicenceStatusRequest;
import com.example.serviceuniverse.model.LicenceStatusResponse;
import com.example.serviceuniverse.model.ErrorEnvelope;
import com.example.serviceuniverse.model.ErrorEnvelope.ErrorDetail;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/licences")
public class LicenceController {

    @PostMapping("/status")
    public ResponseEntity<?> status(@Valid @RequestBody LicenceStatusRequest req) {
        // Demo trigger: simulate upstream down
        if ("DOWN".equalsIgnoreCase(req.getLicenceNumber())) {
            throw new UpstreamUnavailableException("State registry service unavailable.");
        }

        // Simple input rule example
        if (!req.getLicenceNumber().matches("^[A-Z0-9]{5,}$")) {
            throw new InvalidInputException("licenceNumber must be alphanumeric, length >= 5");
        }

        // Simulate a match rule
        boolean matched = req.getLicenceNumber().startsWith("A")
                || req.getLicenceNumber().startsWith("1");

        if (matched) {
            LicenceStatusResponse resp = new LicenceStatusResponse();
            resp.setStatus("VALID");
            resp.setLicenceClass("C");
            resp.setExpiryDate(LocalDate.of(2027, 5, 31));
            resp.setIssueDate(LocalDate.of(2022, 6, 1));
            resp.setIssuingState(req.getIssuingState());

            HolderInfo holder = new HolderInfo();
            String initials = (req.getGivenName().substring(0,1) + " " + req.getFamilyName().substring(0,1)).toUpperCase();
            holder.setInitials(initials);
            holder.setYearOfBirth(req.getDateOfBirth().getYear());
            resp.setHolder(holder);

            return ResponseEntity.ok(resp);
        } else {
            ErrorDetail d = new ErrorDetail();
            d.setCode("NO_MATCH");
            d.setMessage("No licence matched the provided details.");
            Map<String, Object> details = new HashMap<>();
            details.put("issuingState", req.getIssuingState());
            d.setDetails(details);

            ErrorEnvelope env = new ErrorEnvelope();
            env.setError(d);
            env.setCorrelationId(UUID.randomUUID().toString());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(env);
        }
    }
}