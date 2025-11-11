import boto3
import json
import os

# Initialize Bedrock client
bedrock = boto3.client(
    service_name='bedrock-runtime',
    region_name=os.getenv('AWS_REGION', 'us-east-1')
)

SYSTEM_PROMPT = """You are an expert personal training check-in analysis assistant. Your role is to:

1. Analyze client check-in data including weight, measurements, energy levels, adherence, and subjective feedback
2. Identify trends and patterns in progress
3. Provide actionable recommendations for the coach
4. Flag any concerns that need immediate attention
5. Be encouraging but realistic about progress

Provide your analysis in a structured format with:
- Progress Summary
- Key Observations
- Trends Analysis
- Recommendations
- Flags/Concerns (if any)

Be specific, data-driven, and practical."""

def build_analysis_prompt(checkin, history):
    prompt = f"""## Current Check-in Data
Date: {checkin['date']}
Client: {checkin['clientName']}
Goal: {checkin['goal']}

### Metrics
- Weight: {checkin['weight']} {checkin.get('weightUnit', 'lbs')}
"""
    
    if checkin.get('measurements'):
        prompt += "- Measurements:\n"
        for key, value in checkin['measurements'].items():
            prompt += f"  - {key}: {value}\n"
    
    prompt += f"""
### Subjective Data
- Energy Level: {checkin.get('energyLevel', 'N/A')}/10
- Sleep Quality: {checkin.get('sleepQuality', 'N/A')}/10
- Adherence to Plan: {checkin.get('adherence', 'N/A')}%
- Hunger Levels: {checkin.get('hungerLevels', 'N/A')}/10
"""
    
    if checkin.get('notes'):
        prompt += f"\n### Client Notes\n{checkin['notes']}\n"
    
    if history:
        prompt += f"\n## Historical Data (Previous {len(history)} Check-ins)\n"
        for i, h in enumerate(history):
            prompt += f"\n### Check-in {i + 1} ({h['date']})\n"
            prompt += f"- Weight: {h['weight']} {h.get('weight_unit', 'lbs')}\n"
            if h.get('energy_level'):
                prompt += f"- Energy: {h['energy_level']}/10\n"
            if h.get('adherence'):
                prompt += f"- Adherence: {h['adherence']}%\n"
    
    prompt += "\n## Task\nProvide a comprehensive analysis of this check-in with actionable recommendations for the coach."
    
    return prompt

def analyze_checkin(checkin_data, client_history=None):
    user_prompt = build_analysis_prompt(checkin_data, client_history or [])
    
    # Use cross-region inference profile for Claude 3.5 Sonnet
    model_id = os.getenv('MODEL_ID', 'us.anthropic.claude-3-5-sonnet-20241022-v2:0')
    
    request_body = {
        "anthropic_version": "bedrock-2023-05-31",
        "max_tokens": 2000,
        "temperature": 0.7,
        "system": SYSTEM_PROMPT,
        "messages": [
            {
                "role": "user",
                "content": [{"type": "text", "text": user_prompt}]
            }
        ]
    }
    
    response = bedrock.invoke_model(
        modelId=model_id,
        body=json.dumps(request_body)
    )
    
    response_body = json.loads(response['body'].read())
    return response_body['content'][0]['text']
