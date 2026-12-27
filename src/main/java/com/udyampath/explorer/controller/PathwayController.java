package com.udyampath.explorer.controller;

import com.udyampath.explorer.dto.PathwayRequestDto;
import com.udyampath.explorer.dto.PathwayResponseDto;
import com.udyampath.explorer.service.PathwayService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/pathways")
public class PathwayController {

    private final PathwayService pathwayService;

    public PathwayController(PathwayService pathwayService) {
        this.pathwayService = pathwayService;
    }

    //create pathway
    @PostMapping
    public ResponseEntity<PathwayResponseDto> createPathway(
            @Valid @RequestBody PathwayRequestDto request) {

        PathwayResponseDto response =
                pathwayService.createPathway(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    //retrieve pathways - all
    @GetMapping
    public ResponseEntity<List<PathwayResponseDto>> getAllPathways() {
        return ResponseEntity.ok(pathwayService.getAllPathways());
    }

    //retrieve a single pathway - by id
    @GetMapping("/{id}")
    public ResponseEntity<PathwayResponseDto> getPathwayById(
            @PathVariable Long id) {

        return ResponseEntity.ok(pathwayService.getPathwayById(id));
    }

    //update a pathway
    @PutMapping("/{id}")
    public ResponseEntity<PathwayResponseDto> updatePathway(
            @PathVariable Long id,
            @Valid @RequestBody PathwayRequestDto request) {

        return ResponseEntity.ok(
                pathwayService.updatePathway(id, request)
        );
    }

    //delete a pathway
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletePathway(
            @PathVariable Long id) {

        pathwayService.deletePathway(id);

        return ResponseEntity.noContent().build();
    }

    //search
    @GetMapping("/search")
    public ResponseEntity<List<PathwayResponseDto>> searchPathways(
            @RequestParam String keyword) {

        return ResponseEntity.ok(
                pathwayService.searchPathways(keyword)
        );
    }
}