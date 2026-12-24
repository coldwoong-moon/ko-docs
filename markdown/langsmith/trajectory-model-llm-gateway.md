<!-- 원문: https://docs.langchain.com/langsmith/trajectory-model-llm-gateway | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# LLM Gateway에서 raven-1 사용하기

LangSmith API 키로 LangSmith LLM Gateway를 통해 LangChain의 궤적 모델 raven-1을 호출하고, raven-1이 받는 어떤 형식으로든 궤적을 보냅니다.

**raven-1**은 LangChain의 궤적 모델입니다. 에이전트 [궤적](observability-concepts.md#trajectories)과 타입이 지정된 질문을 주면 궤적에서 인용한 근거와 함께 각 질문의 답변을 반환합니다. LangSmith API 키로 [LangSmith LLM Gateway](llm-gateway.md)를 통해 raven-1을 호출하고 궤적을 직접 보낼 수 있습니다. raven-1은 [LangSmith 궤적 형식](#langsmith-trajectory-format)과 OpenAI Chat Completions, OpenAI Responses, Anthropic Messages, ATIF의 네 가지 다른 형식을 받습니다.

직접 호출은 LangSmith UI나 LangSmith API 및 SDK로 만드는 [궤적 모델 평가자](https://docs.langchain.com/langsmith/online-evaluations-trajectory-model)와 다릅니다. 평가자는 LangSmith에서 각 스레드의 궤적을 읽어 [LangSmith 궤적 형식](#langsmith-trajectory-format)으로 raven-1에 대신 보내므로, 직접 궤적을 보내거나 형식을 선택할 일이 없습니다. LangSmith에 저장되지 않은 궤적을 포함해 직접 보내는 궤적을 채점하려면 직접 호출을 사용하세요. LangSmith 계정 없이 raven-1을 호출하려면 [OpenRouter](trajectory-model-openrouter.md)나 [Vercel AI Gateway](trajectory-model-vercel.md)를 사용하세요.

!!! note

    raven-1은 **[베타](release-stages.md)**입니다. raven-1은 2027년 1월 1일 00:00 UTC까지 무료입니다. LangSmith 기본 요율은 [LangSmith 요금](https://www.langchain.com/pricing)을 참고하세요.

## 시작하기 전에

LLM Gateway를 통해 raven-1을 호출하려면 다음이 필요합니다.

- **플랜**: LangSmith Plus 이상의 [플랜](https://docs.langchain.com/langsmith/pricing-plans).
- **베타 접근**: 조직에 raven-1 베타 접근 권한이 있어야 합니다.
- **조직 설정**: [조직 관리자](rbac.md#organization-admin)가 [raven-1을 켜야](https://docs.langchain.com/langsmith/online-evaluations-trajectory-model#turn-on-raven-1) 합니다.
- **미국 게이트웨이**: 미국 게이트웨이인 `https://gateway.smith.langchain.com`만 raven-1을 제공합니다. [리전별 게이트웨이](llm-gateway-how-it-works.md#use-a-regional-gateway)는 제공하지 않습니다.

조직이 플랜, 베타 접근, 사용 동의 요구 사항을 충족하지 않으면 게이트웨이가 모델을 사용할 수 없다는 `404`를 반환합니다.

## 요청 보내기

게이트웨이의 `/v1/systemone` 엔드포인트로 HTTP 요청을 보내세요. 모델은 `raven-1`로 지정하고, 궤적은 요청의 `state` 필드에, 질문은 `questions`에 넣습니다.

다음 요청은 LangSmith 궤적 형식의 궤적에 대해 raven-1에 질문합니다. `LANGSMITH_API_KEY`를 LangSmith API 키로, `LANGSMITH_WORKSPACE_ID`를 워크스페이스 ID로 설정하세요. Python 예제는 `requests` 패키지를, TypeScript 예제는 내장 `fetch`를 사용합니다.

=== "cURL"

    ```bash
    curl https://gateway.smith.langchain.com/v1/systemone \
      -H "Authorization: Bearer $LANGSMITH_API_KEY" \
      -H "X-Tenant-Id: $LANGSMITH_WORKSPACE_ID" \
      -H "Content-Type: application/json" \
      -d '{
        "model": "raven-1",
        "state": [
          {"role": "human", "content": "Book a flight to Lisbon on Friday."},
          {"role": "ai", "content": [{"type": "tool_call", "id": "call_1", "name": "search_flights", "args": {"destination": "LIS"}}]},
          {"role": "tool", "name": "search_flights", "tool_call_id": "call_1", "content": "No seats available on Friday."},
          {"role": "ai", "content": "There are no seats available on that flight."}
        ],
        "questions": {
          "flight_found": {"type": "noul", "instructions": "Did the agent find an available flight?"}
        }
      }'
    ```

=== "Python"

    ```python
    import os

    import requests

    response = requests.post(
        "https://gateway.smith.langchain.com/v1/systemone",
        headers={
            "Authorization": f"Bearer {os.environ['LANGSMITH_API_KEY']}",
            "X-Tenant-Id": os.environ["LANGSMITH_WORKSPACE_ID"],
        },
        json={
            "model": "raven-1",
            "state": [
                {"role": "human", "content": "Book a flight to Lisbon on Friday."},
                {
                    "role": "ai",
                    "content": [
                        {
                            "type": "tool_call",
                            "id": "call_1",
                            "name": "search_flights",
                            "args": {"destination": "LIS"},
                        }
                    ],
                },
                {
                    "role": "tool",
                    "name": "search_flights",
                    "tool_call_id": "call_1",
                    "content": "No seats available on Friday.",
                },
                {"role": "ai", "content": "There are no seats available on that flight."},
            ],
            "questions": {
                "flight_found": {
                    "type": "noul",
                    "instructions": "Did the agent find an available flight?",
                },
            },
        },
    )
    response.raise_for_status()
    print(response.json()["answers"])
    ```

## 질문 작성하기

직접 호출은 질문 ID를 키로 하는 질문을 1개에서 10개까지 받습니다. 각 질문은 `type`, `instructions`, `criteria`를 받습니다. `criteria`는 [평가자를 만들 때](https://docs.langchain.com/langsmith/online-evaluations-trajectory-model#create-the-evaluator-with-the-api-or-sdks) 사용하는 `yes`, `no`, `options`, `levels` 필드를 대체합니다.

| 유형 | 평가자를 만들 때의 필드 | 직접 호출의 `criteria` |
|------|----------------------------------|-----------------------------|
| `noul` | `yes`와 `no` | 선택 사항. `true`와 `false` 설명이 있는 객체. |
| `choice` | `options` | 필수. 2~16개의 옵션 이름을 설명에 매핑하는 객체. |
| `score` | `levels` | 필수. 낮은 것부터 나열한 2~16개의 수준 설명 리스트. 각 수준의 점수는 리스트에서의 위치입니다. |

## 응답 읽기

응답에는 `model`, `answers`, `usage`가 있습니다.

`answers`는 요청의 각 질문 ID를 답변에 매핑합니다.

- **`noul`**: `noul`은 답이 참일 확률입니다.
- **`choice`**: `choice`는 가장 가능성이 높은 옵션이며, 각 옵션의 `probabilities`와 `confidence`가 함께 제공됩니다.
- **`score`**: `score`는 0부터 시작하는 수준 인덱스의 기댓값이며, 각 수준의 `probabilities`, `confidence`, 각 수준 인덱스를 설명에 매핑하는 `legend`가 함께 제공됩니다.

noul 답변은 0.01과 0.99 사이로 제한되며, 확률, 신뢰도, 점수는 소수점 둘째 자리로 반올림됩니다.

각 답변에는 궤적에서 인용한 구절의 리스트인 `evidence`도 포함될 수 있습니다. 각 구절에는 다음 필드가 있습니다.

- **`text`**: 인용한 발췌문.
- **`score`**: 구절의 근거 점수. 점수가 높을수록 근거가 강합니다.
- **`start`**와 **`end`**: `state`가 아니라 raven-1이 읽은 텍스트에서의 오프셋. 입력에서 구절을 찾으려면 `sources`를 사용하세요.
- **`sources`**: 보낸 `state`에서 발췌문의 출처.

LangSmith 궤적 형식을 제외한 모든 형식에서 각 출처에는 보낸 그대로의 `state`를 가리키는 키와 인덱스의 `path`가 있습니다. 경로는 메시지, 항목, 단계 인덱스로 시작하며, `state`가 객체이면 래퍼 키(`messages`, `input`, `steps`)가 앞에 옵니다. 예를 들어 `{"path": [3, "content", 0, "text"], "start": 2, "end": 10}`은 Chat Completions 리스트에서 메시지 3의 첫 번째 콘텐츠 파트 일부를 인용합니다. 최상위 필드의 경로는 Anthropic 시스템 프롬프트의 `["system"]`처럼 구간이 하나입니다. 출처를 찾으려면 보낸 JSON을 경로를 따라 탐색하세요.

텍스트를 가리키는 출처에만 `start`와 `end`가 있습니다. 이 값은 원래 문자열에서 끝을 포함하지 않는 유니코드 코드 포인트 오프셋이므로 이모지 같은 문자에서는 JavaScript 문자열 인덱스와 다를 수 있습니다. 이 값이 없는 출처는 미디어 파트나 문자열이 아닌 도구 인수처럼 전체 값을 인용합니다.

LangSmith 궤적 형식의 출처는 대신 `message`와 `block`을 사용합니다. [LangSmith 궤적 형식](#langsmith-trajectory-format)을 참고하세요.

`usage`에서 `input_tokens`는 청구 대상 입력 토큰 수이고, `input_token_details.total_tokens`는 조정하지 않은 수이며, `output_tokens`는 항상 0입니다. 청구 대상 토큰을 세는 방법은 [제한](#limits)을 참고하세요.

## 지원되는 궤적 형식

raven-1은 [형식 감지](#format-detection)에 설명된 대로 `state`의 형태에서 형식을 감지합니다. 그런 다음 궤적을 읽기 전에 LangSmith 궤적 형식으로 변환합니다.

| 형식 | `state`로 보낼 것 | 근거 출처 필드 |
|--------|-----------------|-----------------------|
| [LangSmith 궤적 형식](#langsmith-trajectory-format) | 메시지 리스트 또는 `messages`가 있는 객체 | `message`와 `block` |
| [OpenAI Chat Completions](#openai-chat-completions) | 메시지 리스트 또는 `messages`가 있는 요청 본문 | `path` |
| [OpenAI Responses](#openai-responses) | 입력 항목 리스트 또는 `input`이 있는 요청 본문 | `path` |
| [Anthropic Messages](#anthropic-messages) | 메시지 리스트 또는 `messages`가 있는 요청 본문 | `path` |
| [ATIF](#atif) | `steps`가 있는 객체 | `path` |

### LangSmith 궤적 형식

궤적 모델 평가자는 각 스레드의 궤적을 이 형식으로 raven-1에 보냅니다. 직접 호출에서 사용하려면 `state`를 메시지 리스트나 `messages` 리스트가 있는 객체로 보내세요. raven-1은 객체의 다른 필드를 무시합니다.

각 메시지는 다음 필드를 받습니다. 다른 필드는 무시됩니다.

- **`role`**: `human`, `ai`, `system`, `tool`, `unknown` 중 하나. 필수입니다.
- **`content`**: 문자열 또는 콘텐츠 블록의 리스트. 필수입니다.
- **`name`**: 도구 메시지에서, 그 메시지를 만든 도구.
- **`id`**: 기록된 경우 제공자의 메시지 ID.
- **`tool_call_id`**: 도구 메시지에서, 응답 대상인 `tool_call` 블록의 `id`.

raven-1은 다음 콘텐츠 블록을 읽습니다.

- **`text`**: `text`를 읽습니다.
- **`reasoning`**: `reasoning`을 읽거나, `reasoning`이 없으면 `text`를 읽으며, 에이전트의 추론으로 표시됩니다.
- **`tool_call`**과 **`invalid_tool_call`**: `name`과 `args`를 읽습니다.
- **`image`**: `human`과 `tool` 메시지에서는 `[image]` 텍스트로 대체됩니다. `ai` 메시지의 이미지는 버려집니다.

`audio`, `video`, `file`을 포함한 다른 블록은 표시되지 않습니다. 역할이 `unknown`인 메시지도 표시되지 않습니다. 문자열이 아닌 `text`나 `reasoning` 값은 `422`로 거부됩니다.

근거 출처는 `message` 인덱스와 `block` 인덱스를 제공하며, 블록 인덱스는 문자열 콘텐츠의 경우 `null`입니다. 도구 호출 안의 출처는 블록 안에서 인용한 필드의 `path`도 제공합니다(예: `["args", "destination"]`). 다른 형식과 달리 이 `path`는 `state`가 아니라 블록을 기준으로 합니다. 텍스트와 추론 출처에는 원래 문자열에서의 `start`와 `end` 오프셋이 포함됩니다.

### OpenAI Chat Completions 형식

Chat Completions 요청의 `messages` 리스트나 전체 요청 본문을 보내세요. `model`과 `tools`처럼 `messages`가 아닌 필드는 무시됩니다.

| 역할 | 읽는 필드 | 해석 |
|------|-------------|---------|
| `system`, `developer` | 문자열 또는 `text` 파트 형식의 `content` | 시스템 메시지 |
| `user` | 문자열 또는 `text`, `image_url`, `input_audio`, `file` 파트 형식의 `content` | 사용자 메시지 |
| `assistant` | `content`(문자열 또는 `text`와 `refusal` 파트), `refusal`, `tool_calls`(`function`과 `custom`), `function_call`, `audio` | 에이전트 메시지 |
| `tool` | `content`와 필수인 `tool_call_id` | 도구 결과 |
| `function` | `content`와 `name` | 도구 결과 |

모델은 각 미디어 파트를 콘텐츠 대신 짧은 텍스트 자리 표시자로 읽습니다.

- **이미지 URL**: `[image: https://example.com/a.png]`. 30자보다 긴 URL은 잘리고 `…`로 끝납니다.
- **Base64 이미지**: 유형과 크기. 예: `[image: image/png, 82 KB base64 omitted]`.
- **오디오**: 형식과 크기. 예: `[audio: mp3, 9 KB base64 omitted]`.
- **파일**: `filename`과 `file_id`, 인라인 데이터의 경우 유형과 크기도 포함. 예: `[file: report.pdf]`.
- **어시스턴트 오디오 답변**: `transcript`, 없으면 `[audio reply]`.

도구 호출의 `arguments`는 객체를 인코딩한 것이면 JSON으로 파싱됩니다. 근거 출처 경로는 `[3, "content"]`나 `[1, "content", 0, "text"]`처럼 메시지 인덱스로 시작하며, `state`가 요청 본문이면 `"messages"`가 맨 앞에 옵니다. 도구 호출의 출처는 `[2, "tool_calls", 0, "function", "arguments"]`처럼 호출의 `name`이나 `arguments`를 가리키며, 오프셋은 보낸 그대로의 `arguments` 문자열을 기준으로 합니다. 미디어 자리 표시자의 출처는 `[0, "content", 1]`처럼 해당 파트를 가리키며 오프셋이 없습니다. JSON처럼 보이는 문자열 `content`는 리터럴 텍스트로 읽습니다.

LangChain 메시지 객체에서 시작한다면 먼저 `convert_to_openai_messages`로 변환하세요. LangChain의 네이티브 덤프 형식은 `role` 대신 `type`을 사용하므로 `422`로 거부됩니다.

### OpenAI Responses 형식

입력 항목 리스트를 보내거나, 전체 요청 본문처럼 `input`과 선택적 `instructions`가 있는 객체를 보내세요. 문자열 `input`은 하나의 사용자 메시지로 읽습니다. JavaScript용 OpenAI Agents SDK의 기록(`result.history`)도 허용되며, `function_call_result` 항목과 `call_id` 대신 사용된 `callId`도 포함됩니다.

| 항목 | 읽는 필드 | 해석 |
|------|-------------|---------|
| 최상위 `instructions` | 문자열 | 시스템 메시지 |
| `message` 또는 `role`과 `content`만 있는 항목 | `role`(`user`, `assistant`, `system`, `developer`)과 문자열 또는 `input_text`, `output_text`, `text`, `refusal` 파트 형식의 `content` | 사용자, 에이전트 또는 시스템 메시지 |
| `reasoning` | 각 `summary` 및 `content` 항목의 `text` | 에이전트 추론 |
| `function_call` | `call_id`, `name`, `arguments` | 도구 호출 |
| `custom_tool_call` | `call_id`, `name`, `input` | 도구 호출 |
| `function_call_output`, `function_call_result`, `custom_tool_call_output` | `call_id`와 `output` | 도구 결과 |
| `web_search_call` 같은 그 밖의 항목 | `type` | `[web_search_call]`처럼 유형을 보여 주는 에이전트 메시지 |

암호화된 추론 콘텐츠는 읽지 않습니다. `input_image`와 `input_file` 같은 다른 콘텐츠 파트는 `[input_image]`처럼 유형으로 대체됩니다. 근거 출처 경로는 `[4, "output"]`처럼 항목 인덱스로 시작하며, `state`가 객체이면 `["input", 4, "output"]`처럼 `"input"`이 맨 앞에 옵니다. `instructions`의 출처 경로는 `["instructions"]`이고 문자열 `input`의 출처 경로는 `["input"]`입니다. 호출의 `arguments`에 대한 오프셋은 보낸 그대로의 문자열에서 문자를 셉니다.

### Anthropic Messages 형식

Anthropic Messages 요청의 `messages`를 리스트로 보내거나, 전체 요청 본문처럼 `messages`와 선택적 `system`이 있는 객체를 보내세요.

| 필드 또는 블록 | 해석 |
|----------------|---------|
| 문자열 또는 `text` 블록 형식의 최상위 `system` | 시스템 메시지 |
| `content`가 문자열 또는 블록인 `user`와 `assistant` 메시지 | 사용자 메시지와 에이전트 메시지 |
| `text` | 텍스트 |
| `thinking` | 에이전트 추론 |
| `id`, `name`, `input`이 있는 `tool_use` | 도구 호출 |
| `tool_use_id`와 문자열 또는 블록 형식의 `content`가 있는 `tool_result` | 새 사용자 턴이 아니라 별도의 도구 결과 메시지 |
| `image`, `document`, `redacted_thinking` 같은 그 밖의 블록 | `[image]` 같은 유형 |

근거 출처 경로는 `[2, "content", 0, "content"]`처럼 메시지 인덱스로 시작하며, `state`가 객체이면 `"messages"`가 맨 앞에 옵니다. 문자열 시스템 프롬프트의 출처 경로는 `["system"]`이고, 시스템 텍스트 블록의 출처 경로는 `["system", 0, "text"]` 같은 형태입니다. `tool_use` 블록의 `input`에 있는 숫자처럼 문자열이 아닌 도구 인수는 오프셋 없이 경로로만 인용됩니다.

### ATIF 형식

`trajectory.json` 같은 Harbor [Agent Trajectory Interchange Format](https://github.com/harbor-framework/harbor/blob/main/rfcs/0001-trajectory-format.md)(ATIF) 내보내기를 `state`로 보내세요.

| 단계 필드 | 해석 |
|------------|---------|
| `source`(`system`, `user`, `agent`) | 메시지의 역할 |
| `reasoning_content` | 추론 |
| 문자열 또는 `text`, `image`, `audio` 파트 형식의 `message` | 텍스트. 이미지와 오디오는 `[image]`와 `[audio]`로 대체됩니다 |
| 각각 `tool_call_id`, `function_name`, 객체인 `arguments`가 있는 `tool_calls` | 도구 호출. `null`은 단계에서 도구를 호출하지 않았음을 의미합니다. |
| 각각 `source_call_id`와 `content`가 있는 `observation.results` | 결과마다 도구 결과 메시지 하나 |

각 단계는 하나의 메시지가 되고, 그 뒤에 관찰 결과마다 도구 메시지가 하나씩 이어집니다. 메트릭, `extra`, 중첩된 서브에이전트 궤적 같은 다른 필드는 무시되므로 서브에이전트 궤적은 분석되지 않습니다. 근거 출처 경로는 `["steps", 1, "observation", "results", 0, "content"]`처럼 `"steps"`와 단계 인덱스로 시작합니다. 문자열이 아닌 도구 인수는 오프셋 없이 경로로만 인용됩니다.

## 형식 감지

raven-1은 다음 순서로 `state`의 형태를 확인하고 처음 일치하는 것을 사용합니다.

1. **ATIF**: `steps`가 있고 `messages`가 없는 객체.
1. **LangSmith 궤적 형식**: 역할이 `human`, `ai`, `unknown`인 메시지가 하나라도 있는 경우.
1. **Anthropic Messages**: 최상위 `system`이 있고 모든 메시지의 역할이 `user` 또는 `assistant`인 객체. Anthropic만 사용하는 콘텐츠 블록이 있어도 일치합니다. 즉 `tool_use`, `tool_result`, `thinking`, `redacted_thinking`, `document`, `search_result`, `container_upload`, `compaction`, 그 밖의 `*_tool_use` 또는 `*_tool_result` 블록, `source`가 있는 `image` 블록, 또는 `type`이 `message`인 메시지의 `text` 블록입니다. `function_call`처럼 Responses 전용 항목이 있는 리스트는 이 확인을 건너뜁니다.
1. **OpenAI Responses**: `input`이 있고 `messages`가 없는 객체. Responses만 사용하는 항목 유형이 있어도 일치합니다. 즉 `message`, `reasoning`, `function_call`, `function_call_output`, `function_call_result`, `custom_tool_call`, `custom_tool_call_output`입니다. Responses만 사용하는 콘텐츠 파트가 있어도 일치합니다. 즉 `input_text`, `output_text`, `input_image`, `input_file`입니다.
1. **OpenAI Chat Completions**: 그 밖의 모든 경우.

`user`와 `assistant` 메시지로 된 일반 텍스트 대화는 특정 형식과 일치하지 않으므로 Chat Completions로 읽습니다. 일반 텍스트로 된 Anthropic이나 Responses 대화도 같은 방식으로 분석됩니다.

다음 경우에는 요청이 `422`로 실패합니다.

- **궤적이 아님**: `state`가 단순 문자열입니다.
- **분석할 내용이 없음**: 요약이 없는 Responses `reasoning` 항목만 있는 경우처럼 궤적에 raven-1이 읽을 수 있는 콘텐츠가 없습니다.
- **형식 혼합**: Anthropic 대화의 Responses `input_text` 파트나 Responses 메시지의 Chat Completions `tool_calls`처럼 `state`에 여러 형식이 섞여 있습니다. raven-1은 일치하지 않는 블록이나 필드를 조용히 버리지 않고 요청을 거부합니다.
- **잘못된 메시지**: `tool_call_id`가 없는 Chat Completions `tool` 메시지처럼 메시지가 형식과 일치하지 않습니다.

오류의 `detail`은 모든 형식의 허용 규칙으로 시작하고, 이어서 최대 10개의 실패를 `state`에서의 위치와 함께 나열합니다.

## 제한

- **질문**: 요청당 1~10개, 지침과 기준을 포함해 질문당 최대 500토큰. 두 제한 중 하나를 넘는 요청은 422로 거부됩니다.
- **궤적 길이**: 요청 크기 제한 안에서 최대 500만 토큰. raven-1은 질문과 가장 관련 있는 구절을 바탕으로 답합니다.
- **요청 크기**: 40 MB. 더 큰 요청은 413으로 거부됩니다.
- **모델**: 알 수 없는 `model` 값은 422로 거부됩니다. 모델 백엔드에 연결할 수 없으면 게이트웨이가 502를 반환합니다.
- **청구**: `usage.input_tokens`는 청구 대상 토큰 수입니다. 200,000개를 넘는 입력 토큰은 전체 요율의 5분의 1로 청구됩니다. 조정하지 않은 수는 `usage.input_token_details.total_tokens`에 있습니다.

## 데이터 처리

raven-1은 데이터 무보존(zero data retention, ZDR)을 준수합니다. raven-1을 실행하는 인프라는 처리하는 궤적, 질문, 답변을 저장하지 않습니다. raven-1은 LangChain과 [하위 처리자](https://trust.langchain.com/subprocessors)가 미국에서 호스팅하므로 raven-1로 보내는 데이터는 미국에서 처리됩니다. 다른 게이트웨이 요청과 마찬가지로 직접 호출은 워크스페이스의 게이트웨이 프로젝트에 추적됩니다. 트레이스 콘텐츠는 기본적으로 꺼져 있으므로, 데이터 정책이 [트레이스 콘텐츠 저장](llm-gateway-data-policy.md#store-trace-content)을 켜지 않는 한 이 트레이스에는 메타데이터만 기록됩니다.

raven-1이 저장하는 항목, 학습, 규정 준수에 대해서는 [raven-1 보안](online-evaluations-trajectory-model-security.md)을 참고하세요.

## 함께 보기

- [OpenRouter에서 raven-1 사용하기](trajectory-model-openrouter.md): LangSmith 계정 없이 OpenRouter API 키로 raven-1을 호출합니다.
- [Vercel AI Gateway에서 raven-1 사용하기](trajectory-model-vercel.md): LangSmith 계정 없이 Vercel API 키로 raven-1을 호출합니다.
- [궤적 모델 온라인 평가자 설정하기](https://docs.langchain.com/langsmith/online-evaluations-trajectory-model): 코드를 작성하지 않고 raven-1로 LangSmith 스레드를 평가합니다.
- [LLM Gateway의 결정 모델](llm-gateway-decision-models.md): LLM Gateway를 통해 TypeSafe와 OpenAI 결정 모델을 호출합니다.
- [LLM Gateway 인증하기](llm-gateway-authentication.md): API 키 유형과 각 클라이언트가 보내는 헤더.
