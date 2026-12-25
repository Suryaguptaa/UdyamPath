package com.udyampath.explorer.service;

import com.udyampath.explorer.dto.PathwayRequestDto;
import com.udyampath.explorer.dto.PathwayResponseDto;
import com.udyampath.explorer.entity.Pathway;
import com.udyampath.explorer.repository.PathwayRepository;
import org.springframework.stereotype.Service;
import java.util.List;
import com.udyampath.explorer.exception.PathwayNotFoundException;

@Service
public class PathwayService {

    private final PathwayRepository pathwayRepository;

    public PathwayService(PathwayRepository pathwayRepository) {
        this.pathwayRepository = pathwayRepository;
    }

    //create pathways
    public PathwayResponseDto createPathway(PathwayRequestDto request) {

        Pathway pathway = new Pathway();

        pathway.setTitle(request.getTitle());
        pathway.setSector(request.getSector());
        pathway.setSkill(request.getSkill());
        pathway.setProduct(request.getProduct());
        pathway.setMachinery(request.getMachinery());
        pathway.setCost(request.getCost());
        pathway.setQuality(request.getQuality());
        pathway.setMarket(request.getMarket());
        pathway.setEnterprise(request.getEnterprise());

        Pathway savedPathway = pathwayRepository.save(pathway);

        return convertToDto(savedPathway);
    }

    private PathwayResponseDto convertToDto(Pathway pathway) {

        return new PathwayResponseDto(
                pathway.getId(),
                pathway.getTitle(),
                pathway.getSector(),
                pathway.getSkill(),
                pathway.getProduct(),
                pathway.getMachinery(),
                pathway.getCost(),
                pathway.getQuality(),
                pathway.getMarket(),
                pathway.getEnterprise()
        );
    }

    //Retrieve Pathways
    public List<PathwayResponseDto> getAllPathways() {

        return pathwayRepository.findAll()
                .stream()
                .map(this::convertToDto)
                .toList();
    }

    public PathwayResponseDto getPathwayById(Long id) {

        Pathway pathway = pathwayRepository.findById(id)
                .orElseThrow(() -> new PathwayNotFoundException(
                        "Pathway not found with ID: " + id
                ));

        return convertToDto(pathway);
    }

    //update a pathway
    public PathwayResponseDto updatePathway(
            Long id, PathwayRequestDto request) {

        Pathway pathway = pathwayRepository.findById(id)
                .orElseThrow(() -> new PathwayNotFoundException(
                        "Pathway not found with ID: " + id
                ));

        pathway.setTitle(request.getTitle());
        pathway.setSector(request.getSector());
        pathway.setSkill(request.getSkill());
        pathway.setProduct(request.getProduct());
        pathway.setMachinery(request.getMachinery());
        pathway.setCost(request.getCost());
        pathway.setQuality(request.getQuality());
        pathway.setMarket(request.getMarket());
        pathway.setEnterprise(request.getEnterprise());

        Pathway updatedPathway = pathwayRepository.save(pathway);

        return convertToDto(updatedPathway);
    }

    //delete a pathway
    public void deletePathway(Long id) {

        Pathway pathway = pathwayRepository.findById(id)
                .orElseThrow(() -> new PathwayNotFoundException(
                        "Pathway not found with ID: " + id
                ));

        pathwayRepository.delete(pathway);
    }

    //searchPathways
    public List<PathwayResponseDto> searchPathways(String keyword) {

        return pathwayRepository
                .findBySkillContainingIgnoreCaseOrProductContainingIgnoreCaseOrSectorContainingIgnoreCase(
                        keyword, keyword, keyword
                )
                .stream()
                .map(this::convertToDto)
                .toList();
    }
}