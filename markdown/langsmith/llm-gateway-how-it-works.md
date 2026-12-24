<!-- 원문: https://docs.langchain.com/langsmith/llm-gateway-how-it-works | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# LLM Gateway 작동 방식

LLM Gateway가 각 요청에 수행하는 작업, 업스트림 자격 증명을 확인하는 방식, 게이트웨이를 사용할 수 있는 환경을 알아봅니다.

!!! note

    LLM Gateway는 [베타](release-stages.md)입니다.

LLM Gateway는 애플리케이션과 워크스페이스에 구성된 모델 제공자 사이에 위치합니다. 호출자를 인증하고, 업스트림 라우트를 선택하고, 거버넌스 정책을 적용하고, API 형식을 변환하고, 결과를 추적합니다.

## 게이트웨이를 통과하는 요청 따라가기

게이트웨이는 표준 엔드포인트에 대한 각 요청에 다음 단계를 수행합니다. 적용되는 제공자 키, 권한, 정책은 [게이트웨이 설정](llm-gateway-admin-setup.md)에서 가져옵니다.

1. `gateway:invoke` 권한 확인을 포함하여 LangSmith API 키로 **호출자를 인증하고 인가합니다**. 자세한 내용은 [LLM Gateway에 인증하기](llm-gateway-authentication.md)를 참고하세요.
2. 구성된 [모델 라우트](https://docs.langchain.com/langsmith/llm-gateway-fallbacks)를 포함하여 엔드포인트와 모델 ID로 **라우트를 확인합니다**.
3. 워크스페이스 제공자 키나 [Gateway Credits](llm-gateway-credits.md) 자격 증명 같은 **업스트림 자격 증명을 불러옵니다**. 자세한 내용은 [제공자 인증](https://docs.langchain.com/langsmith/llm-gateway-provider-authentication)을 참고하세요.
4. **요청 전 정책을 평가합니다.** [지출](https://docs.langchain.com/langsmith/llm-gateway-spend-policies), [속도](llm-gateway-rate-limit-policies.md), [모델 접근](llm-gateway-model-access-policies.md) 제한이 요청을 차단할 수 있습니다. [데이터 보호 정책](llm-gateway-data-policy.md)은 요청 본문에 대해 실행되며, 구성된 경우 본문을 삭제 처리합니다.
5. 선택한 제공자가 다른 API 형식을 사용하면 **요청을 변환합니다**. 자세한 내용은 [변환 동작 이해하기](llm-gateway-api-formats.md#understand-translation-behavior)를 참고하세요.
6. **요청을 업스트림으로 보내고** 제공자 응답을 받거나 스트리밍합니다.
7. 클라이언트가 요청한 API 형식으로 **응답을 다시 변환하고**, 해당하는 경우 삭제 처리 자리 표시자를 복원합니다.
8. 호출자에게 **응답을 반환하고**, 사용량, 비용, 라우팅 및 정책 메타데이터, LangSmith 트레이스를 기록합니다. 자세한 내용은 [LLM Gateway 트레이스 보기](llm-gateway-traces.md)를 참고하세요.

[직접 모델 접근](https://docs.langchain.com/langsmith/llm-gateway-direct-model-access)은 5단계와 7단계를 건너뜁니다. 게이트웨이는 여전히 인증하고, 자격 증명을 확인하고, 정책을 평가하고, 호출을 추적하지만, 요청과 응답은 제공자의 네이티브 형식으로 그대로 전달합니다.

## 자격 증명 관리 방식 선택하기

게이트웨이는 모든 호출에 대해 업스트림 자격 증명을 확인합니다. 워크스페이스는 자체 제공자 키, Gateway Credits 또는 둘 다를 사용할 수 있습니다. 모든 자격 증명 소스와 청구 주체는 [제공자 인증](https://docs.langchain.com/langsmith/llm-gateway-provider-authentication#choose-a-credential-source)을 참고하세요.

## 워크스페이스 범위 이해하기

요청은 API 키가 속한 워크스페이스의 설정을 사용합니다. 각 게이트웨이 설정에는 고유한 범위가 있습니다.

- **제공자 키**: 워크스페이스 시크릿으로 저장됩니다. 제공자를 호출하는 각 워크스페이스에는 키의 자체 사본이 필요합니다.
- **모델 라우트**: 워크스페이스별로 구성됩니다. 모델 별칭을 포함한 [모델 라우트](https://docs.langchain.com/langsmith/llm-gateway-fallbacks)는 이를 구성한 워크스페이스의 API 키에서 온 요청에만 적용됩니다.
- **트레이스**: 요청을 보낸 API 키의 워크스페이스에 기록됩니다.
- **모델 구성**: 워크스페이스 안에서 또는 전체 조직에 대해 만듭니다. 조직 범위 구성은 조직 시크릿에서 제공자 키를 읽습니다. [사용자 지정 모델 구성](llm-gateway-model-configurations.md)을 참고하세요.
- **정책**: 각 [지출 한도](https://docs.langchain.com/langsmith/llm-gateway-spend-policies), [속도 제한](llm-gateway-rate-limit-policies.md), [모델 접근 정책](llm-gateway-model-access-policies.md), [데이터 정책](llm-gateway-data-policy.md)은 조직, 워크스페이스, API 키 같은 범위에 적용할 수 있습니다.

## 사용 가능한 환경 확인하기

게이트웨이는 다음에서 실행됩니다.

- 모든 LangSmith 리전의 LangSmith Cloud
- [Bring your own cloud (BYOC)](byoc.md). 모델 요청과 그 트레이스가 VPC에 머물도록 데이터 플레인 안에서 실행됩니다
- [셀프 호스팅](self-hosted.md) LangSmith

세 환경 모두 같은 API 형식, 모델 ID, 추적을 사용합니다. 호스트 이름과 경로 접두사는 다릅니다. 애플리케이션 버전 0.18.9 이전(Helm 차트 버전 0.18.0-rc.22 이전)의 셀프 호스팅 LangSmith에서는 정책을 관리하려면 `organization:gateway:manage` 대신 `organization:manage`가 필요합니다.

### 리전 게이트웨이 사용하기

`gateway.smith.langchain.com`을 LangSmith 리전의 호스트 이름으로 바꾸고, 사용하는 API 형식의 경로는 그대로 유지하세요.

| 리전 | 게이트웨이 호스트 이름 |
| --- | --- |
| GCP US | `gateway.smith.langchain.com` |
| GCP EU | `eu.gateway.smith.langchain.com` |
| GCP APAC | `apac.gateway.smith.langchain.com` |
| AWS US | `aws.gateway.smith.langchain.com` |

!!! note

    한 리전의 API 키는 다른 리전의 게이트웨이에서 동작하지 않습니다.

### BYOC 데이터 플레인 사용하기

BYOC에서는 게이트웨이 호스트 이름을 [데이터 플레인 엔드포인트](byoc-usage.md#find-your-data-plane-endpoint)로 바꾸고 경로 앞에 `/gateway`를 붙이세요.

| API 형식 | 기본 URL | 프롬프트 엔드포인트 |
| --- | --- | --- |
| OpenAI Chat Completions | `https://<data_plane_host>/gateway/v1` | `POST /chat/completions` |
| Anthropic Messages | `https://<data_plane_host>/gateway` | `POST /v1/messages` |
| OpenAI Responses | `https://<data_plane_host>/gateway/v1` | `POST /responses` |

해당 데이터 플레인의 워크스페이스로 범위가 지정된 API 키로 인증하고, [키 보내기](llm-gateway-authentication.md#send-the-key)에 나열된 헤더 중 하나로 전송하세요. 제공자 시크릿, 모델 ID, 추적은 Cloud와 똑같이 동작합니다.

!!! warning

    데이터 플레인은 기본적으로 비공개 엔드포인트로 프로비저닝되므로, 기본 URL에 도달하려면 Tailscale, AWS PrivateLink 또는 VPC 피어링 같은 비공개 연결이 필요합니다.

### 셀프 호스팅 설치 환경 사용하기

셀프 호스팅 LangSmith에서는 먼저 관리자가 [Helm 차트에서 게이트웨이를 활성화](llm-gateway-self-hosted.md)합니다. 그런 다음 게이트웨이 호스트 이름을 LangSmith 호스트 이름으로 바꾸고 경로 앞에 `/gateway`를 붙이세요.

| API 형식 | 기본 URL | 프롬프트 엔드포인트 |
| --- | --- | --- |
| OpenAI Chat Completions | `https://<your-hostname>/gateway/v1` | `POST /chat/completions` |
| Anthropic Messages | `https://<your-hostname>/gateway` | `POST /v1/messages` |
| OpenAI Responses | `https://<your-hostname>/gateway/v1` | `POST /responses` |

설치 환경의 워크스페이스로 범위가 지정된 API 키로 인증하고, [키 보내기](llm-gateway-authentication.md#send-the-key)에 나열된 헤더 중 하나로 전송하세요.

## 함께 보기

- [첫 LLM Gateway 요청 보내기](llm-gateway-first-request.md): 첫 요청을 보내고 트레이스를 확인합니다.
- [LLM Gateway 설정하기](llm-gateway-admin-setup.md): 제공자 키를 추가하고, 개발자 접근 권한을 부여하고, 정책을 설정합니다.
- [API 형식](llm-gateway-api-formats.md): 표준 엔드포인트를 통해 Chat Completions, Messages 또는 Responses를 사용합니다.
- [LLM Gateway 트레이스 보기](llm-gateway-traces.md): 게이트웨이 트레이스가 나타나는 위치와 볼 수 있는 사람을 알아봅니다.
