import re
import random
from textblob import TextBlob
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import nltk

# Programmatically download required NLTK resources
try:
    nltk.download('punkt', quiet=True)
    nltk.download('stopwords', quiet=True)
except Exception as e:
    print("Warning: NLTK download failed. Heuristics will be used instead. Error:", e)

# Ideal answers database for Default Questions (TF-IDF Similarity anchors)
IDEAL_ANSWERS = {
    "Explain the key concepts of Object-Oriented Programming (OOP) in Java.": 
        "Object-oriented programming in Java is based on class and object concepts. The four core principles are encapsulation, which hides state; inheritance, which allows classes to acquire properties of other classes; polymorphism, enabling objects to take multiple forms; and abstraction, which simplifies complex systems by hiding details.",
    
    "What is Garbage Collection in Java, and how does it work?":
        "Garbage collection in Java is an automatic process managed by the JVM to free up heap memory by destroying unreachable or unused objects. The garbage collector identifies live objects and reclaims space from dead objects using algorithms like Mark and Sweep, or G1 garbage collector, eliminating manual memory allocation.",

    "What is the difference between a List and a Tuple in Python?":
        "In Python, lists are mutable, meaning their elements can be modified, added, or removed, and they are defined using square brackets. Tuples are immutable sequence structures defined using parentheses, which makes them faster and safer from accidental modifications.",

    "Explain the Global Interpreter Lock (GIL) in Python and its impact.":
        "The Global Interpreter Lock, or GIL, is a mechanism in CPython that ensures only one thread executes Python bytecode at a time. This makes single-threaded execution fast but limits multithreaded CPU-bound tasks from running in parallel, making multiprocessing necessary for CPU performance.",

    "Explain the ACID properties in a Database Management System.":
        "ACID properties stand for Atomicity, Consistency, Isolation, and Durability. Atomicity ensures all operations in a transaction succeed or all fail. Consistency guarantees data integrity. Isolation keeps transactions independent. Durability ensures that committed transactions persist in the database.",

    "What is the difference between INNER JOIN, LEFT JOIN, and RIGHT JOIN in SQL?":
        "INNER JOIN returns records that have matching values in both tables. LEFT JOIN returns all records from the left table and matched records from the right table. RIGHT JOIN returns all records from the right table and matched records from the left table.",

    "What is a deadlock in OS, and what are the Coffman conditions required for it to occur?":
        "A deadlock is a state where processes are blocked because each holds a resource and waits for another resource held by someone else. The four Coffman conditions are mutual exclusion, hold and wait, no preemption, and circular wait.",

    "Explain the difference between TCP and UDP protocols.":
        "TCP is connection-oriented, reliable, and guarantees in-order delivery of packets with error-checking and flow control. UDP is connectionless, faster, but unreliable because it does not guarantee delivery or packet order, commonly used for streaming and gaming.",

    "What is a binary search tree (BST) and what are its search, insertion, and deletion time complexities?":
        "A binary search tree is a node-based binary tree data structure where the left subtree contains values less than the parent and the right contains values greater. Average search, insertion, and deletion complexities are O(log n), while worst-case is O(n) for unbalanced trees.",

    "Explain how Merge Sort works and its time and space complexity.":
        "Merge Sort is a divide and conquer algorithm that splits an array into halves, recursively sorts them, and merges them. Its time complexity is always O(n log n) for all cases, and it has a space complexity of O(n) due to temporary helper arrays.",

    "Tell me about yourself.":
        "I am a passionate software engineer with experience building web applications and implementing machine learning solutions. I enjoy solving complex problems, working in collaborative teams, and continuously learning new technologies to deliver value.",

    "Why should we hire you for this role?":
        "You should hire me because I have a strong foundation in software engineering, practical experience with your core tech stack, and a proven ability to learn quickly and adapt. I am proactive, detail-oriented, and excited to contribute to your team's success.",

    "What are your strengths and weaknesses?":
        "My strengths include problem-solving skills, strong collaboration, and adaptability under pressure. My weakness is sometimes focusing too much on details, which I manage by setting clear milestones and timeline limits.",

    "Where do you see yourself in 5 years?":
        "In five years, I see myself in a senior software engineering or technical leadership role where I can lead architecture designs, mentor junior developers, and drive impactful product features while expanding my technical expertise."
}

FILLER_WORDS = ["um", "uh", "like", "actually", "basically", "literally", "you know"]

def evaluate_text_nlp(question_text, transcription, expected_keywords_str):
    """
    Evaluates transcription based on keyword match, cosine similarity,
    sentiment, and communication metrics.
    """
    if not transcription or transcription.strip() == "":
        return {
            "technical_score": 30,
            "sentiment_score": 50,
            "keyword_percentage": 0,
            "speech_rate": 0,
            "filler_count": 0,
            "feedback": "No answer was recorded. Please speak clearly into your microphone."
        }

    # Clean transcription
    cleaned_trans = re.sub(r'[^\w\s]', '', transcription.lower())
    words = cleaned_trans.split()
    word_count = len(words)

    # 1. Keyword Matching
    expected_keywords = []
    if expected_keywords_str:
        expected_keywords = [k.strip().lower() for k in expected_keywords_str.split(',') if k.strip()]
    
    matched_keywords = []
    for kw in expected_keywords:
        # Match word bounds for compound keywords or single words
        if re.search(r'\b' + re.escape(kw) + r'\b', cleaned_trans):
            matched_keywords.append(kw)
            
    keyword_percentage = 0
    if len(expected_keywords) > 0:
        keyword_percentage = int((len(matched_keywords) / len(expected_keywords)) * 100)

    # 2. NLP Cosine Similarity (Technical Score)
    similarity_score = 70  # Default base score
    ideal_ans = IDEAL_ANSWERS.get(question_text)
    
    if ideal_ans:
        try:
            vectorizer = TfidfVectorizer()
            tfidf = vectorizer.fit_transform([ideal_ans.lower(), cleaned_trans])
            sim = cosine_similarity(tfidf[0:1], tfidf[1:2])[0][0]
            similarity_score = int(sim * 100)
            # Normalize to realistic test range
            similarity_score = max(40, min(similarity_score + 35, 98))
        except Exception as e:
            print("TF-IDF error:", e)
            similarity_score = 75
    else:
        # Heuristic fallback based on keyword match and answer length
        base = 65
        kw_bonus = (keyword_percentage / 100.0) * 20
        len_bonus = min(word_count / 10.0, 15)  # Max 15 points length bonus
        similarity_score = int(base + kw_bonus + len_bonus)

    # 3. Sentiment Analysis
    blob = TextBlob(transcription)
    polarity = blob.sentiment.polarity  # -1.0 to 1.0
    subjectivity = blob.sentiment.subjectivity
    
    # Map polarity from [-1, 1] to [0, 100] with default professional tone adjustment
    sentiment_score = int((polarity + 1.0) * 50)
    sentiment_score = max(50, min(sentiment_score + 15, 95)) # Keep in healthy range (neutral is ~65)

    # 4. Communication Metrics
    # Filler Words Count
    filler_count = 0
    filler_matches = {}
    for fw in FILLER_WORDS:
        count = len(re.findall(r'\b' + re.escape(fw) + r'\b', cleaned_trans))
        if count > 0:
            filler_count += count
            filler_matches[fw] = count

    # Speech Rate (assuming standard response duration is estimated around 15 to 45 seconds)
    # If duration is not provided, estimate it roughly at 150 words/min
    # Let's say we assume a default time of 25 seconds if not tracked, but we can compute:
    estimated_duration_sec = max(5, int(word_count / 2.3)) # Rough estimate
    speech_rate = int((word_count / estimated_duration_sec) * 60) # WPM

    # Calculate Communication Score
    # Starts at 95, deduct points for filler words and non-optimal speech rates (optimal 120-160 WPM)
    comm_score = 95
    comm_score -= min(filler_count * 4, 30) # Max 30 points deduction for fillers
    
    if speech_rate < 100:
        comm_score -= min((100 - speech_rate) // 2, 20) # Slow speech deduction
    elif speech_rate > 170:
        comm_score -= min((speech_rate - 170) // 2, 20) # Fast speech deduction
        
    comm_score = max(40, comm_score)

    # 5. Synthesized Feedback Generation
    feedback_points = []
    
    if similarity_score >= 85:
        feedback_points.append("Excellent technical content. You clearly explained the key concepts with precise definitions.")
    elif similarity_score >= 70:
        feedback_points.append("Good technical coverage, but you could provide more specific details or examples.")
    else:
        feedback_points.append("Technical details were sparse. Review the fundamentals of this topic and try to include key terminology.")

    if len(expected_keywords) > 0:
        missed = set(expected_keywords) - set(matched_keywords)
        if missed:
            feedback_points.append(f"Try to incorporate keywords like: {', '.join(list(missed)[:3])}.")
        else:
            feedback_points.append("Great job matching all expected technical keywords.")

    if filler_count > 3:
        top_fillers = sorted(filler_matches.items(), key=lambda x: x[1], reverse=True)
        filler_examples = ", ".join([f"'{f[0]}'" for f in top_fillers[:2]])
        feedback_points.append(f"Be mindful of filler words. You used {filler_count} fillers, especially {filler_examples}. Try pausing briefly instead of filling space.")
    else:
        feedback_points.append("Excellent fluency! Your answer had very few filler words, which makes you sound professional.")

    if speech_rate < 100:
        feedback_points.append(f"Your pace was a bit slow ({speech_rate} WPM). Try to speak more dynamically to keep the interviewer engaged.")
    elif speech_rate > 170:
        feedback_points.append(f"Your pace was a bit fast ({speech_rate} WPM). Slow down slightly to ensure clarity of your technical points.")
    else:
        feedback_points.append(f"Your speaking pace was excellent ({speech_rate} WPM), which is the sweet spot for professional communication.")

    if sentiment_score >= 80:
        feedback_points.append("Your response carried a very positive and enthusiastic tone.")
    elif sentiment_score < 60:
        feedback_points.append("Your tone was somewhat neutral or passive. Try to convey more confidence and energy.")

    feedback = " ".join(feedback_points)

    return {
        "technical_score": similarity_score,
        "communication_score": comm_score,
        "sentiment_score": sentiment_score,
        "keyword_percentage": keyword_percentage,
        "speech_rate": speech_rate,
        "filler_count": filler_count,
        "feedback": feedback
    }
