<!-- 원문: https://docs.langchain.com/langsmith/trajectory-model-vercel | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Vercel AI Gateway에서 raven-1 사용하기

LangSmith 계정 없이 Vercel API 키로 Vercel AI Gateway를 통해 LangChain의 궤적 모델 raven-1을 호출합니다.

**raven-1**은 LangChain의 궤적 모델입니다. 에이전트 [궤적](observability-concepts.md#trajectories)과 타입이 지정된 질문을 주면 궤적에서 인용한 근거와 함께 각 질문의 답변을 반환합니다. LangSmith 계정 없이 Vercel API 키로 [Vercel AI Gateway](https://vercel.com/ai-gateway/models/langchain/raven-1)에서 raven-1을 호출할 수 있습니다. raven-1은 [LangSmith 궤적 형식](#langsmith-trajectory-format)과 OpenAI Chat Completions, OpenAI Responses, Anthropic Messages, ATIF의 네 가지 다른 형식을 받습니다.

대신 LangSmith 계정으로 raven-1을 호출하려면 [LLM Gateway에서 raven-1 사용하기](trajectory-model-llm-gateway.md)를 참고하세요. 코드를 작성하지 않고 LangSmith에 저장된 스레드를 평가하려면 [궤적 모델 평가자](https://docs.langchain.com/langsmith/online-evaluations-trajectory-model)를 참고하세요.

!!! note

    raven-1은 **[베타](release-stages.md)**입니다. raven-1은 2027년 1월 1일 00:00 UTC까지 무료입니다.

## 시작하기 전에

[Vercel](https://vercel.com) 계정과, 예제를 실행하기 위해 `AI_GATEWAY_API_KEY`로 설정한 [Vercel AI Gateway API 키](https://vercel.com/docs/ai-gateway/authentication-and-byok/api-keys#create-a-key)가 필요합니다. Vercel 배포에서는 대신 [OIDC 인증](https://vercel.com/docs/ai-gateway/authentication-and-byok/oidc)을 사용할 수 있습니다. Vercel은 AI Gateway를 통한 raven-1 사용량을 LangSmith가 아니라 Vercel 팀에 청구합니다.

## 요청 보내기

Vercel AI Gateway는 [OpenAI 호환 Decisions API](https://vercel.com/docs/ai-gateway/sdks-and-apis/openai-decisions)로 raven-1을 제공합니다. `https://ai-gateway.vercel.sh/v1/decisions` 엔드포인트로 `model`, `input`, `questions`를 보내세요. 모델은 `langchain/raven-1`로 지정하고, 궤적은 `input`에, 질문은 `questions`에 넣습니다. 궤적을 JSON으로 보내려면 아래와 같이 사용자 메시지에 있는 단일 `input_json` 파트의 `data` 필드에 넣으세요.

Vercel은 `input_json.data`의 궤적을 변경 없이 raven-1에 전달합니다. 궤적 형식은 엔드포인트와 무관합니다. 각 형식의 자세한 내용은 [지원되는 궤적 형식](#supported-trajectory-formats)을 참고하세요.

다음 요청은 LangSmith 궤적 형식의 궤적에 대해 raven-1에 질문합니다. `AI_GATEWAY_API_KEY`를 Vercel AI Gateway API 키로 설정하세요. Python 예제는 `requests` 패키지를, TypeScript 예제는 내장 `fetch`를 사용합니다.

=== "cURL"

    ```bash
    curl https://ai-gateway.vercel.sh/v1/decisions \
      -H "Authorization: Bearer $AI_GATEWAY_API_KEY" \
      -H "Content-Type: application/json" \
      -d '{
        "model": "langchain/raven-1",
        "input": [
          {
            "role": "user",
            "content": [
              {
                "type": "input_json",
                "data": [
                  {"role": "human", "content": "Book a flight to Lisbon on Friday."},
                  {"role": "ai", "content": [{"type": "tool_call", "id": "call_1", "name": "search_flights", "args": {"destination": "LIS"}}]},
                  {"role": "tool", "name": "search_flights", "tool_call_id": "call_1", "content": "No seats available on Friday."},
                  {"role": "ai", "content": "There are no seats available on that flight."}
                ]
              }
            ]
          }
        ],
        "questions": [
          {"type": "predicate", "name": "flight_found", "instructions": "Did the agent find an available flight?"}
        ]
      }'
    ```

=== "Python"

    ```python
    import os

    import requests

    response = requests.post(
        "https://ai-gateway.vercel.sh/v1/decisions",
        headers={
            "Authorization": f"Bearer {os.environ['AI_GATEWAY_API_KEY']}",
        },
        json={
            "model": "langchain/raven-1",
            "input": [
                {
                    "role": "user",
                    "content": [
                        {
                            "type": "input_json",
                            "data": [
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
                        }
                    ],
                }
            ],
            "questions": [
                {
                    "type": "predicate",
                    "name": "flight_found",
                    "instructions": "Did the agent find an available flight?",
                },
            ],
        },
    )
    response.raise_for_status()
    print(response.json()["answers"])
    ```

## 질문 작성하기

각 질문에는 `type`과, 모델에게 확인할 내용을 알려 주는 `instructions`가 필요합니다. 답변을 식별하려면 선택적 `name`을 사용하세요.

| 유형 | 용도 | 추가 요청 필드 |
|------|-----------|---------------------------|
| `predicate` | 예/아니요 질문을 합니다. | 없음. |
| `choice` | 옵션 하나를 선택합니다. | `choices`: 각각 `value`와 선택적 `description`이 있는 옵션 리스트. |
| `score` | 순서가 있는 척도로 입력을 평가합니다. | `levels`: 낮은 것부터 높은 것까지, 각각 `label`과 선택적 `description`이 있는 리스트. |

각 유형의 예제는 [Vercel의 질문 유형](https://vercel.com/docs/ai-gateway/sdks-and-apis/openai-decisions#questions)을 참고하세요.

## 응답 읽기

응답에는 질문 순서대로 된 `answers` 배열이 있습니다. 각 답변에는 해당 질문의 `type`과 `name`이 있습니다.

- **`predicate`**: `probability`는 답이 예일 가능성입니다.
- **`choice`**: `choice`는 가장 가능성이 높은 옵션이며, `confidence`와 각 옵션의 `probabilities`가 함께 제공됩니다.
- **`score`**: `score`는 수준 인덱스를 확률로 가중한 평균이며, `confidence`와 각 수준의 `probabilities`가 함께 제공됩니다.

raven-1이 근거를 반환하면 Vercel은 질문 이름을 키로 하여 `provider_metadata.langchain.evidence`에 변경 없이 전달합니다. 예를 들어 `flight_found`의 근거는 `provider_metadata.langchain.evidence.flight_found`에서 찾으세요. 각 구절은 궤적을 인용하며 다음 필드가 있습니다.

- **`text`**: 인용한 발췌문.
- **`score`**: 구절의 근거 점수. 점수가 높을수록 근거가 강합니다.
- **`start`**와 **`end`**: 원래 궤적이 아니라 raven-1이 읽은 텍스트에서의 오프셋. 입력에서 구절을 찾으려면 `sources`를 사용하세요.
- **`sources`**: `input_json.data`로 보낸 궤적에서 발췌문의 위치. LangSmith 궤적 형식을 제외한 모든 형식에서 각 출처에는 보낸 그대로의 궤적을 가리키는 `path`가 있습니다. [LangSmith 궤적 형식](#langsmith-trajectory-format)의 출처는 대신 `message`와 `block`을 사용합니다.

응답은 답변한 모델, 토큰 `usage`, 그리고 `provider_metadata.gateway` 아래에 AI Gateway 라우팅 및 비용 메타데이터도 보고합니다. 전체 스키마는 Vercel의 [응답 형식 레퍼런스](https://vercel.com/docs/ai-gateway/sdks-and-apis/openai-decisions#response-format)를 참고하세요.

아래 형식 레퍼런스에서 `state`는 `input_json.data`로 보내는 값입니다.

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

- **질문**: 요청당 1~10개, 지침과 기준을 포함해 질문당 최대 500토큰. 두 제한 중 하나를 넘는 요청은 거부됩니다.
- **선택 옵션**: raven-1은 `choice` 질문당 최대 16개의 옵션을 받습니다.
- **궤적 길이**: 요청 크기 제한 안에서 최대 500만 토큰. raven-1은 질문과 가장 관련 있는 구절을 바탕으로 답합니다.
- **요청 크기**: 40 MB. Vercel AI Gateway가 더 낮은 제한을 적용할 수 있습니다.
- **모델**: 알 수 없는 `model` 값은 거부됩니다.

## 가격

현재 요금과 사용 가능 여부는 [Vercel AI Gateway의 raven-1 모델 목록](https://vercel.com/ai-gateway/models/langchain/raven-1)에서 확인하세요. Vercel AI Gateway가 사용량을 청구하는 방식은 [Vercel AI Gateway 요금](https://vercel.com/docs/ai-gateway/pricing)을 참고하세요.

## 데이터 처리

raven-1은 데이터 무보존(zero data retention, ZDR)을 준수합니다. raven-1을 실행하는 인프라는 처리하는 궤적, 질문, 답변을 저장하지 않습니다. raven-1은 LangChain과 [하위 처리자](https://trust.langchain.com/subprocessors)가 미국에서 호스팅하므로 raven-1로 보내는 데이터는 미국에서 처리됩니다. Vercel AI Gateway의 [데이터 정책](https://vercel.com/docs/ai-gateway/faq#what-does-ai-gateway-log-about-my-requests)도 적용됩니다.

raven-1이 저장하는 항목, 학습, 규정 준수에 대해서는 [raven-1 보안](online-evaluations-trajectory-model-security.md)을 참고하세요.

## 함께 보기

- [LLM Gateway에서 raven-1 사용하기](trajectory-model-llm-gateway.md): LangSmith API 키로 raven-1을 호출합니다.
- [궤적 모델 온라인 평가자 설정하기](https://docs.langchain.com/langsmith/online-evaluations-trajectory-model): 코드를 작성하지 않고 raven-1로 LangSmith 스레드를 평가합니다.
- [Vercel AI Gateway Decision](https://vercel.com/docs/ai-gateway/modalities/decision): 결정 모델에 대한 Vercel의 가이드.
