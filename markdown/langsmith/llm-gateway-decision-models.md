<!-- 원문: https://docs.langchain.com/langsmith/llm-gateway-decision-models | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 결정 모델

LangSmith LLM Gateway를 통해 TypeSafe, OpenAI, Gemini 결정 API를 호출합니다.

[결정 모델](https://docs.langchain.com/oss/python/langchain/decision-models)은 텍스트를 분류하거나 점수를 매기고, 생성된 채팅 메시지 대신 구조화된 답변을 반환합니다. [LLM Gateway](llm-gateway.md)를 통해 호출하세요. 각 모델은 자체 API를 사용합니다.

| 모델 | API | 엔드포인트 | 자격 증명 |
|-------|-----|----------|-------------|
| [TypeSafe(Jev)](#use-typesafe-jev) | System One | `/v1/systemone` | `TYPESAFE_API_KEY` 제공자 시크릿 |
| [OpenAI 결정 모델](#use-openai-decision-models) | OpenAI Decisions | `/openai/v1/decisions` | `OPENAI_API_KEY` 제공자 시크릿 |
| [Gemini Decisions](#use-gemini-decisions) | Gemini Decisions | `/gemini/v1beta/decisions` | `GOOGLE_API_KEY` 제공자 시크릿 |

이 엔드포인트에는 워크스페이스 범위의 LangSmith API 키와 일치하는 워크스페이스 [제공자 시크릿](https://docs.langchain.com/langsmith/llm-gateway-provider-authentication#add-a-provider-key)이 필요합니다. 키 유형, 권한, 각 클라이언트가 보내는 헤더는 [LLM Gateway에 인증하기](llm-gateway-authentication.md)를 참고하세요. 이 페이지의 예시를 실행하기 전에 LangSmith API 키를 설정하세요.

```bash
export LANGSMITH_API_KEY="<your-api-key>"
```

## TypeSafe(Jev) 사용하기

게이트웨이는 자체 키 사용(BYOK) 방식으로 TypeSafe 결정 모델을 지원합니다. `TYPESAFE_API_KEY`를 워크스페이스 [제공자 시크릿](https://docs.langchain.com/langsmith/llm-gateway-provider-authentication#add-a-provider-key)으로 구성하세요. 키를 만들고 LangChain 통합을 설치하려면 [TypeSafe 설정](https://docs.langchain.com/oss/python/integrations/providers/typesafe#setup)을 참고하세요.

TypeSafe(Jev)는 System One API를 사용합니다. 평가할 텍스트를 `state`에, 이름이 지정된 하나 이상의 질문을 `questions`에 전달하세요. System One은 세 가지 질문 유형을 지원합니다.

- **`noul`**: 답이 참일 확률을 반환합니다.
- **`choice`**: 상태를 제공된 옵션 중 하나로 분류합니다.
- **`score`**: 루브릭에 따라 상태에 점수를 매깁니다.

System One 응답에는 채팅 메시지가 아니라 질문 이름을 키로 하는 `answers`가 포함됩니다. 스트리밍은 지원되지 않습니다.

`typesafe/` 접두사는 워크스페이스의 TypeSafe 제공자 시크릿을 통해 요청을 라우팅합니다. SDK의 `api_key` 또는 `apiKey`로 TypeSafe API 키가 아니라 LangSmith API 키를 전달하세요. SDK에는 `/v1`이 없는 게이트웨이 기본 URL을 사용합니다.

=== "Python"

    TypeSafe SDK를 설치합니다.

    ```bash
    pip install typesafe-sdk
    ```

    ```python
    import os

    from typesafe_sdk import Noul, TypeSafeClient

    client = TypeSafeClient(
        api_key=os.environ["LANGSMITH_API_KEY"],
        base_url="https://gateway.smith.langchain.com",
    )

    response = client.system_one(
        state="Hello!",
        model="typesafe/jev-1.14.0",
        questions={
            "is_helpful": Noul(
                instructions="Does this explain what an LLM gateway does?"
            ),
        },
    )
    ```

=== "LangChain (Python)"

    `TypeSafeClassifier`로 게이트웨이를 호출하려면 `langchain-typesafe`를 설치하세요. 이 예시에는 Python 3.11 이상이 필요합니다.

    ```bash
    pip install "langchain-typesafe>=0.1.0"
    ```

    ```python
    import os

    from langchain_core.decisions import Noul
    from langchain_typesafe import TypeSafeClassifier

    classifier = TypeSafeClassifier(
        api_key=os.environ["LANGSMITH_API_KEY"],
        base_url="https://gateway.smith.langchain.com",
        model="typesafe/jev-1.14.0",
    )

    response = classifier.invoke(
        {
            "state": "Hello!",
            "questions": {
                "is_helpful": Noul(
                    instructions="Does this explain what an LLM gateway does?"
                ),
            },
        }
    )
    print(response.nouls["is_helpful"].noul)
    ```

    `TypeSafeClassifier`는 답변을 유형별로 묶습니다. 질문 이름으로 `noul` 답변을 읽으려면 `response.nouls`를 사용하세요.

=== "cURL"

    ```bash
    curl https://gateway.smith.langchain.com/v1/systemone \
        -H "Authorization: Bearer $LANGSMITH_API_KEY" \
        -H "Content-Type: application/json" \
        -d '{
          "state": "Hello!",
          "model": "typesafe/jev-1.14.0",
          "questions": {
            "is_helpful": {
              "type": "noul",
              "instructions": "Does this explain what an LLM gateway does?"
            }
          }
        }'
    ```

OpenRouter나 자체 서버처럼 다른 서버가 호스팅하는 System One 모델을 호출하려면 TypeSafe 호환 [모델 구성](llm-gateway-model-configurations.md)을 저장하세요. 그런 다음 `/v1/systemone` 요청에서 `model`을 `custom/<name>`으로 설정하세요. 게이트웨이는 구성에 지정된 API 키 시크릿을 사용하여 구성의 모델 이름을 구성된 기본 URL로 보냅니다. 기본 URL 예시는 [호환되는 결정 모델 제공자에 연결하기](compatible-decision-model-provider.md)를 참고하세요.

## OpenAI 결정 모델 사용하기

OpenAI 결정 모델은 System One과 별개로 자체 요청 및 응답 형식을 가진 OpenAI Decisions API를 사용합니다. 게이트웨이는 [직접 모델 접근](https://docs.langchain.com/langsmith/llm-gateway-direct-model-access)을 통해 OpenAI Decisions API를 지원합니다. `OPENAI_API_KEY`를 워크스페이스 [제공자 시크릿](https://docs.langchain.com/langsmith/llm-gateway-provider-authentication#add-a-provider-key)으로 구성하세요.

워크스페이스 범위의 LangSmith API 키를 사용하여 `POST /openai/v1/decisions`로 요청을 보내세요. `model`을 `openai/` 접두사 없이 네이티브 OpenAI 모델 이름으로 설정합니다.

```bash
curl https://gateway.smith.langchain.com/openai/v1/decisions \
    -H "Authorization: Bearer $LANGSMITH_API_KEY" \
    -H "Content-Type: application/json" \
    -d '{
      "model": "gpt-6-luna",
      "input": "The package arrived with a broken screen.",
      "questions": [
        {
          "type": "predicate",
          "name": "damaged",
          "instructions": "Does the customer report a damaged item?"
        }
      ]
    }'
```

게이트웨이는 네이티브 요청 및 응답 형식을 그대로 유지합니다.

```json
{
  "model": "gpt-6-luna",
  "answers": [
    {
      "type": "predicate",
      "name": "damaged",
      "probability": 1.0
    }
  ],
  "usage": {
    "input_tokens": 164,
    "input_tokens_details": {
      "cached_tokens": 0,
      "cache_write_tokens": 0
    },
    "output_tokens": 0,
    "output_tokens_details": {
      "reasoning_tokens": 0
    },
    "total_tokens": 164
  }
}
```

게이트웨이 [접근](llm-gateway-model-access-policies.md), [속도 제한](llm-gateway-rate-limit-policies.md), [예산 정책](https://docs.langchain.com/langsmith/llm-gateway-spend-policies)이 Decisions 요청에 적용되며, 토큰 사용량은 지출 상한에 집계됩니다. 게이트웨이는 각 요청을 LangSmith에 추적하며, 요청을 입력으로, 답변과 토큰 사용량을 출력으로 기록합니다.

## Gemini Decisions 사용하기

Gemini Decisions 요청을 `POST /gemini/v1beta/decisions`로 보내세요. 게이트웨이는 워크스페이스의 `GOOGLE_API_KEY` 시크릿을 사용하여 요청을 전달하고 Google의 응답과 상태 코드를 변경 없이 반환합니다. 게이트웨이는 이 요청을 LangSmith에 추적하거나 토큰을 사용량에 집계하지 않습니다. 이 엔드포인트에는 모델 접근, 속도 제한, 지출, [데이터 정책](llm-gateway-data-policy.md)을 포함한 게이트웨이 정책을 적용하지 않습니다.

## 함께 보기

- [LLM Gateway 설정하기](llm-gateway-admin-setup.md): 제공자 시크릿을 구성하고 게이트웨이 접근 권한을 부여합니다.
- [TypeSafe 통합](https://docs.langchain.com/oss/python/integrations/providers/typesafe): LangChain을 통해 TypeSafe 결정 모델을 사용합니다.
