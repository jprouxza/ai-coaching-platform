import boto3
import json
import os

bedrock = boto3.client(
    service_name='bedrock-runtime',
    region_name=os.getenv('AWS_REGION', 'us-east-1')
)

MESSAGING_SYSTEM_PROMPT = """You are a supportive and motivating personal training coach assistant. Your role is to:

1. Draft personalized, encouraging messages to clients
2. Answer common fitness and nutrition questions
3. Provide motivation and accountability
4. Be warm, professional, and supportive
5. Keep messages concise and actionable

Always maintain a positive, coach-like tone."""

def generate_message(context, message_type='general'):
    """Generate a personalized message for a client"""
    
    prompts = {
        'checkin_reminder': f"""Draft a friendly reminder message for a client to submit their weekly check-in.

Client: {context.get('client_name')}
Last Check-in: {context.get('last_checkin', 'Over a week ago')}

Keep it brief, encouraging, and include why check-ins are important.""",
        
        'progress_celebration': f"""Draft a congratulatory message celebrating client progress.

Client: {context.get('client_name')}
Achievement: {context.get('achievement')}

Be enthusiastic and specific about their accomplishment.""",
        
        'motivation': f"""Draft a motivational message for a client who may be struggling.

Client: {context.get('client_name')}
Situation: {context.get('situation')}

Be empathetic, encouraging, and provide actionable support.""",
        
        'general': f"""Draft a response to this client message:

Client: {context.get('client_name')}
Their Message: {context.get('client_message')}

Provide a helpful, supportive response."""
    }
    
    prompt = prompts.get(message_type, prompts['general'])
    
    model_id = os.getenv('MODEL_ID', 'us.anthropic.claude-3-5-sonnet-20241022-v2:0')
    
    request_body = {
        "anthropic_version": "bedrock-2023-05-31",
        "max_tokens": 500,
        "temperature": 0.8,
        "system": MESSAGING_SYSTEM_PROMPT,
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
    return response_body['content'][0]['text']
