<!-- 원문: https://docs.langchain.com/langsmith/llm-gateway-first-request | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 첫 LLM Gateway 요청 보내기

Simulator에서 LLM Gateway를 통해 첫 요청을 보내고, 코드에서 게이트웨이를 호출하고, 요청의 트레이스를 확인합니다.

!!! note

    LLM Gateway는 [베타](release-stages.md)입니다.

[LLM Gateway](llm-gateway.md)는 하나의 엔드포인트를 통해 여러 제공자의 모델을 호출합니다. 코드에서 하나의 [LangSmith API 키](create-account-api-key.md)를 사용하고 모델 ID를 변경하여 제공자를 전환하세요. 게이트웨이는 모델 호출을 추적하고 조직의 [정책](llm-gateway-admin-setup.md#optional-set-policies)을 적용합니다.

이 페이지의 단계에 따라 LangSmith UI의 Simulator에서 요청을 보내고, 코드에서 같은 요청을 보내고, LangSmith에서 트레이스를 확인하세요.

!!! tip

    이 페이지는 게이트웨이를 통해 요청을 보내는 개발자를 위한 것입니다. 조직의 게이트웨이를 설정한다면 [LLM Gateway 설정하기](llm-gateway-admin-setup.md)부터 시작하세요.

    아래의 Simulator 단계 대신 안내 흐름으로 첫 요청을 보내려면 **LLM Gateway**로 이동하여 **Getting Started** 탭을 선택하세요.

## 시작하기 전에

첫 요청을 보내기 전에 다음이 준비되어 있는지 확인하세요.

- **유료 플랜의 LangSmith 조직 구성원 자격.** Developer 플랜에서는 Simulator가 LangChain 호스팅 모델만 제공하며, 이는 제공자 키를 사용하는 대신 [Gateway Credits](llm-gateway-credits.md)로 청구됩니다.
- 워크스페이스에 이미 있는 경우가 아니라면 **모델 제공자의 API 키**. Simulator에 어떤 제공자가 이미 설정되어 있는지 표시됩니다.
- 코드에서 게이트웨이를 호출하기 위한 **워크스페이스 범위의 LangSmith API 키**. 워크스페이스는 적용되는 제공자 키와 정책을 결정합니다. [개인 액세스 토큰(PAT)](llm-gateway-authentication.md#choose-a-key-type)은 기본 워크스페이스를 사용합니다. 서비스 키는 단일 워크스페이스로 범위를 지정해야 합니다. 자세한 내용은 [워크스페이스 범위 키 사용하기](llm-gateway-authentication.md#use-a-workspace-scoped-key)를 참고하세요.

## Simulator에서 요청 실행하기

Simulator는 브라우저에서 게이트웨이를 통해 샘플 요청을 보내므로, 코드를 변경하기 전에 키와 모델이 동작하는지 확인할 수 있습니다.

Simulator는 로그인한 LangSmith 세션으로 요청을 인증할 수 있습니다. 게이트웨이 키를 요구하면 워크스페이스 범위의 LangSmith API 키를 사용하세요. 제공자 키는 [워크스페이스 시크릿](https://docs.langchain.com/langsmith/llm-gateway-provider-authentication#add-a-provider-key)으로 LangSmith에 유지됩니다.

요청을 실행하는 방법은 다음과 같습니다.

1. [LangSmith](https://smith.langchain.com)에서 **LLM Gateway**로 이동하여 **Simulator** 탭을 선택합니다.
1. **Model routing**에서 모델을 선택합니다.
1. **Run request**를 클릭합니다. 제공자 키가 없고 워크스페이스 시크릿을 관리할 수 있다면, Simulator가 요청을 보내기 전에 키를 추가하도록 안내합니다. 해당 권한이 없으면 요청을 실행하기 전에 워크스페이스 관리자에게 키를 추가해 달라고 요청하세요.

응답은 요청 아래에 나타납니다. 요청이 실패하면 오류를 기록하고 [문제 해결](#troubleshooting)을 참고하세요.

## 코드에서 요청 보내기

제공자를 직접 호출하는 것과 비교하면 게이트웨이 요청에서는 두 가지가 달라집니다.

- 기본 URL이 제공자의 API 대신 게이트웨이를 가리킵니다.
- API 키가 제공자의 키 대신 LangSmith API 키입니다.

요청을 보내는 방법은 다음과 같습니다.

1. 환경에 LangSmith API 키와 게이트웨이의 기본 URL을 설정합니다.

    ```bash
    export LANGSMITH_API_KEY="lsv2_..."
    export LANGSMITH_GATEWAY_BASE_URL="https://gateway.smith.langchain.com/v1"
    ```

    예시에서는 미국 게이트웨이를 사용합니다. 다른 리전에서는 호스트 이름을 [리전 게이트웨이](llm-gateway-how-it-works.md#use-a-regional-gateway)로 바꾸세요. [BYOC](llm-gateway-how-it-works.md#use-a-byoc-data-plane)에서는 데이터 플레인 URL 뒤에 `/gateway/v1`을 붙여 사용하세요. [셀프 호스팅 LangSmith](llm-gateway-self-hosted.md#make-your-first-call)에서는 LangSmith URL 뒤에 `/gateway/v1`을 붙여 사용하세요.

1. 호출할 수 있는 [모델을 나열](llm-gateway-api-formats.md#list-models)합니다.

    ```bash
    curl "$LANGSMITH_GATEWAY_BASE_URL/models" \
        -H "Authorization: Bearer $LANGSMITH_API_KEY"
    ```

    응답의 각 `id`는 모델 ID입니다. 목록에는 워크스페이스의 제공자 키와 모델 접근 정책이 반영됩니다.

1. 요청을 보냅니다. `<MODEL_ID>`를 Simulator에서 테스트한 모델처럼 목록에 있는 채팅 모델 ID로 바꾸세요.

    ```bash
    curl "$LANGSMITH_GATEWAY_BASE_URL/chat/completions" \
        -H "Authorization: Bearer $LANGSMITH_API_KEY" \
        -H "Content-Type: application/json" \
        -d '{"model":"<MODEL_ID>","messages":[{"role":"user","content":"Explain what an LLM gateway does in one sentence."}]}'
    ```

    성공한 요청은 한 문장짜리 답변이 담긴 JSON 응답을 반환합니다. 실패하면 [인증 오류 해결하기](llm-gateway-authentication.md#fix-authentication-errors)를 참고하세요.

!!! tip

    이 요청은 Chat Completions [API 형식](llm-gateway-api-formats.md)을 사용합니다. 같은 요청을 Python이나 TypeScript로, 또는 Anthropic Messages나 Responses 형식으로 보내려면 Simulator에서 형식과 언어를 선택한 다음 복사 아이콘을 클릭하세요. 복사된 코드는 배포의 게이트웨이 URL을 사용하지만 브라우저 세션은 사용하지 않습니다. 실행하기 전에 `LANGSMITH_API_KEY`를 설정하세요.

[LangChain](https://docs.langchain.com/oss/python/langchain/overview) 채팅 모델과 [Deep Agents](https://docs.langchain.com/oss/python/deepagents/overview)는 코드를 변경할 필요가 없습니다. `LANGSMITH_API_KEY`와 함께 `LANGSMITH_GATEWAY`를 `true`로 설정하면 프로세스에서 지원되는 모든 채팅 모델이 제공자의 네이티브 API 형식으로 게이트웨이를 호출합니다. 자세한 내용은 [직접 모델 접근](https://docs.langchain.com/langsmith/llm-gateway-direct-model-access#configure-langchain-and-deep-agents)을 참고하세요.

## 트레이스 보기

Simulator에서 응답 옆의 **View trace**를 클릭합니다. 코드에서 보낸 요청도 **LLM Gateway**의 같은 **Traces** 탭에 나타납니다. 기본적으로 트레이스에는 토큰 수와 비용 같은 메타데이터가 기록됩니다. 자세한 내용은 [LLM Gateway 트레이스 보기](llm-gateway-traces.md)를 참고하세요.

## 문제 해결

`401` 및 `403` 오류는 [인증 오류 해결하기](llm-gateway-authentication.md#fix-authentication-errors)를 참고하세요. `424` 오류는 [제공자 자격 증명 오류 해결하기](https://docs.langchain.com/langsmith/llm-gateway-provider-authentication#fix-provider-credential-errors)를 참고하세요.

Simulator는 권한이 없음을 오류 코드 없이 알립니다.

| 증상 | 원인 | 해결 방법 |
| --- | --- | --- |
| **Run request** 버튼이 없음 | `gateway:invoke` 권한이 없습니다. | 워크스페이스 관리자에게 권한 부여를 요청하세요. |
| Simulator가 관리자에게 문의하라고 안내함 | 제공자 키를 추가할 권한이 없습니다. | 워크스페이스 관리자에게 제공자 키 추가를 요청하세요. |

## 다음 단계

이제 게이트웨이를 통해 요청을 보낼 수 있으니 다른 기능도 살펴보세요.

- [지출 한도 설정하기](https://docs.langchain.com/langsmith/llm-gateway-spend-policies): 워크스페이스나 API 키 같은 범위의 지출을 제한합니다.
- [모델 라우팅 구성하기](https://docs.langchain.com/langsmith/llm-gateway-fallbacks): **Model Routing** 탭에서 백업 모델을 설정합니다.
- [API 형식](llm-gateway-api-formats.md): Chat Completions, Messages 또는 Responses 요청을 보냅니다.
- [코딩 에이전트 설정하기](https://docs.langchain.com/langsmith/llm-gateway-coding-agents): Claude Code, Codex, Gemini CLI 또는 Deep Agents Code를 게이트웨이를 통해 라우팅합니다.
- [Gateway Credits](llm-gateway-credits.md): 제공자 키 없이 LangChain 호스팅 모델을 호출합니다.
