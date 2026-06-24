package com.interview.platform.service;

import com.interview.platform.model.Question;
import com.interview.platform.repository.QuestionRepository;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class QuestionService {

    @Autowired
    private QuestionRepository questionRepository;

    @PostConstruct
    public void seedQuestions() {
        if (questionRepository.count() == 0) {
            List<Question> defaultQuestions = new ArrayList<>();

            // Technical Interview Questions
            defaultQuestions.add(new Question(null, "Java", "Medium", 
                "Explain the key concepts of Object-Oriented Programming (OOP) in Java.", 
                "Encapsulation,Inheritance,Polymorphism,Abstraction,Class,Object"));
            
            defaultQuestions.add(new Question(null, "Java", "Medium", 
                "What is Garbage Collection in Java, and how does it work?", 
                "Garbage Collection,JVM,Memory Management,Heap,System.gc,Finalize"));

            defaultQuestions.add(new Question(null, "Python", "Easy", 
                "What is the difference between a List and a Tuple in Python?", 
                "List,Tuple,Mutable,Immutable,Syntax,Performance"));

            defaultQuestions.add(new Question(null, "Python", "Medium", 
                "Explain the Global Interpreter Lock (GIL) in Python and its impact.", 
                "GIL,Global Interpreter Lock,Thread,Multithreading,CPU,Concurrency"));

            defaultQuestions.add(new Question(null, "DBMS", "Medium", 
                "Explain the ACID properties in a Database Management System.", 
                "ACID,Atomicity,Consistency,Isolation,Durability,Transaction"));

            defaultQuestions.add(new Question(null, "SQL", "Easy", 
                "What is the difference between INNER JOIN, LEFT JOIN, and RIGHT JOIN in SQL?", 
                "INNER JOIN,LEFT JOIN,RIGHT JOIN,Table,Match,Row"));

            defaultQuestions.add(new Question(null, "Operating Systems", "Hard", 
                "What is a deadlock in OS, and what are the Coffman conditions required for it to occur?", 
                "Deadlock,Mutual Exclusion,Hold and Wait,No Preemption,Circular Wait,Process"));

            defaultQuestions.add(new Question(null, "Computer Networks", "Medium", 
                "Explain the difference between TCP and UDP protocols.", 
                "TCP,UDP,Connection-oriented,Connectionless,Reliability,Speed,Header"));

            defaultQuestions.add(new Question(null, "Data Structures", "Medium", 
                "What is a binary search tree (BST) and what are its search, insertion, and deletion time complexities?", 
                "Binary Search Tree,BST,Complexity,O(log n),O(n),Node,Left,Right"));

            defaultQuestions.add(new Question(null, "Algorithms", "Hard", 
                "Explain how Merge Sort works and its time and space complexity.", 
                "Merge Sort,Divide and Conquer,Complexity,O(n log n),O(n),Recursion"));

            // HR Interview Questions
            defaultQuestions.add(new Question(null, "HR", "Easy", 
                "Tell me about yourself.", 
                "experience,background,skills,education,career,introduce"));

            defaultQuestions.add(new Question(null, "HR", "Easy", 
                "Why should we hire you for this role?", 
                "hire,fit,value,skills,contribution,problem solving"));

            defaultQuestions.add(new Question(null, "HR", "Easy", 
                "What are your strengths and weaknesses?", 
                "strength,weakness,improvement,learning,example,communication"));

            defaultQuestions.add(new Question(null, "HR", "Easy", 
                "Where do you see yourself in 5 years?", 
                "5 years,goals,growth,leadership,career path,future"));

            // 15 Additional Diverse Questions to prevent repetition
            defaultQuestions.add(new Question(null, "Java", "Medium", 
                "Explain the difference between final, finally, and finalize in Java.", 
                "final,finally,finalize,class,block,garbage collection"));

            defaultQuestions.add(new Question(null, "Java", "Medium", 
                "What are Java Streams, and how do you filter and map a list of strings using lambda expressions?", 
                "Stream,filter,map,lambda,functional,pipeline,collect"));

            defaultQuestions.add(new Question(null, "Python", "Medium", 
                "Explain the differences between multiprocessing and multithreading in Python, especially regarding CPU-bound vs IO-bound tasks.", 
                "multiprocessing,multithreading,GIL,CPU-bound,IO-bound,thread,process"));

            defaultQuestions.add(new Question(null, "DBMS", "Hard", 
                "What is database normalization, and explain the differences between First (1NF), Second (2NF), and Third (3NF) Normal Forms.", 
                "normalization,redundancy,dependency,1NF,2NF,3NF,key"));

            defaultQuestions.add(new Question(null, "SQL", "Medium", 
                "What is an index in SQL? Explain how a B-Tree index speeds up select queries and its impact on write operations.", 
                "index,B-Tree,select,write,insert,update,performance"));

            defaultQuestions.add(new Question(null, "Operating Systems", "Medium", 
                "Explain the difference between paging and segmentation in memory management.", 
                "paging,segmentation,memory,fragmentation,page table,virtual"));

            defaultQuestions.add(new Question(null, "Computer Networks", "Hard", 
                "What happens when you type a URL like 'https://google.com' in your browser and press Enter? Detail the network steps.", 
                "DNS,TCP,HTTP,handshake,IP,browser,server,GET"));

            defaultQuestions.add(new Question(null, "Data Structures", "Hard", 
                "What is a hash collision, and explain two common strategies to resolve it in a hash table.", 
                "collision,hash table,chaining,open addressing,probing"));

            defaultQuestions.add(new Question(null, "Algorithms", "Medium", 
                "Explain how Binary Search works and its time complexity compared to linear search.", 
                "Binary Search,complexity,O(log n),O(n),sorted,search"));

            defaultQuestions.add(new Question(null, "DevOps", "Medium", 
                "What is Docker, and how does a container differ from a virtual machine?", 
                "Docker,container,virtual machine,hypervisor,kernel,isolation"));

            defaultQuestions.add(new Question(null, "DevOps", "Medium", 
                "What is a CI/CD pipeline, and what are the roles of continuous integration and continuous delivery?", 
                "CI/CD,pipeline,integration,delivery,automation,deploy,build"));

            defaultQuestions.add(new Question(null, "HR", "Easy", 
                "Describe a challenge you faced during a team project and how you resolved it.", 
                "challenge,team,communication,resolution,conflict,problem"));

            defaultQuestions.add(new Question(null, "HR", "Easy", 
                "How do you prioritize your tasks when working on multiple projects with tight deadlines?", 
                "prioritize,deadlines,time management,planning,focus,tasks"));

            defaultQuestions.add(new Question(null, "HR", "Easy", 
                "What is your proudest technical achievement, and what did you learn from it?", 
                "achievement,project,learning,skills,coding,solution"));

            defaultQuestions.add(new Question(null, "HR", "Easy", 
                "Why do you want to work for our company specifically?", 
                "company,culture,mission,alignment,role,passion"));

            questionRepository.saveAll(defaultQuestions);
        }
    }

    public List<Question> getAllQuestions() {
        return questionRepository.findAll();
    }

    public List<Question> getAllQuestionsForUser(Long userId) {
        List<Question> list = new ArrayList<>();
        list.addAll(questionRepository.findByUserIdIsNull());
        if (userId != null) {
            list.addAll(questionRepository.findByUserId(userId));
        }
        return list;
    }

    public List<Question> getQuestionsByCategory(String category) {
        return questionRepository.findByCategory(category);
    }

    public List<Question> getQuestionsByCategoryForUser(String category, Long userId) {
        List<Question> list = new ArrayList<>();
        list.addAll(questionRepository.findByCategoryAndUserIdIsNull(category));
        if (userId != null) {
            list.addAll(questionRepository.findByCategoryAndUserId(category, userId));
        }
        return list;
    }

    public Question getQuestionById(Long questionId) {
        return questionRepository.findById(questionId)
                .orElseThrow(() -> new RuntimeException("Question not found"));
    }

    public Question saveQuestion(Question question) {
        return questionRepository.save(question);
    }

    public void deleteQuestion(Long questionId) {
        questionRepository.deleteById(questionId);
    }
}
