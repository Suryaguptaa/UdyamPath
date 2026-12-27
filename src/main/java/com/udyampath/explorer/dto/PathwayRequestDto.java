package com.udyampath.explorer.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class PathwayRequestDto {

    @NotBlank(message = "Title is required")
    private String title;

    @NotBlank(message = "Sector is required")
    private String sector;

    @NotBlank(message = "Skill is required")
    private String skill;

    @NotBlank(message = "Product is required")
    private String product;

    @NotBlank(message = "Machinery is required")
    private String machinery;

    @NotBlank(message = "Cost is required")
    private String cost;

    @NotBlank(message = "Quality is required")
    private String quality;

    @NotBlank(message = "Market is required")
    private String market;

    @NotBlank(message = "Enterprise is required")
    private String enterprise;
}