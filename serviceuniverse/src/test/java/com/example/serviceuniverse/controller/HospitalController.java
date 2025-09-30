package com.example.serviceuniverse.controller;

import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/hospitals")
public class HospitalController {

    @GetMapping
    public List<Map<String, String>> getHospitals() {
        List<Map<String, String>> hospitals = new ArrayList<>();

        Map<String, String> h1 = new HashMap<>();
        h1.put("id", "1");
        h1.put("name", "Wollongong Hospital");

        Map<String, String> h2 = new HashMap<>();
        h2.put("id", "2");
        h2.put("name", "Shellharbour Medical Centre");

        hospitals.add(h1);
        hospitals.add(h2);

        return hospitals;
    }
}