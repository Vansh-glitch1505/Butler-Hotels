
from app.services.ai_service import analyze_guest_request

message = "Can I have extra towels, and please skip cleaning today?"

result = analyze_guest_request(message)

print("\nAI ANALYSIS:")
print(result.model_dump_json(indent=2))
