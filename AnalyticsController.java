package com.phishing.phishingbackend.controller;

import org.springframework.web.bind.annotation.*;
import org.springframework.beans.factory.annotation.Autowired;
import java.util.*;

import com.phishing.phishingbackend.repository.ScanRepository;

@RestController
@RequestMapping("/api")
@CrossOrigin

public class AnalyticsController {

    @Autowired
    private ScanRepository scanRepository;

    @GetMapping("/analytics")
    public Map<String, Object> getAnalytics(){

        Map<String, Object> data = new HashMap<>();

        data.put("safe", scanRepository.countByStatus("SAFE"));
        data.put("dangerous", scanRepository.countByStatus("DANGEROUS"));
        data.put("suspicious", scanRepository.countByStatus("SUSPICIOUS"));

        data.put("lowRisk", scanRepository.countLowRisk());
        data.put("mediumRisk", scanRepository.countMediumRisk());
        data.put("highRisk", scanRepository.countHighRisk());
        return data;
    }}
