package com.interview.platform.repository;

import com.interview.platform.model.Result;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface ResultRepository extends JpaRepository<Result, Long> {
    Optional<Result> findByInterview_InterviewId(Long interviewId);
    List<Result> findByInterview_User_UserId(Long userId);
    List<Result> findByInterview_User_UserIdOrderByInterview_InterviewDateDesc(Long userId);
}
