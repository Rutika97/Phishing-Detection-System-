package com.phishing.phishingbackend.controller;

import com.phishing.phishingbackend.model.ScanResult;
import com.phishing.phishingbackend.service.ScanService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class ScanController {

    private final ScanService scanService;

    public ScanController(ScanService scanService) {
        this.scanService = scanService;
    }

    // POST /api/scan
    // Body : plain text (URL or email)
    // Returns : { status, risk, message }
    @PostMapping(value = "/scan", consumes = "text/plain")
    public ScanResult scan(@RequestBody String input) {
        return scanService.scanInput(input);
    }
}