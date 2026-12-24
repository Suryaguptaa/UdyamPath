package com.udyampath.explorer.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "pathways")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Pathway {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false)
    private String sector;

    @Column(columnDefinition = "TEXT")
    private String skill;

    @Column(columnDefinition = "TEXT")
    private String product;

    @Column(columnDefinition = "TEXT")
    private String machinery;

    @Column(columnDefinition = "TEXT")
    private String cost;

    @Column(columnDefinition = "TEXT")
    private String quality;

    @Column(columnDefinition = "TEXT")
    private String market;

    @Column(columnDefinition = "TEXT")
    private String enterprise;
}