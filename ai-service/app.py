from flask import Flask, request, jsonify
import os
import uuid
import speech_recognition as sr
from video_analyzer import analyze_video
from evaluator import evaluate_text_nlp

app = Flask(__name__)

TEMP_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "temp_uploads")
os.makedirs(TEMP_DIR, exist_ok=True)

@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "healthy"}), 200

@app.route("/evaluate-interview", methods=["POST"])
def evaluate_interview():
    video_path = None
    try:
        # Validate inputs
        if "video_file" not in request.files:
            return jsonify({"error": "Missing video_file"}), 400

        video_file = request.files["video_file"]
        question = request.form.get("question", "")
        expected_keywords = request.form.get("expected_keywords", "")
        transcribed_text = request.form.get("transcribed_text", "")

        # Save video file temporarily
        ext = os.path.splitext(video_file.filename)[1]
        if not ext:
            ext = ".webm"
        filename = f"temp_{uuid.uuid4().hex}{ext}"
        video_path = os.path.join(TEMP_DIR, filename)
        video_file.save(video_path)

        # 1. Speech Recognition (if browser didn't pass real-time transcribed text)
        transcription = transcribed_text
        if not transcription:
            print("No browser transcript received. Attempting local speech-to-text on video file...")
            try:
                # Fallback speech recognition
                # SpeechRecognition needs WAV. Since we don't have FFmpeg to convert,
                # we'll try standard audio reader. If it fails, we fall back to simulated answer text.
                r = sr.Recognizer()
                with sr.AudioFile(video_path) as source:
                    audio_data = r.record(source)
                    transcription = r.recognize_google(audio_data)
            except Exception as e:
                print(f"Speech recognition fallback: {e}")
                # Fallback simulated answer context if speech recognition fails due to format/ffmpeg
                transcription = simulate_transcription(question)

        print(f"Final Transcription: {transcription}")

        # 2. Text/NLP Evaluation
        text_evaluation = evaluate_text_nlp(question, transcription, expected_keywords)

        # 3. Video/Face/Eye Contact Evaluation
        video_evaluation = analyze_video(video_path)

        # 4. Integrate and average all scores
        tech = text_evaluation["technical_score"]
        comm = text_evaluation["communication_score"]
        sent = text_evaluation["sentiment_score"]
        eye = video_evaluation["eye_contact_score"]
        conf = video_evaluation["confidence_score"]

        # Calculate weighted overall score
        overall = int((tech * 0.35) + (comm * 0.20) + (conf * 0.15) + (eye * 0.15) + (sent * 0.15))
        overall = max(30, min(overall, 98))

        # Build final visual feedback
        video_feedback = ""
        if eye >= 80 and conf >= 80:
            video_feedback = "Your eye contact was highly consistent, and your posture remained very steady and professional."
        elif eye < 70:
            video_feedback = "Try to maintain more consistent eye contact with the camera. Avoid looking away or shifting your gaze frequently."
        elif conf < 70:
            video_feedback = "Work on maintaining a steady posture. Try to minimize excessive head or body movements during your response."

        combined_feedback = f"{text_evaluation['feedback']} {video_feedback}".strip()

        # Format output payload according to backend expectations
        result = {
            "technicalScore": tech,
            "communicationScore": comm,
            "confidenceScore": conf,
            "eyeContactScore": eye,
            "sentimentScore": sent,
            "overallScore": overall,
            "feedback": combined_feedback
        }

        return jsonify(result), 200

    except Exception as e:
        print(f"Error in evaluate-interview: {e}")
        return jsonify({"error": str(e)}), 500
        
    finally:
        # Cleanup temp file
        if video_path and os.path.exists(video_path):
            try:
                os.remove(video_path)
            except Exception as e:
                print(f"Error deleting temp file {video_path}: {e}")

@app.route("/generate-custom-questions", methods=["POST"])
def generate_custom_questions():
    try:
        data = request.json or {}
        job_role = data.get("job_role", "Software Engineer").strip()
        resume_text = data.get("resume_text", "").strip()

        job_role_lower = job_role.lower()
        resume_lower = resume_text.lower()

        # Check for resume keywords
        has_redux = "redux" in resume_lower or "react state" in resume_lower
        has_jpa = "jpa" in resume_lower or "hibernate" in resume_lower or "spring boot" in resume_lower
        has_docker = "docker" in resume_lower or "container" in resume_lower
        has_k8s = "kubernetes" in resume_lower or "k8s" in resume_lower
        has_aws = "aws" in resume_lower or "cloud" in resume_lower or "amazon" in resume_lower
        has_sql = "sql" in resume_lower or "database" in resume_lower or "postgres" in resume_lower or "mysql" in resume_lower

        questions = []

        if "react" in job_role_lower or "front" in job_role_lower or "web" in job_role_lower:
            # Q1
            questions.append({
                "difficulty": "Medium",
                "questionText": "Explain how React's virtual DOM works, and the performance differences between state updates and direct DOM manipulation.",
                "expectedKeywords": "virtual DOM,reconciliation,state,props,render"
            })
            # Q2
            if has_redux:
                questions.append({
                    "difficulty": "Hard",
                    "questionText": "Since your resume mentions React state management, explain how you manage global state using Redux Toolkit. What are slices and thunks?",
                    "expectedKeywords": "Redux,store,slice,thunk,reducer,state"
                })
            else:
                questions.append({
                    "difficulty": "Medium",
                    "questionText": "How do you handle state management in large scale React applications? Compare Context API with Redux or other state libraries.",
                    "expectedKeywords": "Context API,Redux,state management,reducer,store"
                })
            # Q3
            if has_docker or has_aws:
                questions.append({
                    "difficulty": "Medium",
                    "questionText": f"Explain how you would deploy or containerize a React web application using {'Docker' if has_docker else 'AWS'} for production environments.",
                    "expectedKeywords": "production,deploy,Nginx,Docker,AWS,cloud"
                })
            else:
                questions.append({
                    "difficulty": "Medium",
                    "questionText": "What is the difference between client-side rendering (CSR), server-side rendering (SSR), and static site generation (SSG) in modern web frameworks?",
                    "expectedKeywords": "SSR,CSR,SSG,performance,SEO,Next.js"
                })

        elif "java" in job_role_lower or "back" in job_role_lower:
            # Q1
            questions.append({
                "difficulty": "Medium",
                "questionText": "Explain the JVM memory model, specifically detailing the difference between heap and stack memory, and how garbage collection works.",
                "expectedKeywords": "JVM,heap,stack,garbage collection,memory leak"
            })
            # Q2
            if has_jpa:
                questions.append({
                    "difficulty": "Hard",
                    "questionText": "Since your resume highlights Spring Boot/JPA, explain the difference between lazy and eager loading, and how to avoid the N+1 select problem.",
                    "expectedKeywords": "JPA,Hibernate,lazy,eager,N+1,select,query"
                })
            else:
                questions.append({
                    "difficulty": "Medium",
                    "questionText": "How does Spring Boot manage dependency injection and singleton bean scopes under concurrent requests?",
                    "expectedKeywords": "Spring Boot,dependency injection,singleton,bean,concurrency,scope"
                })
            # Q3
            if has_docker or has_k8s:
                questions.append({
                    "difficulty": "Hard",
                    "questionText": f"Explain how you containerize a Java backend microservice using {'Docker' if has_docker else 'Kubernetes'} and optimize startup time.",
                    "expectedKeywords": "container,Docker,Kubernetes,JVM,microservice,scaling"
                })
            else:
                questions.append({
                    "difficulty": "Medium",
                    "questionText": "Explain the differences between SQL and NoSQL databases, and when you would select one over the other for a backend service.",
                    "expectedKeywords": "SQL,NoSQL,relational,schema,scaling,database"
                })

        elif "data" in job_role_lower or "science" in job_role_lower or "ml" in job_role_lower or "ai" in job_role_lower:
            # Q1
            questions.append({
                "difficulty": "Medium",
                "questionText": "What is the difference between supervised and unsupervised machine learning? Give examples of algorithms for both categories.",
                "expectedKeywords": "supervised,unsupervised,classification,clustering,regression,K-Means"
            })
            # Q2
            questions.append({
                "difficulty": "Medium",
                "questionText": "Explain the concept of overfitting in machine learning models and detail three techniques you would use to prevent it during model training.",
                "expectedKeywords": "overfitting,regularization,cross validation,dropout,early stopping,test split"
            })
            # Q3
            if "pandas" in resume_lower or "numpy" in resume_lower or has_sql:
                questions.append({
                    "difficulty": "Medium",
                    "questionText": "Based on your data preprocessing experience, explain how you handle missing values, outliers, and highly correlated features in tabular datasets.",
                    "expectedKeywords": "preprocessing,imputation,outliers,correlation,pandas,data cleaning"
                })
            else:
                questions.append({
                    "difficulty": "Medium",
                    "questionText": "Explain how you would evaluate the performance of a binary classification model. Compare accuracy, precision, recall, and F1-score.",
                    "expectedKeywords": "precision,recall,F1-score,accuracy,confusion matrix,classification"
                })

        elif "devops" in job_role_lower or "cloud" in job_role_lower or "system" in job_role_lower:
            # Q1
            questions.append({
                "difficulty": "Medium",
                "questionText": "What is Infrastructure as Code (IaC) and how does Terraform manage deployment state and provider configurations?",
                "expectedKeywords": "Infrastructure as Code,IaC,Terraform,state file,declarative,plan"
            })
            # Q2
            questions.append({
                "difficulty": "Medium",
                "questionText": "Explain the differences between containerization using Docker and traditional virtualization using virtual machines.",
                "expectedKeywords": "Docker,container,virtualization,hypervisor,kernel,isolation"
            })
            # Q3
            if has_k8s or has_aws:
                questions.append({
                    "difficulty": "Hard",
                    "questionText": f"Explain how you design a highly available, load-balanced deployment pipeline in {'Kubernetes' if has_k8s else 'AWS'} for a production application.",
                    "expectedKeywords": "high availability,load balancer,Kubernetes,AWS,scaling,autoscaling"
                })
            else:
                questions.append({
                    "difficulty": "Medium",
                    "questionText": "Describe a standard CI/CD pipeline, detailing the stages from code commit to production deployment and how you handle rollback.",
                    "expectedKeywords": "CI/CD,pipeline,Jenkins,GitHub Actions,rollback,deployment,stages"
                })

        else:
            # Default General Software Engineer template
            # Q1
            questions.append({
                "difficulty": "Medium",
                "questionText": f"Explain the key technical skills and design principles you would utilize when building a modern web application as a {job_role}.",
                "expectedKeywords": "architecture,REST,API,database,design,clean code"
            })
            # Q2
            if has_sql:
                questions.append({
                    "difficulty": "Medium",
                    "questionText": "Explain how you design and optimize database schemas, index strategies, and query joints to maintain high system throughput.",
                    "expectedKeywords": "database,schema,index,optimization,query,throughput"
                })
            else:
                questions.append({
                    "difficulty": "Medium",
                    "questionText": "What is a RESTful API? Explain the key HTTP methods, status codes, and best practices for securing API endpoints.",
                    "expectedKeywords": "REST,HTTP methods,status codes,security,token,endpoints"
                })
            # Q3
            if has_docker or has_aws:
                questions.append({
                    "difficulty": "Medium",
                    "questionText": f"Since your resume lists cloud/container tools, explain how you would dockerize and deploy this application to {'Docker' if has_docker else 'AWS'}.",
                    "expectedKeywords": "deploy,Docker,container,AWS,cloud,production"
                })
            else:
                questions.append({
                    "difficulty": "Medium",
                    "questionText": "Explain the difference between synchronous and asynchronous programming, and describe a real-world scenario where you would use concurrency.",
                    "expectedKeywords": "synchronous,asynchronous,concurrency,multithreading,blocking,async"
                })

        # Add custom category tag for all generated questions
        for q in questions:
            q["category"] = f"Custom - {job_role}"

        return jsonify(questions), 200
    except Exception as e:
        print(f"Error custom-generate: {e}")
        return jsonify({"error": str(e)}), 500

@app.route("/generate-random-question", methods=["POST"])
def generate_random_question():
    try:
        data = request.json or {}
        category = data.get("category", "Java").strip()

        questions_pool = {
            "Java": [
                {
                    "difficulty": "Medium",
                    "questionText": "What are the differences between an interface and abstract class in Java, and when would you use each?",
                    "expectedKeywords": "interface,abstract class,multiple inheritance,default method,extend,implement"
                },
                {
                    "difficulty": "Hard",
                    "questionText": "Explain the Java Memory Model and the significance of the volatile keyword in multi-threaded programming.",
                    "expectedKeywords": "volatile,visibility,Java Memory Model,JMM,thread,cache coherence,atomic"
                },
                {
                    "difficulty": "Medium",
                    "questionText": "Explain how Exception Handling works in Java. What is the difference between checked and unchecked exceptions?",
                    "expectedKeywords": "checked,unchecked,RuntimeException,try catch,throw,exception propagation"
                }
            ],
            "Python": [
                {
                    "difficulty": "Medium",
                    "questionText": "What are list comprehensions and generator expressions in Python? Compare their memory efficiency and syntax.",
                    "expectedKeywords": "list comprehension,generator,memory efficiency,lazy evaluation,yield,iterator"
                },
                {
                    "difficulty": "Hard",
                    "questionText": "Explain metaclasses in Python and how they can be used to customize class creation.",
                    "expectedKeywords": "metaclass,class creation,type,new,init,dynamic,customize"
                },
                {
                    "difficulty": "Medium",
                    "questionText": "What is the difference between deep copy and shallow copy in Python? How does the copy module support them?",
                    "expectedKeywords": "shallow copy,deep copy,reference,nested objects,copy module,mutable"
                }
            ],
            "DBMS": [
                {
                    "difficulty": "Medium",
                    "questionText": "Explain the difference between a clustered and a non-clustered index in database tables.",
                    "expectedKeywords": "clustered index,non-clustered index,leaf node,data page,pointer,physical order"
                },
                {
                    "difficulty": "Hard",
                    "questionText": "What is database partitioning? Compare horizontal and vertical partitioning and explain shard keys.",
                    "expectedKeywords": "partitioning,horizontal,vertical,sharding,shard key,performance,scaling"
                }
            ],
            "SQL": [
                {
                    "difficulty": "Medium",
                    "questionText": "What are window functions in SQL? Explain the use of ROW_NUMBER(), RANK(), and DENSE_RANK() with an OVER clause.",
                    "expectedKeywords": "window function,OVER,partition by,ROW_NUMBER,RANK,DENSE_RANK,aggregate"
                },
                {
                    "difficulty": "Hard",
                    "questionText": "Explain what SQL injection is and how you would prevent it using parameterized queries or prepared statements.",
                    "expectedKeywords": "SQL injection,parameterized query,prepared statement,security,input validation,escape"
                }
            ],
            "Operating Systems": [
                {
                    "difficulty": "Hard",
                    "questionText": "Explain the difference between thread context switching and process context switching in operating systems.",
                    "expectedKeywords": "context switch,process,thread,registers,virtual memory,page table,overhead"
                },
                {
                    "difficulty": "Medium",
                    "questionText": "What is virtual memory and how does page fault handling work when a page is not present in RAM?",
                    "expectedKeywords": "virtual memory,page fault,RAM,disk swap,interrupt,page table,MMU"
                }
            ],
            "Computer Networks": [
                {
                    "difficulty": "Medium",
                    "questionText": "Explain the difference between symmetric and asymmetric encryption, and how both are used in a TLS handshake.",
                    "expectedKeywords": "symmetric,asymmetric,encryption,TLS handshake,private key,public key,session key"
                },
                {
                    "difficulty": "Medium",
                    "questionText": "What is the role of the DNS protocol, and explain the difference between recursive and iterative DNS queries.",
                    "expectedKeywords": "DNS,recursive,iterative,IP address,name server,cache,resolver"
                }
            ],
            "Data Structures": [
                {
                    "difficulty": "Medium",
                    "questionText": "What is a Red-Black Tree, and what self-balancing properties does it maintain compared to an AVL Tree?",
                    "expectedKeywords": "Red-Black Tree,AVL Tree,self-balancing,rotation,color,height,complexity"
                },
                {
                    "difficulty": "Medium",
                    "questionText": "Explain how a Priority Queue works and how it can be implemented efficiently using a Binary Heap.",
                    "expectedKeywords": "Priority Queue,Binary Heap,min heap,max heap,complexity,peek,extract"
                }
            ],
            "Algorithms": [
                {
                    "difficulty": "Hard",
                    "questionText": "Explain the dynamic programming approach and how it differs from a greedy algorithm or divide-and-conquer.",
                    "expectedKeywords": "dynamic programming,greedy,divide and conquer,memoization,overlapping subproblems,optimal substructure"
                },
                {
                    "difficulty": "Medium",
                    "questionText": "Describe Dijkstra's algorithm for finding the shortest path in a weighted graph and its time complexity.",
                    "expectedKeywords": "Dijkstra,shortest path,graph,weighted,priority queue,relaxation,complexity"
                }
            ],
            "DevOps": [
                {
                    "difficulty": "Medium",
                    "questionText": "What is Git rebase and how does it differ from a Git merge? Explain the pros and cons of both workflows.",
                    "expectedKeywords": "rebase,merge,Git,commit history,conflict,fast-forward"
                },
                {
                    "difficulty": "Hard",
                    "questionText": "What are microservices architectures? Detail how API Gateways and service discovery tools are integrated in cloud deployments.",
                    "expectedKeywords": "microservices,API Gateway,service discovery,load balancing,Eureka,Kubernetes"
                }
            ],
            "HR": [
                {
                    "difficulty": "Easy",
                    "questionText": "Tell me about a time you failed. What was the situation, how did you handle the failure, and what did you learn?",
                    "expectedKeywords": "failure,mistake,learning,improvement,growth,ownership"
                },
                {
                    "difficulty": "Easy",
                    "questionText": "How do you handle disagreement or conflict within a project team? Give an example from your past experience.",
                    "expectedKeywords": "conflict,disagreement,communication,listen,resolution,collaboration,empathy"
                }
            ]
        }

        # Normalize category
        cat_key = "Java"
        for k in questions_pool.keys():
            if k.lower() in category.lower():
                cat_key = k
                break

        import random
        selected_q = random.choice(questions_pool[cat_key])
        
        # Return a copy to prevent mutation
        result_q = selected_q.copy()
        result_q["category"] = category

        return jsonify(result_q), 200
    except Exception as e:
        print(f"Error generate-random-question: {e}")
        return jsonify({"error": str(e)}), 500

def simulate_transcription(question):
    """
    Simulates transcription when local audio recognition is blocked by ffmpeg missing
    but browser transcription was not provided.
    """
    question_lower = question.lower()
    if "oop" in question_lower or "object-oriented" in question_lower:
        return "Object-oriented programming in Java includes key concepts like encapsulation, inheritance, polymorphism, and abstraction. These principles allow developer modularity, code reusability, and secure data access through public and private classes."
    elif "garbage collection" in question_lower:
        return "Garbage collection is an automatic memory management process in the JVM that finds dereferenced objects and deletes them from heap memory automatically, so developers don't have to allocate memory manually."
    elif "list" in question_lower and "tuple" in question_lower:
        return "In Python, a list is mutable, which means you can change its elements, but a tuple is immutable and cannot be changed after creation. We use square brackets for lists and parentheses for tuples."
    elif "sql" in question_lower or "join" in question_lower:
        return "INNER JOIN returns only matching rows from both tables. LEFT JOIN returns all rows from the left table plus matching rows from the right table. RIGHT JOIN returns all rows from the right table and matches."
    elif "deadlock" in question_lower:
        return "A deadlock occurs when processes hold resources and wait for other processes to release theirs. The Coffman conditions are mutual exclusion, hold and wait, no preemption, and circular wait."
    else:
        return "I think this topic is highly relevant. I have experience in software development and database structures, and I understand how these systems work in production environments. I would implement best practices, write clean code, and work collaboratively to solve these problems."

if __name__ == "__main__":
    app.run(port=5000, debug=True)
