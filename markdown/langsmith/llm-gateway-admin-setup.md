<!-- 원문: https://docs.langchain.com/langsmith/llm-gateway-admin-setup | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# LLM Gateway 설정하기

제공자 키를 추가하고, 게이트웨이 호출 권한을 부여하고, API 키를 발급하고, 거버넌스 정책을 설정하여 조직에 LLM Gateway를 설정합니다.

!!! note

    LLM Gateway는 [베타](release-stages.md)입니다.

이 페이지에서는 관리자가 조직을 위해 [LLM Gateway](llm-gateway.md)를 준비하는 과정을 안내합니다. 제공자 연결, 접근 권한 부여, API 키 발급, 정책 설정을 다룹니다. 다음 섹션을 순서대로 완료하세요. 각 섹션은 해당 주제를 자세히 다루는 페이지로 연결됩니다.

!!! tip

    이 페이지는 다른 사용자를 위해 게이트웨이를 준비하는 관리자를 위한 것입니다. 먼저 직접 게이트웨이를 사용해 보려면 [첫 LLM Gateway 요청 보내기](llm-gateway-first-request.md)로 이동하세요.

## 셀프 호스팅 LangSmith에서 게이트웨이 활성화하기

셀프 호스팅 LangSmith에서는 다른 단계에 앞서 [Helm 차트에서 게이트웨이를 활성화](llm-gateway-self-hosted.md)하세요. 다른 배포에서는 이 섹션을 건너뛰세요.

## 제공자 키 추가하기

제공자 키를 추가하려면 해당 워크스페이스의 [시크릿 관리 권한](rbac.md#workspace-roles)이 필요합니다.

게이트웨이는 호출자의 API 키가 속한 워크스페이스에 시크릿으로 저장된 키로 각 제공자를 호출합니다. 요청을 라우팅하는 제공자마다, 그 요청을 보내는 API 키의 워크스페이스마다 키를 추가하세요. 게이트웨이는 이러한 호출에 대해 조직 제공자 키로 폴백하지 않습니다. 한 번의 설정으로 여러 워크스페이스를 처리하려면 조직에 저장된 [워크로드 ID 페더레이션](https://docs.langchain.com/langsmith/llm-gateway-provider-authentication#use-workload-identity-federation)을 사용하세요. 이는 BYOC 데이터 플레인의 워크스페이스를 제외하고, 해당 제공자에 대한 자체 자격 증명이 없는 각 워크스페이스에 적용됩니다.

제공자 키가 필요하지 않은 [Gateway Credits](llm-gateway-credits.md) 모델로만 요청을 라우팅한다면 이 섹션을 건너뛰세요.

단계와 각 제공자가 사용하는 시크릿 이름은 [제공자 키 추가하기](https://docs.langchain.com/langsmith/llm-gateway-provider-authentication#add-a-provider-key)를 참고하세요.

## 게이트웨이를 호출할 수 있는 사람 정하기

API 키로 게이트웨이를 호출하려면 `gateway:invoke` 및 `workspaces:read` 권한이 필요합니다. 워크스페이스 역할이 없는 플랜에서는 모든 사용자가 두 권한을 모두 가지므로 이 섹션을 건너뛰세요.

Enterprise 플랜에서는 [Organization Admin](rbac.md#organization-admin)이 게이트웨이를 호출하는 각 사용자에게 두 권한을 모두 포함하는 역할을 할당합니다. 어떤 기본 제공 역할에 이 권한이 포함되는지와 사용자 지정 역할을 만드는 방법은 [게이트웨이 호출 권한 부여하기](llm-gateway-authentication.md#grant-permission-to-call-the-gateway)를 참고하세요.

## 개발자가 API 키를 받는 방식 정하기

코드에서 보내는 요청은 워크스페이스 범위의 LangSmith API 키로 인증합니다. 개발자는 자신의 역할을 그대로 따르는 개인 액세스 토큰(PAT)을 직접 만들거나, 안내가 표시되면 Simulator에서 만들 수 있습니다. 공유 에이전트나 모바일 기기 관리(MDM)를 통한 전사 배포의 경우 대신 서비스 키를 만들 수 있습니다.

키 유형은 **Usage** 탭이 지출을 귀속시키는 방식도 결정합니다. 개인 액세스 토큰으로 보낸 요청은 사용자에게 집계되지만, 서비스 키로 보낸 요청은 키에만 집계됩니다. LLM 비용을 부서별로 청구할 계획이라면 키를 발급하기 전에 [비용 청구를 위해 지출 귀속시키기](llm-gateway-monitoring.md#attribute-spend-for-chargebacks)를 참고하세요.

키 유형과 범위는 [키 유형 선택하기](llm-gateway-authentication.md#choose-a-key-type)를 참고하세요. 코딩 에이전트 배포는 [코딩 에이전트 설정하기](https://docs.langchain.com/langsmith/llm-gateway-coding-agents)를 참고하세요.

## 선택 사항: 정책 설정하기

정책을 만들려면 `organization:gateway:manage` 권한이 필요하며, Organization Admin과 Organization Operator는 기본적으로 이 권한을 가집니다. 애플리케이션 버전 0.18.9 이전(Helm 차트 버전 0.18.0-rc.22 이전)의 셀프 호스팅 LangSmith에서는 대신 `organization:manage`가 필요합니다.

사용 가능한 정책은 다음과 같습니다.

| 정책 | 제어 대상 |
|--------|------------------|
| [지출 한도](https://docs.langchain.com/langsmith/llm-gateway-spend-policies) | 조직, 워크스페이스 또는 API 키 같은 범위에 대한 엄격한 상한입니다. 조직에 이미 **Policies** 탭의 기본 한도가 있을 수 있습니다. |
| [속도 제한](llm-gateway-rate-limit-policies.md) | 시간 창 안의 요청 또는 토큰 한도입니다. |
| [모델 접근](llm-gateway-model-access-policies.md) | 호출자가 사용할 수 있는 모델입니다. |
| [헤더 기반 정책](https://docs.langchain.com/langsmith/llm-gateway-header-policies) | 고객, 테넌트 또는 비용 센터 식별자 같은 사용자 지정 요청 헤더로 범위를 지정한 지출 상한, 속도 제한, 모델 접근입니다. |
| [데이터 정책](llm-gateway-data-policy.md) | 요청이 모델에 도달하기 전의 PII 및 시크릿 감지와 삭제 처리, 그리고 요청 및 응답 본문의 추적 여부입니다. |

Enterprise 플랜에서는 정책 생성, 업데이트, 삭제가 [감사 로그](https://docs.langchain.com/langsmith/audit-logs)에 기록됩니다.

## 선택 사항: 모델 라우팅 구성하기

모델 라우트는 워크스페이스에서 특정 모델 ID에 대한 요청을 어떤 모델이 처리할지 제어합니다. 라우트를 사용하여 실패한 요청을 백업 모델로 재시도하거나, 여러 모델에 트래픽을 분할하거나, 애플리케이션이 호출할 모델 별칭을 제공할 수 있습니다. 라우트를 만들려면 `organization:gateway:manage`가 필요합니다.

설정 단계, 조직에서 사용할 수 있는 라우팅 전략, 라우트를 테스트하는 방법은 [모델 라우팅](https://docs.langchain.com/langsmith/llm-gateway-fallbacks)을 참고하세요.

## 테스트 요청 보내기

설정을 확인하려면 [첫 LLM Gateway 요청 보내기](llm-gateway-first-request.md)를 따르세요. Simulator와 코드에서 요청을 보내고 그 트레이스를 보여 줍니다. 개발자에게 시작 가이드로 같은 페이지를 공유하세요.
