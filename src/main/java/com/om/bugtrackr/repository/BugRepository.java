package com.om.bugtrackr.repository;

import com.om.bugtrackr.model.Bug;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BugRepository extends JpaRepository<Bug, Long> {

}