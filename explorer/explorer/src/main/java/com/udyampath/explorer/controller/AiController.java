package com.udyampath.explorer.controller;

import com.udyampath.explorer.dto.AiRequestDto;
import com.udyampath.explorer.dto.AiResponseDto;
import com.udyampath.explorer.service.AiService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ai")
public class AiController {

    private final AiService aiService;

    public AiController(AiService aiService) {
        this.aiService = aiService;
    }

    @PostMapping("/ask")
    public ResponseEntity<AiResponseDto> askQuestion(
            @Valid @RequestBody AiRequestDto request) {

        return ResponseEntity.ok(
                aiService.askQuestion(request.getQuestion())
        );
    }
}