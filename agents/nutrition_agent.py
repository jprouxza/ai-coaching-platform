import boto3
import json
import os

bedrock = boto3.client(
    service_name='bedrock-runtime',
    region_name=os.getenv('AWS_REGION', 'us-east-1')
)

NUTRITION_SYSTEM_PROMPT = """You are an expert nutrition coach and meal planning specialist. Your role is to:

1. Calculate appropriate calorie and macro targets based on client goals, stats, and activity level
2. Create personalized meal plans that are practical, delicious, and sustainable
3. Account for dietary restrictions and preferences
4. Provide meal timing recommendations
5. Include portion sizes and preparation tips

Be specific, practical, and focus on whole foods. Make meals easy to prepare and enjoyable."""

def calculate_macros(client_data):
    """Calculate calorie and macro targets for a client"""
    
    prompt = f"""Calculate nutrition targets for this client:

Client Profile:
- Age: {client_data.get('age', 'N/A')}
- Gender: {client_data.get('gender', 'N/A')}
- Current Weight: {client_data.get('weight', 'N/A')} {client_data.get('weight_unit', 'lbs')}
- Height: {client_data.get('height', 'N/A')} {client_data.get('height_unit', 'inches')}
- Activity Level: {client_data.get('activity_level', 'moderate')}
- Goal: {client_data.get('goal', 'N/A')}
- Target Weight: {client_data.get('target_weight', 'N/A')} {client_data.get('target_weight_unit', 'lbs')}

Provide:
1. Daily calorie target
2. Protein (grams)
3. Carbohydrates (grams)
4. Fats (grams)
5. Brief explanation of the rationale

Format as JSON:
{{
  "calories": <number>,
  "protein": <number>,
  "carbs": <number>,
  "fats": <number>,
  "rationale": "<explanation>"
}}"""

    model_id = os.getenv('MODEL_ID', 'us.anthropic.claude-3-5-sonnet-20241022-v2:0')
    
    request_body = {
        "anthropic_version": "bedrock-2023-05-31",
        "max_tokens": 1000,
        "temperature": 0.3,
        "system": NUTRITION_SYSTEM_PROMPT,
        "messages": [
            {
                "role": "user",
                "content": [{"type": "text", "text": prompt}]
            }
        ]
    }
    
    response = bedrock.invoke_model(
        modelId=model_id,
        body=json.dumps(request_body)
    )
    
    response_body = json.loads(response['body'].read())
    result_text = response_body['content'][0]['text']
    
    # Extract JSON from response
    try:
        start = result_text.find('{')
        end = result_text.rfind('}') + 1
        return json.loads(result_text[start:end])
    except:
        return None

def generate_meal_plan(client_data, macros, days=7):
    """Generate a meal plan for the client"""
    
    print(f"Starting meal plan generation for {days} days...")
    dietary_restrictions = client_data.get('dietary_restrictions', 'None')
    
    prompt = f"""Create a {days}-day meal plan for this client:

Nutrition Targets (per day):
- Calories: {macros['calories']}
- Protein: {macros['protein']}g
- Carbs: {macros['carbs']}g
- Fats: {macros['fats']}g

Client Info:
- Goal: {client_data.get('goal', 'N/A')}
- Dietary Restrictions: {dietary_restrictions}

Requirements:
- Include breakfast, lunch, dinner, and 2 snacks per day
- Provide specific foods and portion sizes
- Make meals simple and practical
- Ensure variety across the week
- Hit macro targets within 5% margin

Format as JSON:
{{
  "days": [
    {{
      "day": 1,
      "meals": [
        {{
          "type": "breakfast",
          "name": "<meal name>",
          "foods": ["<food 1>", "<food 2>"],
          "calories": <number>,
          "protein": <number>,
          "carbs": <number>,
          "fats": <number>
        }},
        ...
      ]
    }},
    ...
  ],
  "shopping_list": ["<item 1>", "<item 2>", ...],
  "prep_tips": ["<tip 1>", "<tip 2>", ...]
}}"""

    model_id = os.getenv('MODEL_ID', 'us.anthropic.claude-3-5-sonnet-20241022-v2:0')
    
    request_body = {
        "anthropic_version": "bedrock-2023-05-31",
        "max_tokens": 4000,
        "temperature": 0.7,
        "system": NUTRITION_SYSTEM_PROMPT,
        "messages": [
            {
                "role": "user",
                "content": [{"type": "text", "text": prompt}]
            }
        ]
    }
    
    try:
        print("Calling Bedrock API for meal plan...")
        response = bedrock.invoke_model(
            modelId=model_id,
            body=json.dumps(request_body)
        )
        
        print("Bedrock response received, parsing...")
        response_body = json.loads(response['body'].read())
        result_text = response_body['content'][0]['text']
        
        print(f"Response length: {len(result_text)} characters")
        
        # Extract JSON from response
        try:
            start = result_text.find('{')
            end = result_text.rfind('}') + 1
            if start == -1 or end == 0:
                print("No JSON found in response")
                print(f"Response preview: {result_text[:200]}")
                return None
            
            json_str = result_text[start:end]
            print("Parsing JSON...")
            meal_plan = json.loads(json_str)
            print("Meal plan parsed successfully!")
            return meal_plan
        except json.JSONDecodeError as e:
            print(f"JSON decode error: {e}")
            print(f"Attempted to parse: {result_text[start:start+200]}...")
            return None
    except Exception as e:
        print(f"Error calling Bedrock: {e}")
        import traceback
        print(traceback.format_exc())
        return None
