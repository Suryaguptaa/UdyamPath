package com.udyampath.explorer.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class PathwayResponseDto {

    private Long id;
    private String title;
    private String sector;
    private String skill;
    private String product;
    private String machinery;
    private String cost;
    private String quality;
    private String market;
    private String enterprise;
}