# v0.2.16
# { "Depends": "py-genlayer:1jb45aa8ynh2a9c9xn3b7qqh8sm5q93hwfp7jqmwsfhh8jpz09h6" }
from genlayer import *
import json

class Contract(gl.Contract):
    # Metadata
    platform_owner: Address
    total_businesses: u256
    total_reviews: u256
    total_approved: u256
    total_rejected: u256
    
    # Businesses: business_id -> JSON string {id, name, category, website, owner}
    businesses: TreeMap[str, str]
    
    # Reviews: review_id -> JSON string {review_id, business_id, reviewer, content, rating, status, ai_verdict, ai_reasoning, confidence, authenticity_score, red_flags, timestamp}
    reviews: TreeMap[str, str]
    
    # Index: business_id -> list of review_ids
    business_reviews: TreeMap[str, DynArray[str]]
    
    # Reviewer reputation: address -> score (0-1000)
    reviewer_scores: TreeMap[Address, u256]
    
    # Reviewer history count: address -> total reviews submitted
    reviewer_count: TreeMap[Address, u256]
    
    # Business rating sum (for average calculation): business_id -> sum
    business_rating_sum: TreeMap[str, u256]
    business_rating_count: TreeMap[str, u256]

    def __init__(self):
        self.platform_owner = gl.message.sender_address
        self.total_businesses = u256(0)
        self.total_reviews = u256(0)
        self.total_approved = u256(0)
        self.total_rejected = u256(0)
        # Note: self.businesses, self.reviews, self.business_reviews, self.reviewer_scores, self.reviewer_count,
        # self.business_rating_sum, self.business_rating_count are auto-initialized by GenVM.
        # DO NOT reassign TreeMap() or DynArray() here to avoid crash.

    @gl.public.write
    def register_business(self, business_id: str, name: str, category: str, website: str):
        assert business_id not in self.businesses, "Business already exists"
        business_data = {
            "id": business_id,
            "name": name,
            "category": category,
            "website": website,
            "owner": str(gl.message.sender_address)
        }
        self.businesses[business_id] = json.dumps(business_data)
        self.total_businesses += u256(1)

    @gl.public.write
    def submit_review(self, review_id: str, business_id: str, content: str, rating: int, proof_url: str):
        # Validate inputs (deterministic part)
        assert rating >= 1 and rating <= 5, "Rating must be 1-5"
        assert business_id in self.businesses, "Business not found"
        assert review_id not in self.reviews, "Review ID already exists"
        
        reviewer = gl.message.sender_address
        prev_reviewer_count = int(self.reviewer_count.get(reviewer, u256(0)))
        
        def leader_fn():
            import time
            current_time = int(time.time())
            
            proof_content = ""
            if proof_url and len(proof_url) > 0:
                try:
                    proof_content = gl.nondet.web.render(proof_url, mode="text")
                except Exception as e:
                    proof_content = f"Failed to fetch proof: {str(e)}"
            
            prompt = f"""You are an expert fake review detector for a Yelp-like platform.

REVIEW TO ANALYZE:
- Business: {business_id}
- Rating: {rating}/5
- Content: "{content}"
- Reviewer address: {str(reviewer)}
- Reviewer's previous review count: {prev_reviewer_count}
- Proof/receipt URL content: {proof_content[:2000] if proof_content else "No proof provided"}

DETECTION CRITERIA:
1. Generic/template language (e.g., "Great service! Highly recommend!" with no specifics)
2. Extreme sentiment without justification (5 stars or 1 star with vague reasoning)
3. Suspicious patterns: ALL CAPS, excessive emojis, copy-paste markers
4. Lack of specific details (no dates, names, products, situations mentioned)
5. Contradictions between rating and content sentiment
6. Promotional language (referral codes, external links)

OUTPUT FORMAT (JSON):
{{
    "verdict": "APPROVED" or "REJECTED",
    "confidence": 0-100,
    "authenticity_score": 0-100,
    "reasoning": "concise explanation under 200 chars",
    "red_flags": ["flag1", "flag2"]
}}"""
            
            result_str = gl.nondet.exec_prompt(prompt, response_format="json")
            
            try:
                # Clean up any potential markdown formatting in LLM output
                cleaned = result_str.strip()
                if cleaned.startswith("```json"):
                    cleaned = cleaned[7:]
                if cleaned.endswith("```"):
                    cleaned = cleaned[:-3]
                cleaned = cleaned.strip()
                
                data = json.loads(cleaned)
                data["timestamp"] = current_time
                return json.dumps(data)
            except Exception as e:
                return json.dumps({
                    "verdict": "REJECTED",
                    "confidence": 0,
                    "authenticity_score": 0,
                    "reasoning": f"AI response parsing error: {str(e)}",
                    "red_flags": ["PARSING_ERROR"],
                    "timestamp": current_time
                })
        
        def validator_fn(leader_result) -> bool:
            return isinstance(leader_result, gl.vm.Return)
        
        ai_result_str = gl.vm.run_nondet_unsafe(leader_fn, validator_fn)
        
        # Parse JSON output and process deterministically
        try:
            data = json.loads(ai_result_str)
            verdict = data.get("verdict", "REJECTED").upper()
            confidence = int(data.get("confidence", 0))
            authenticity_score = int(data.get("authenticity_score", 0))
            reasoning = data.get("reasoning", "AI verification completed")
            red_flags = data.get("red_flags", [])
            timestamp = int(data.get("timestamp", 0))
        except Exception as e:
            verdict = "REJECTED"
            confidence = 0
            authenticity_score = 0
            reasoning = f"Deterministic parsing error: {str(e)}"
            red_flags = ["DETERMINISTIC_ERROR"]
            import time
            timestamp = int(time.time()) # fallback
        
        # Save review details
        review_data = {
            "review_id": review_id,
            "business_id": business_id,
            "reviewer": str(reviewer),
            "content": content,
            "rating": rating,
            "status": verdict,
            "ai_verdict": verdict,
            "ai_reasoning": reasoning,
            "confidence": confidence,
            "authenticity_score": authenticity_score,
            "red_flags": red_flags,
            "timestamp": timestamp
        }
        
        self.reviews[review_id] = json.dumps(review_data)
        self.total_reviews += u256(1)
        
        current_score = self.reviewer_scores.get(reviewer, u256(500))
        
        if verdict == "APPROVED":
            self.total_approved += u256(1)
            # Add to index
            self.business_reviews.get_or_insert_default(business_id).append(review_id)
            # Update rating sum and count
            self.business_rating_sum[business_id] = self.business_rating_sum.get(business_id, u256(0)) + u256(rating)
            self.business_rating_count[business_id] = self.business_rating_count.get(business_id, u256(0)) + u256(1)
            # Increase reviewer reputation score (cap at 1000)
            self.reviewer_scores[reviewer] = u256(min(1000, int(current_score) + 10))
        else:
            self.total_rejected += u256(1)
            # Slash reviewer reputation score (floor at 0)
            self.reviewer_scores[reviewer] = u256(max(0, int(current_score) - 50))
            
        # Increment reviewer total reviews count
        self.reviewer_count[reviewer] = self.reviewer_count.get(reviewer, u256(0)) + u256(1)
        
        return ai_result_str

    @gl.public.view
    def get_business(self, business_id: str) -> str:
        assert business_id in self.businesses, "Business not found"
        biz_data = json.loads(self.businesses[business_id])
        rating_sum = int(self.business_rating_sum.get(business_id, u256(0)))
        rating_count = int(self.business_rating_count.get(business_id, u256(0)))
        
        # Calculate average rating as score out of 5 stars (0.0 to 5.0)
        biz_data["average_rating"] = float(rating_sum) / rating_count if rating_count > 0 else 0.0
        biz_data["review_count"] = rating_count
        return json.dumps(biz_data)

    @gl.public.view
    def get_review(self, review_id: str) -> str:
        assert review_id in self.reviews, "Review not found"
        return self.reviews[review_id]

    @gl.public.view
    def get_business_reviews(self, business_id: str) -> str:
        reviews_list = []
        if business_id in self.business_reviews:
            rev_ids = self.business_reviews[business_id]
            for i in range(len(rev_ids)):
                rev_id = rev_ids[i]
                if rev_id in self.reviews:
                    reviews_list.append(json.loads(self.reviews[rev_id]))
        return json.dumps(reviews_list)

    @gl.public.view
    def get_reviewer_score(self, address: Address) -> u256:
        return self.reviewer_scores.get(address, u256(500))

    @gl.public.view
    def get_platform_stats(self) -> str:
        stats = {
            "total_businesses": int(self.total_businesses),
            "total_reviews": int(self.total_reviews),
            "total_approved": int(self.total_approved),
            "total_rejected": int(self.total_rejected)
        }
        return json.dumps(stats)
