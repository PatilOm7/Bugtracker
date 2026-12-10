package com.om.bugtrackr.service;

import com.om.bugtrackr.model.Bug;
import com.om.bugtrackr.repository.BugRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class BugService {

    @Autowired
    private BugRepository bugRepository;

    public List<Bug> getAllBugs() {
        return bugRepository.findAll();
    }

    public Bug getBugById(Long id) {
        return bugRepository.findById(id).orElse(null);
    }

    public Bug createBug(Bug bug) {
        return bugRepository.save(bug);
    }

    public Bug updateBug(Long id, Bug updatedBug) {
        Bug existingBug = bugRepository.findById(id).orElse(null);
        if (existingBug != null) {
            existingBug.setTitle(updatedBug.getTitle());
            existingBug.setDescription(updatedBug.getDescription());
            existingBug.setPriority(updatedBug.getPriority());
            existingBug.setStatus(updatedBug.getStatus());
            return bugRepository.save(existingBug);
        }
        return null;
    }

    public void deleteBug(Long id) {
        bugRepository.deleteById(id);
    }
}