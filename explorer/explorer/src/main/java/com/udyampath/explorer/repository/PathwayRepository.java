package com.udyampath.explorer.repository;

import com.udyampath.explorer.entity.Pathway;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface PathwayRepository extends JpaRepository<Pathway, Long> {

    List<Pathway> findBySkillContainingIgnoreCaseOrProductContainingIgnoreCaseOrSectorContainingIgnoreCase(
            String skill,
            String product,
            String sector
    );
}
