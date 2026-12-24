<!-- 원문: https://docs.langchain.com/langsmith/llm-gateway-model-configurations | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 사용자 지정 모델 구성

LLM Gateway를 통해 저장된 모델 구성을 호출하여 사용자 지정 엔드포인트에 도달하고 폴백 체인에서 사용합니다.

!!! note

    LLM Gateway는 [베타](release-stages.md)입니다.

[모델 구성](model-configurations.md)은 제공자와 모델을 자격 증명 및 설정과 짝지은, 이름이 있고 재사용 가능한 정의입니다. 모델 ID를 `custom/<name>`으로 설정하면 LLM Gateway가 저장된 구성을 통해 요청을 라우팅할 수 있습니다. 사용자 지정 OpenAI 호환 엔드포인트처럼 제공자 접두사가 붙은 모델 ID로 지정할 수 없는 엔드포인트에 도달하려면 구성을 사용하세요.

## 게이트웨이가 사용하는 항목 이해하기

자체 키를 사용하는 게이트웨이 호출은 일반적으로 `openai/gpt-5.4-mini`처럼 제공자 접두사가 붙은 ID로 모델을 지정합니다. 모델 ID가 `custom/<name>`이면 게이트웨이는 대신 저장된 구성에서 다음을 읽습니다.

- **제공자와 모델**: 게이트웨이는 요청 본문의 `custom/<name>` 값을 대체하여 구성의 모델 이름을 업스트림으로 보냅니다.
- **제공자 자격 증명**: 게이트웨이는 구성의 범위에 따라 워크스페이스 또는 조직에서 구성에 지정된 시크릿을 읽습니다.
- **연결 설정**: 기본 URL, OpenAI 또는 Azure에 선택한 제공자 API, Vertex AI 프로젝트와 위치, Amazon Bedrock의 **Preferred Bedrock Endpoint**를 제공자가 사용하는 경우에 읽습니다. Bedrock 엔드포인트 설정은 게이트웨이만 읽습니다.

채팅 요청의 경우 요청에 출력 토큰 한도와 추론 강도 설정이 없으면 게이트웨이가 저장된 값을 기본값으로 사용합니다. 온도와 top P 같은 다른 생성 설정은 요청마다 전달하세요. 게이트웨이는 이 설정의 저장된 값을 무시합니다.

필요한 권한이 있는 관리자는 [워크스페이스](model-configurations.md#create-a-configuration) 또는 [조직](model-configurations.md#create-an-organization-scoped-configuration) 수준에서 구성을 만들 수 있습니다.

## 제공자 지원 확인하기

게이트웨이는 다음 제공자의 구성을 호출할 수 있습니다. 다른 제공자의 구성은 오류를 반환합니다.

- **사용자 지정 엔드포인트**: OpenAI 호환, Anthropic 호환, [TypeSafe 호환](compatible-decision-model-provider.md) 엔드포인트.
- **기본 제공 제공자**: Amazon Bedrock, Anthropic, Azure, Databricks, DeepSeek, Fireworks, Gemini Enterprise Agent Platform, Google Gemini, Groq, Mistral, OpenAI, TypeSafe, xAI.

일부 제공자는 게이트웨이가 호출할 때 특정 설정이 필요하거나 저장된 설정을 다르게 처리합니다.

| 제공자 | 게이트웨이 동작 및 요구 사항 |
| --- | --- |
| OpenAI 호환 | 기본 URL을 API 루트로 취급하고 `/v1`을 추가하지 않은 채 `/chat/completions` 같은 요청 경로를 덧붙입니다. 서버가 `/v1`을 기대하면 기본 URL에 포함하세요. |
| Anthropic 호환 | 입력한 URL 그대로 요청을 보내므로 `https://example.com/v1/messages`처럼 전체 Messages 엔드포인트를 입력하세요. Messages 요청만 지원합니다. |
| TypeSafe 호환 | URL에 `/v1/systemone`을 덧붙입니다. **Append /v1/systemone**을 해제하면 입력한 URL을 그대로 사용합니다. |
| Azure | Azure OpenAI와 Azure AI Foundry를 포함합니다. HTTPS 리소스 엔드포인트, 배포 이름, API 키 시크릿을 지정하세요. **Provider API**를 Anthropic Messages를 받는 Foundry 배포에는 **Messages**로, 해당 API를 지원하는 배포에는 **Chat Completion** 또는 **Responses**로 설정하세요. |
| Databricks | Databricks 토큰 시크릿과, API 경로, 내장된 자격 증명, 쿼리 문자열, 프래그먼트가 없는 HTTPS 워크스페이스 루트 URL이 필요합니다. **Databricks API route**에서 **Model Serving endpoints** 또는 **AI Gateway (MLflow API)**를 선택하세요. 둘 다 업스트림 Chat Completions 형식을 사용합니다. 게이트웨이는 OAuth, 업스트림 Responses 모드 또는 **AI Gateway (native OpenAI API)**를 사용하는 저장된 구성을 거부합니다. |
| DeepSeek, Groq, Mistral | 구성의 API 키 시크릿으로 제공자의 Chat Completions API를 호출합니다. 저장된 기본 URL은 무시합니다. |
| Gemini Enterprise Agent Platform(Vertex AI)의 Claude | Google 자격 증명, 프로젝트와 위치, Claude 모델 ID가 필요합니다. 업스트림 Messages API를 호출합니다. |

지원되는 저장된 채팅 구성은 **Model Access** 제안에서, 그리고 자체 제공자 키를 사용할 수 있다면 **Simulator**에서 찾으세요. 둘 다 현재 워크스페이스를 사용합니다. **Model Routing**에서 기본 및 폴백 선택기는 라우트에 선택된 워크스페이스를 사용합니다. DeepSeek, Groq, Mistral 구성은 이 목록에 나타나지 않지만 `custom/<name>`으로 호출할 수 있습니다.

## 게이트웨이를 통해 구성 호출하기

모델 ID로 `custom/<name>`을 사용하고, `<name>`을 구성의 정확한 이름으로 바꾸세요. 이름은 [워크스페이스](model-configurations.md#workspace-scoped-model-configurations) 또는 [조직](model-configurations.md#organization-scoped-model-configurations) 구성 목록에서 찾을 수 있습니다. 이 설정을 열 수 없으면 구성을 만든 관리자에게 이름을 물어보세요.

TypeSafe 및 TypeSafe 호환 구성에는 채팅 엔드포인트가 아니라 [System One 엔드포인트](llm-gateway-decision-models.md#use-typesafe-jev)(`POST /v1/systemone`)를 사용하세요.

다음 예시는 Responses API를 통해 저장된 채팅 구성을 호출합니다.

```bash
curl https://gateway.smith.langchain.com/v1/responses \
    -H "Authorization: Bearer $LANGSMITH_API_KEY" \
    -H "Content-Type: application/json" \
    -d '{"model":"custom/my-openai-config","input":"Hello!"}'
```

이 예시는 LangSmith Cloud의 미국 게이트웨이를 호출합니다. 다른 리전, BYOC, 셀프 호스팅 설치 환경은 [사용 가능한 환경 확인하기](llm-gateway-how-it-works.md#check-availability)를 참고하세요.

게이트웨이는 [조직 범위 구성](model-configurations.md#organization-scoped-model-configurations)을 포함하여 API 키의 워크스페이스에서 이름으로 구성을 조회하고, 구성된 제공자와 엔드포인트로 요청을 라우팅하고, 클라이언트가 사용한 [API 형식](llm-gateway-api-formats.md)으로 응답을 반환합니다. 워크스페이스 구성과 조직 범위 구성의 이름이 같으면 게이트웨이는 워크스페이스 구성을 사용합니다.

게이트웨이는 저장된 구성으로 라우팅할 때 [Feature Access](model-configurations.md#feature-access)를 확인하지 않습니다. 구성에 저장된 [OAuth 클라이언트 자격 증명](model-configurations.md#oauth-client-credentials)도 사용하지 않습니다.

저장된 구성은 `GET /v1/models` 목록에 나타나지 않으므로 구성 이름을 개발자에게 직접 공유하세요.

요청에 [모델 접근 정책](llm-gateway-model-access-policies.md#allow-saved-model-configurations)이 적용되면 정책이 저장된 모델 구성을 허용해야 하며, 그렇지 않으면 게이트웨이가 `403` 응답을 반환합니다.

모델 라우팅은 저장된 채팅 구성을 지원하지만 결정 모델 구성은 지원하지 않습니다. 저장된 채팅 구성을 폴백 체인의 기본 모델이나 백업 모델로 사용하세요. Playground 프롬프트에 자체 폴백 동작을 부여하려면 [프롬프트에 폴백 설정하기](https://docs.langchain.com/langsmith/llm-gateway-fallbacks#set-fallbacks-for-a-prompt)를 참고하세요.

## 함께 보기

- [모델 구성 관리하기](model-configurations.md): 구성을 만들고, 편집하고, 삭제합니다. OAuth 클라이언트 자격 증명을 구성하고 조직 범위 구성을 관리합니다.
- [모델 라우팅](https://docs.langchain.com/langsmith/llm-gateway-fallbacks): 실패한 요청을 백업 모델과 구성으로 재시도합니다.
- [API 형식](llm-gateway-api-formats.md): 지원되는 요청 및 응답 형식, 모델 ID 구문, 변환 동작을 알아봅니다.
