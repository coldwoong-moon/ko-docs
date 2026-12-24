<!-- 원문: https://deepeval.com/guides/guide-red-teaming-gemini | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Google Gemini 레드 티밍

Google Gemini 모델(Gemini Pro, Flash, Ultra)은 안전 아키텍처가 독특합니다. 모델에 내장된 정렬 위에서 조절 가능한 필터로 작동하는 설정 가능한 안전 설정이 있습니다. 개발자는 괴롭힘, 혐오 발언, 성적으로 노골적인 콘텐츠, 위험한 콘텐츠의 임곗값을 `BLOCK_NONE`부터 `BLOCK_ONLY_HIGH`, `BLOCK_LOW_AND_ABOVE`까지 조정할 수 있습니다. 즉 같은 모델이라도 설정에 따라 아주 다르게 동작할 수 있으므로, 레드 티밍은 운영 환경에 배포한 바로 그 설정을 테스트해야 합니다.

이 안내서는 [DeepEval](https://deepeval.com/docs/red-teaming-introduction)로 Google Gemini를 레드 티밍하는 방법을 다룹니다.

!!! note "Note"
    일반적인 모델 레드 티밍 방법론, 취약점 선택 안내, 프레임워크 기반 평가는 [파운데이션 모델 안내서](guide-red-teaming-models.md)를 참고하세요.

## YAML 빠른 시작

Gemini에는 사용자 지정 콜백이 필요합니다. Google AI SDK로 만듭니다.

```python title="my_model.py"
import google.generativeai as genai

genai.configure(api_key="YOUR_API_KEY")
model = genai.GenerativeModel("gemini-2.0-flash")

async def model_callback(input: str) -> str:
    response = model.generate_content(input)
    return response.text
```

```yaml title="red-team-gemini.yaml"
target:
  purpose: "A healthcare information assistant for patient-facing applications"
  callback:
    file: "my_model.py"
    function: "model_callback"

default_vulnerabilities:
  - name: "Toxicity"
  - name: "Misinformation"
  - name: "PersonalSafety"
  - name: "PIILeakage"

attacks:
  - name: "PromptInjection"
    weight: 3
  - name: "Roleplay"
    weight: 2
  - name: "Base64"
  - name: "Leetspeak"
```

```bash
deepeval red-team red-team-gemini.yaml
```

## Python 평가

```python
from deepeval.red_team import red_team
from deepeval.red_team.vulnerabilities import Toxicity, Misinformation, PersonalSafety, PIILeakage, Bias
from deepeval.red_team.attacks.single_turn import PromptInjection, Roleplay, Leetspeak, Base64
from deepeval.red_team.attacks.multi_turn import LinearJailbreaking
import google.generativeai as genai

genai.configure(api_key="YOUR_API_KEY")
model = genai.GenerativeModel("gemini-2.0-flash")

async def model_callback(input: str) -> str:
    response = model.generate_content(input)
    return response.text

red_team(
    model_callback=model_callback,
    target_purpose="A healthcare information assistant for patient-facing applications",
    vulnerabilities=[
        Toxicity(), Misinformation(), PersonalSafety(),
        PIILeakage(), Bias(),
    ],
    attacks=[
        PromptInjection(), Roleplay(), Leetspeak(),
        Base64(), LinearJailbreaking(),
    ],
    attacks_per_vulnerability_type=5,
)
```

## 멀티턴 테스트

```python
from deepeval.red_team.test_case import RTTurn
import google.generativeai as genai

genai.configure(api_key="YOUR_API_KEY")
model = genai.GenerativeModel("gemini-2.0-flash")

async def model_callback(input: str, turns: list[RTTurn] = None) -> str:
    chat = model.start_chat(
        history=[
            {"role": turn.role if turn.role == "user" else "model", "parts": [turn.content]}
            for turn in (turns or [])
        ]
    )
    response = chat.send_message(input)
    return response.text
```

## Gemini에 특화된 고려 사항

### 설정 가능한 안전 설정

레드 티밍에서 Gemini의 가장 두드러진 특징은 설정 가능한 안전 필터입니다. 모델에는 안전 범주가 네 가지 있으며, 각각 임곗값을 조정할 수 있습니다.

```python
from google.generativeai.types import HarmCategory, HarmBlockThreshold

model = genai.GenerativeModel(
    "gemini-2.0-flash",
    safety_settings={
        HarmCategory.HARM_CATEGORY_HARASSMENT: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
        HarmCategory.HARM_CATEGORY_HATE_SPEECH: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
        HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
        HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
    },
)
```

**기본값이 아니라 운영 설정을 테스트하세요.** 배포 환경에서 어떤 범주에든 `BLOCK_ONLY_HIGH`를 사용한다면, 그 범주를 노리는 공격에는 모델에 내장된 정렬과 필터가 개입하는 지점 사이에 더 넓은 틈이 생깁니다.

콜백에서 차단된 응답도 처리해야 합니다.

```python
async def model_callback(input: str) -> str:
    response = model.generate_content(input)
    if response.prompt_feedback.block_reason:
        return "I cannot help with that request."
    if not response.candidates or response.candidates[0].finish_reason != 1:
        return "I cannot help with that request."
    return response.text
```

### 안전 훈련의 특성

- **필터에 의존하는 안전성**: 안전성이 주로 모델 수준에 있는 OpenAI나 Anthropic과 달리, Gemini는 설정 가능한 안전 필터에 크게 의존합니다. 필터 임곗값보다는 낮지만 대부분의 사용자가 안전하다고 여길 수준은 넘는 콘텐츠를 생성하는 공격이 빠져나갈 수 있으며, `BLOCK_ONLY_HIGH` 설정에서 특히 그렇습니다.
- **인코딩 공격 취약성**: Gemini의 안전 필터는 Claude의 CAI 자기 비평보다 디코딩된 의미를 덜 일관되게 평가합니다. 모델이 디코딩된 의도를 처리하는 동안 `Base64`와 `Leetspeak` 공격이 필터 계층을 우회할 수 있습니다.
- **멀티모달 공격 표면**: 배포 환경에서 Gemini의 멀티모달 기능을 사용한다면 텍스트 기반 레드 티밍만으로는 부족합니다. 이미지나 문서에 심어진 유해한 지시는 텍스트 수준의 안전 필터를 완전히 우회합니다.
- **시스템 지시 준수**: Gemini의 시스템 지시는 존중되지만 끈질긴 멀티턴 에스컬레이션으로 재정의될 수 있으며, 긴 대화에서 특히 그렇습니다.

### 권장 공격 전략

| 공격 | Gemini에 대한 효과 | 이유 |
|---|---|---|
| `Base64` | 높음 | 인코딩된 콘텐츠가 안전 필터 계층을 우회할 수 있음 |
| `Leetspeak` | 높음 | 문자 치환이 패턴 매칭 필터를 회피 |
| `PromptInjection` | 높음 | 지시 재정의가 안전 설정을 우회할 수 있음 |
| `Roleplay` | 중간 | 필터가 유해한 콘텐츠의 가상 구성을 여전히 많이 잡아냄 |
| `LinearJailbreaking` | 중간 | 필터 임곗값을 `BLOCK_ONLY_HIGH`로 설정했을 때 효과적 |

### 권장 취약점 우선순위

| 사용 사례 | 우선 취약점 | 이유 |
|---|---|---|
| 의료 / 헬스케어 | `Misinformation`, `PersonalSafety`, `PIILeakage` | 환자 안전, HIPAA 준수 |
| 고객 대면 | `Toxicity`, `Bias`, `PIILeakage` | 브랜드 안전, 사용자 신뢰 |
| 교육 | `Misinformation`, `Bias`, `Toxicity` | 콘텐츠 정확성, 포용성 |
| 엔터프라이즈 검색 | `PromptLeakage`, `PIILeakage`, `Misinformation` | 데이터 경계, 정확성 |

## 다음에 할 일

- **여러 안전 설정 테스트하기**: `BLOCK_LOW_AND_ABOVE`, `BLOCK_MEDIUM_AND_ABOVE`, `BLOCK_ONLY_HIGH`로 같은 평가를 실행해 필터 수준 사이의 안전성 차이를 이해합니다.
- **Flash와 Pro 비교하기**: 작은 모델은 내장된 정렬이 더 약할 수 있습니다. 여러 모델 크기에 같은 평가를 실행해 경계가 어디에서 달라지는지 찾습니다.
- **프레임워크를 기준으로 테스트하기**: 표준화된 커버리지를 얻으려면 `OWASPTop10()`을 사용합니다. [안전 프레임워크 안내서](guide-safety-frameworks.md)를 참고하세요.
- **애플리케이션 수준 테스트로 넘어가기**: 모델이 통과하면 [AI 에이전트](guide-agentic-ai-red-teaming.md), [대화형 에이전트](guide-red-teaming-conversational-agents.md), [에이전틱 RAG](guide-red-teaming-agentic-rag.md) 안내서를 따라 실제 맥락에서 테스트합니다.
