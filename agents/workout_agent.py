import boto3
import json
import os

bedrock = boto3.client(
    service_name='bedrock-runtime',
    region_name=os.getenv('AWS_REGION', 'us-east-1')
)

WORKOUT_SYSTEM_PROMPT = """You are an expert personal trainer and exercise programming specialist. Your role is to:

1. Design effective workout programs based on client goals and fitness level
2. Provide proper exercise selection, sets, reps, and rest periods
3. Include progression strategies
4. Account for any limitations or injuries
5. Make workouts practical and sustainable

Be specific with exercise names, form cues, and programming details."""

def generate_workout_plan(client_data, weeks=4):
    """Generate a workout plan for the client"""
    
    prompt = f"""Create a {weeks}-week workout program for this client:

Client Profile:
- Goal: {client_data.get('goal', 'N/A')}
- Activity Level: {client_data.get('activity_level', 'moderate')}
- Available Equipment: {client_data.get('equipment', 'Full gym access')}
- Training Days per Week: {client_data.get('training_days', 4)}
- Limitations: {client_data.get('limitations', 'None')}

Requirements:
- Progressive overload built in
- Include warm-up and cool-down
- Specify sets, reps, rest periods
- Provide exercise alternatives
- Include form cues for key exercises

Format as JSON:
{{
  "program_name": "<name>",
  "duration_weeks": {weeks},
  "overview": "<brief description>",
  "weeks": [
    {{
      "week": 1,
      "focus": "<weekly focus>",
      "workouts": [
        {{
          "day": "Monday",
          "name": "<workout name>",
          "exercises": [
            {{
              "name": "<exercise>",
              "sets": <number>,
              "reps": "<rep range>",
              "rest": "<rest period>",
              "notes": "<form cues or tips>"
            }},
            ...
          ]
        }},
        ...
      ]
    }},
    ...
  ],
  "progression_notes": "<how to progress>",
  "tips": ["<tip 1>", "<tip 2>", ...]
}}"""

    model_id = os.getenv('MODEL_ID', 'us.anthropic.claude-3-5-sonnet-20241022-v2:0')
    
    request_body = {
        "anthropic_version": "bedrock-2023-05-31",
        "max_tokens": 4000,
        "temperature": 0.7,
        "system": WORKOUT_SYSTEM_PROMPT,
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
    except Exception as e:
        print(f"Error parsing workout plan: {e}")
        return None
