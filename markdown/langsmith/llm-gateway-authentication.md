<!-- 원문: https://docs.langchain.com/langsmith/llm-gateway-authentication | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# LLM Gateway에 인증하기

LLM Gateway 요청에 사용할 LangSmith API 키를 선택하고, 게이트웨이 호출 권한을 부여하고, 클라이언트에서 키를 보내고, 인증 오류를 해결합니다.

!!! note

    LLM Gateway는 [베타](release-stages.md)입니다.

코드에서 [LLM Gateway](llm-gateway.md)로 보내는 요청은 모델 제공자의 키가 아니라 LangSmith API 키로 인증합니다. 브라우저 인증은 [Simulator에서 요청 실행하기](llm-gateway-first-request.md#run-a-request-in-the-simulator)를 참고하세요. 이 페이지에서는 어떤 키를 사용할지, 필요한 권한이 무엇인지, 각 클라이언트가 키를 어떻게 보내는지 설명합니다.

## 두 계층 이해하기

게이트웨이 요청은 서로 다른 두 가지 인증 확인을 거칩니다.

- **클라이언트에서 게이트웨이로**: 코드는 `lsv2_`로 시작하는 LangSmith API 키를 보냅니다. 게이트웨이는 키의 권한을 확인한 다음 조직의 정책을 적용합니다.
- **게이트웨이에서 제공자로**: 게이트웨이는 LangSmith에 저장된 자격 증명으로 모델 제공자를 호출합니다. 보통 워크스페이스 시크릿으로 저장된 제공자 API 키입니다. 코드는 이 자격 증명을 보유하지 않습니다. 각 제공자가 받는 자격 증명 유형은 [제공자 인증](https://docs.langchain.com/langsmith/llm-gateway-provider-authentication)을 참고하세요.

## 키 유형 선택하기

두 종류의 [LangSmith API 키](create-account-api-key.md)로 게이트웨이를 호출할 수 있습니다.

- **[개인 액세스 토큰(PAT)](administration-overview.md#personal-access-tokens-pats)**: `lsv2_pt_` 접두사가 붙습니다. PAT는 이를 만든 사용자의 권한을 그대로 가집니다. Simulator의 **Create Gateway Key** 버튼은 PAT를 만듭니다.
- **[서비스 키](administration-overview.md#service-keys)**: `lsv2_sk_` 접두사가 붙습니다. 서비스 키는 사용자가 아니라 조직에 속합니다. [Enterprise 플랜](https://docs.langchain.com/langsmith/pricing-plans)에서는 서비스 키에 자체 워크스페이스 역할을 할당할 수 있습니다.

!!! tip

    키 유형에 따라 [지출 한도](https://docs.langchain.com/langsmith/llm-gateway-spend-policies)가 적용되는 방식이 달라집니다. 사용자 범위 지출 한도는 해당 사용자의 PAT로 보낸 요청에 적용됩니다. 같은 사용자가 만든 것이라도 서비스 키로 보낸 요청에는 적용되지 않습니다. 서비스 키를 제한하려면 해당 API 키로 범위를 지정한 지출 한도를 만드세요.

## 게이트웨이 호출 권한 부여하기

게이트웨이를 호출하려면 API 키가 속한 워크스페이스에서 `gateway:invoke`와 `workspaces:read`가 모두 필요합니다. PAT는 사용자의 역할에 이 권한이 있을 때 이를 가집니다.

어떤 역할에 포함되는지는 플랜에 따라 다릅니다.

- **[워크스페이스 역할](rbac.md#workspace-roles)이 없는 플랜**: 모든 사용자가 두 권한을 모두 포함하는 Workspace Admin 역할을 가집니다. 설정이 필요하지 않습니다.
- **Enterprise 플랜**: 기본 제공 Workspace Admin 및 Workspace Editor 역할에 두 권한이 모두 포함됩니다. 기본 제공 역할은 편집할 수 없습니다. 다른 역할을 가진 사용자에게 게이트웨이 접근 권한을 부여하려면 `gateway:invoke`와 `workspaces:read`가 있는 [사용자 지정 역할](rbac.md#custom-roles)을 만들어 할당하세요.

!!! note

    셀프 호스팅 LangSmith에서는 Workspace Editor 역할에 아직 `gateway:invoke`가 포함되지 않습니다. Workspace Editor가 게이트웨이를 호출할 수 있게 하려면 두 권한이 모두 있는 사용자 지정 역할을 할당하세요.

자체 역할이 있는 서비스 키에는 정확히 이 두 권한만 있는 기본 제공 [Gateway Invoker](rbac.md#roles-for-keys-that-langsmith-creates) 역할이나 이를 포함하는 사용자 지정 역할을 할당하세요. 역할에 `gateway:invoke`가 없는 서비스 키는 `missing permission gateway:invoke`와 함께 `403`을 받습니다.

역할은 키가 게이트웨이를 호출할 수 있는지를 제어할 뿐, 얼마나 사용하는지는 제어하지 않습니다. 지출을 제한하거나 키가 호출할 수 있는 모델을 제한하려면 [지출 한도](https://docs.langchain.com/langsmith/llm-gateway-spend-policies)와 [모델 접근 정책](llm-gateway-model-access-policies.md)을 설정하세요.

## 워크스페이스 범위 키 사용하기

하나의 워크스페이스로 범위가 지정된 LangSmith API 키를 사용하세요. 해당 워크스페이스는 게이트웨이가 읽는 제공자 시크릿, 적용되는 정책, 트레이스가 저장되는 위치를 결정합니다. PAT의 경우 키의 기본 워크스페이스입니다. Simulator에서 만든 키는 만들 당시 열려 있던 워크스페이스에 속합니다.

둘 이상의 워크스페이스에 접근할 수 있고 기본 워크스페이스가 없는 서비스 키는 각 요청의 `X-Tenant-ID` 헤더에 워크스페이스를 지정해야 합니다. 대부분의 SDK와 코딩 에이전트는 API 키만 보내므로 여기에는 워크스페이스 범위 키를 사용하세요.

## 키 보내기

게이트웨이는 다음 헤더 중 어느 것으로든 키를 받습니다.

- `Authorization: Bearer <key>`
- `X-Api-Key: <key>`
- `X-Goog-Api-Key: <key>`

각 클라이언트는 이 헤더 중 하나로 API 키를 보내므로, 클라이언트가 제공자 키를 기대하는 위치에 키를 설정하세요.

| 클라이언트 | LangSmith API 키를 설정하는 위치 | 클라이언트가 보내는 헤더 |
| --- | --- | --- |
| cURL 또는 모든 HTTP 클라이언트 | 헤더 자체 | `Authorization: Bearer` |
| OpenAI SDK, Codex | `api_key` 또는 `OPENAI_API_KEY` | `Authorization: Bearer` |
| Anthropic SDK, Claude Code | `api_key` 또는 `ANTHROPIC_API_KEY` | `X-Api-Key` |
| Google Gen AI SDK, Gemini CLI | `api_key` 또는 `GEMINI_API_KEY` | `X-Goog-Api-Key` |

[Claude 구독](https://docs.langchain.com/langsmith/llm-gateway-coding-agents#use-claude-subscription-oauth)을 사용하는 Claude Code는 예외입니다. `Authorization` 헤더에 Anthropic OAuth 토큰이 담기므로 `ANTHROPIC_CUSTOM_HEADERS`를 통해 `X-Api-Key`로 LangSmith API 키를 보냅니다.

기본 URL과 요청 예시는 [API 형식](llm-gateway-api-formats.md)과 [직접 모델 접근](https://docs.langchain.com/langsmith/llm-gateway-direct-model-access)을 참고하세요.

## 환경 변수 설정하기

[LangChain](https://docs.langchain.com/oss/python/langchain/overview) 채팅 모델과 [Deep Agents](https://docs.langchain.com/oss/python/deepagents/overview)는 환경에서 키를 읽습니다.

- `LANGSMITH_API_KEY`: LangSmith API 키이며 추적에도 사용됩니다.
- `LANGSMITH_GATEWAY`: 지원되는 채팅 모델을 게이트웨이를 통해 보내려면 `true`로 설정합니다. 자세한 내용은 [직접 모델 접근](https://docs.langchain.com/langsmith/llm-gateway-direct-model-access#configure-langchain-and-deep-agents)을 참고하세요.
- `LANGSMITH_GATEWAY_API_KEY`: 게이트웨이 요청에 `LANGSMITH_API_KEY`와 다른 키가 필요할 때 사용하는 재정의 값입니다. `gateway:invoke`가 있는 워크스페이스 범위 키라는 같은 요구 사항을 충족해야 합니다.

[Deep Agents Code](https://docs.langchain.com/oss/python/deepagents/code/overview)에는 `LANGSMITH_API_KEY`와 같은 키를 담더라도 `LANGSMITH_GATEWAY_API_KEY`가 필요합니다. `LANGSMITH_API_KEY`만 설정하면 시작 시 `No credentials found for provider`와 함께 중지됩니다.

## 인증 오류 해결하기

| 상태 및 응답 | 원인 | 해결 방법 |
| --- | --- | --- |
| `{"error":"Unauthorized"}`와 함께 `401` | 예를 들어 LangSmith API 키 대신 제공자 키(`sk-...`)를 사용하여, 요청이 LangSmith API 키 없이 게이트웨이에 도달했습니다. | 제공자 키 대신 LangSmith API 키를 보내세요. |
| OpenAI의 `Incorrect API key provided: lsv2_pt_***`나 Anthropic의 `invalid x-api-key`처럼 제공자가 보낸 `401` | 클라이언트가 게이트웨이 기본 URL을 사용하지 않아 LangSmith API 키를 제공자에게 직접 보냈습니다. | 클라이언트의 기본 URL을 게이트웨이로 설정하세요. |
| `{"error":"Forbidden"}`과 함께 `403` | LangSmith API 키가 유효하지 않습니다. | 전체 키를 복사했는지 확인하거나 새 키를 만드세요. |
| `{"error":"API key has expired"}`와 함께 `403` | LangSmith API 키의 만료일이 지났습니다. | 새 키를 만드세요. |
| `missing permission gateway:invoke`와 함께 `403` | 키의 역할에 `gateway:invoke`가 없습니다. | 관리자에게 [권한 부여](#grant-permission-to-call-the-gateway)를 요청하세요. |
| `org_scoped_key_requires_workspace`와 함께 `403` | 키가 둘 이상의 워크스페이스에 접근할 수 있고 기본 워크스페이스가 없는 서비스 키이므로, 게이트웨이가 어떤 워크스페이스를 사용할지 알 수 없습니다. | PAT나 하나의 워크스페이스로 범위가 지정된 서비스 키 같은 [워크스페이스 범위 키](#use-a-workspace-scoped-key)를 사용하세요. 클라이언트가 사용자 지정 헤더를 보낼 수 있다면 대신 요청과 함께 `X-Tenant-ID: <workspace-id>`를 보낼 수 있습니다. |

`424`, 마스킹된 제공자 키가 표시되는 오류, 또는 기본 URL이 이미 게이트웨이를 가리키는데도 발생하는 Anthropic `invalid x-api-key`의 경우, 문제는 API 키가 아니라 LangSmith에 저장된 제공자 키에 있습니다. [제공자 자격 증명 오류 해결하기](https://docs.langchain.com/langsmith/llm-gateway-provider-authentication#fix-provider-credential-errors)를 참고하세요.

정책이 차단한 요청은 [지출 한도](https://docs.langchain.com/langsmith/llm-gateway-spend-policies)의 경우 `402`를, [속도 제한](llm-gateway-rate-limit-policies.md)의 경우 `429`를 반환합니다. 응답 본문에는 정책 이름이 표시됩니다. 예를 들면 `{"type":"error","error":{"message":"request blocked by gateway policies: <POLICY_NAME>"}}`입니다.

## 함께 보기

- [제공자 인증](https://docs.langchain.com/langsmith/llm-gateway-provider-authentication): 게이트웨이가 각 제공자를 호출하는 데 사용하는 자격 증명을 저장합니다.
- [LLM Gateway 설정하기](llm-gateway-admin-setup.md): 조직의 제공자 키, 권한, 정책을 설정합니다.
- [LangSmith API 키 만들기](create-account-api-key.md): PAT 또는 서비스 키를 만듭니다.
