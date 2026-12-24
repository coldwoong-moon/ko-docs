<!-- 원문: https://docs.langchain.com/langsmith/faq | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 자주 묻는 질문

LangSmith 셀프 호스팅, SSO, SCIM, LangSmith를 사용한 LangGraph 애플리케이션 배포에 대해 자주 묻는 질문과 답변입니다.

## 관측 가능성

### *UI에서 API 키를 만들거나 사용자를 관리할 수 없습니다. 무엇이 문제인가요?*

* SSO를 설정하지 않고 LangSmith를 배포했을 가능성이 큽니다. LangSmith에서 사용자와 API 키를 관리하려면 SSO가 필요합니다. SSO 설정에 대한 자세한 내용은 [구성 절](self-host-sso.md)에서 확인할 수 있습니다.

### *로드 밸런싱/인그레스는 어떻게 동작하나요*?

* 애플리케이션/사용자에게 프런트엔드 컨테이너/서비스를 노출해야 합니다. 이것이 모든 다운스트림 서비스로의 라우팅을 처리합니다.
* 인그레스 수준에서 SSL을 종료해야 합니다. AWS ALB, GCP Load Balancer 같은 관리형 서비스나 Nginx를 사용하는 것을 권장합니다.

### *애플리케이션에 어떻게 인증할 수 있나요?*

* 현재 셀프 호스팅 솔루션은 인증 방식으로 OAuth2.0과 OIDC를 사용하는 SSO 또는 이메일과 비밀번호(기본 인증)를 지원합니다. 인증 없는 방식도 제공하지만, 프로덕션으로 옮기기 전에 SSO나 기본 인증을 설정하는 것을 강력히 권장합니다.

자세한 내용은 [SSO 구성 절](self-host-sso.md)과 [기본 인증 안내](self-host-basic-auth.md)에서 확인할 수 있습니다.

### *외부 스토리지 서비스를 사용할 수 있나요?*

* 모든 스토리지 서비스에 외부 버전을 사용하도록 LangSmith를 구성할 수 있습니다. 프로덕션 환경에서는 외부 스토리지 서비스를 사용하는 것을 강력히 권장합니다. 자세한 내용은 [구성 절](self-hosted.md)을 확인하세요.

### *애플리케이션이 제대로 동작하려면 이그레스가 필요한가요?*

배포에는 다음 몇 가지에만 이그레스가 필요합니다(대부분은 VPC 안에 둘 수 있습니다).

* 이미지 가져오기(이미지를 미러링한다면 필요하지 않을 수 있습니다)

* LLM 엔드포인트와 통신하기

* 구성한 외부 스토리지 서비스와 통신하기

* OAuth 정보 가져오기

* 구독 지표와 운영 메타데이터(오프라인 모드로 실행하지 않는 경우)

    * `https://beacon.langchain.com`으로의 이그레스가 필요합니다
    * 자세한 내용은 [이그레스](self-host-egress.md)를 참고하세요

VPC에서 그 밖의 접근을 제한하는 규칙을 설정할 수 있습니다. 참고: `X-Organization-Id`와 `X-Tenant-Id` 헤더가 백엔드 서비스까지 전달되도록 허용해야 합니다. 이 헤더는 요청이 어느 조직과 워크스페이스(이전 명칭은 "테넌트")에 대한 것인지 판단하는 데 사용됩니다.

### *애플리케이션의 리소스 요구 사항은 무엇인가요?*

* kubernetes에서는 [중간 크기 예시](https://github.com/langchain-ai/helm/blob/main/charts/langsmith/examples/medium_size.yaml)에서 볼 수 있는 최소 helm 구성을 권장합니다. docker에서는 최소 16GB RAM과 CPU 4개를 권장합니다.
* Postgres에는 최소 8GB RAM과 CPU 2개를 권장합니다.
* Redis에는 4GB RAM과 CPU 2개를 권장합니다.
* Clickhouse에는 32GB RAM과 CPU 8개를 권장합니다.

### SSO 자주 묻는 질문

#### *SAML SSO 사용자의 이메일 주소를 변경하려면 어떻게 하나요?*

일부 ID 제공자는 이메일이 바뀌어도 원래 `User ID`를 유지하지만 그렇지 않은 제공자도 있으므로, LangSmith에 중복 사용자가 생기지 않도록 다음 단계를 따르는 것을 권장합니다.

1. 조직에서 사용자를 제거합니다([사용자 관리하기](set-up-hierarchy.md#manage-users) 참고)
2. IdP에서 사용자의 이메일 주소를 변경합니다
3. 사용자가 SAML SSO로 LangSmith에 다시 로그인하게 합니다. 그러면 새 이메일 주소로 일반적인 [JIT 프로비저닝](user-management.md#just-in-time-jit-provisioning) 흐름이 시작됩니다

연결된 로그인 방법이 여러 개인 사용자의 경우 SCIM이나 다른 방법으로 이메일 주소를 변경하는 것은 현재 지원되지 않습니다. 이때 `email update not supported with linked login methods` 오류 메시지가 표시됩니다. 예를 들어 이전에 이메일/비밀번호나 Google 소셜 로그인으로 로그인한 사용자가 이후 같은 이메일 주소로 SSO를 통해 추가되었다면 이메일 주소 변경이 지원되지 않습니다. 이는 셀프 호스팅과 Cloud 모두에 적용됩니다.

#### *ID 제공자를 변경할 수 있나요?*

SAML SSO와 OIDC SSO 사이에서 옮기려면 [SAML SSO와 OIDC SSO 간 전환하기](user-management.md#switch-between-saml-and-oidc-sso)를 참고하세요. 다른 마이그레이션은 [https://support.langchain.com](https://support.langchain.com) 포털을 통해 LangChain 지원팀에 문의하세요.

#### *"405 method not allowed"는 어떻게 해결하나요?*

올바른 ACS URL을 사용하고 있는지 확인하세요: [https://auth.langchain.com/auth/v1/sso/saml/acs](https://auth.langchain.com/auth/v1/sso/saml/acs)

### SCIM 자주 묻는 질문

#### *SAML SSO 없이 SCIM을 사용할 수 있나요?*

* **Cloud**: 예. 조직이 대신 [OIDC SSO](user-management.md#set-up-oidc-sso-for-your-organization)를 사용한다면 가능합니다. Cloud 배포의 SCIM에는 SAML SSO나 OIDC SSO가 필요합니다.
* **셀프 호스팅**: 예. SCIM은 클라이언트 시크릿을 사용하는 OAuth 인증 모드에서 동작합니다.

#### *JIT 프로비저닝과 SCIM을 모두 활성화하면 어떻게 되나요?*

JIT 프로비저닝과 SCIM은 서로 충돌할 수 있습니다. 사용자 프로비저닝이 일관되게 동작하도록 SCIM을 활성화하기 전에 JIT 프로비저닝을 비활성화하는 것을 권장합니다.

#### *사용자의 역할이나 워크스페이스 접근 권한을 변경하려면 어떻게 하나요?*

IdP에서 사용자의 그룹 멤버십을 업데이트하세요. 변경 사항은 [역할 우선순위 규칙](user-management.md#role-precedence)에 따라 LangSmith에 동기화됩니다.

#### *사용자가 모든 그룹에서 제거되면 어떻게 되나요?*

IdP의 프로비저닝 해제 설정에 따라 LangSmith 조직에서 사용자의 프로비저닝이 해제됩니다.

#### *사용자 지정 그룹 이름을 사용할 수 있나요?*

예. ID 제공자가 다른 필드를 `displayName` 그룹 속성에 동기화하는 기능을 지원한다면, `description` 같은 다른 속성을 LangSmith의 `displayName`으로 사용해 ID 제공자의 그룹 이름을 자유롭게 지정할 수 있습니다. 그렇지 않으면 그룹이 LangSmith 역할과 워크스페이스에 올바르게 매핑되도록 [그룹 이름 규칙](user-management.md#group-naming-convention) 절에서 설명하는 이름 규칙을 따라야 합니다.

이름과 관계없이 IdP 그룹의 구성원을 [사용자 그룹](user-groups.md#sync-user-group-members-from-your-identity-provider)에 동기화할 수도 있습니다. 사용자 그룹의 **IdP group** 필드에 IdP 그룹의 이름을 입력하면 그 구성원이 사용자 그룹의 워크스페이스 접근 권한을 받습니다.

그룹 이름에 사용할 수 있는 문자를 제한하는 ID 제공자에 맞추기 위해 기본 콜론(`:`) 대신 [사용자 지정 구분자를 구성](user-management.md#configure-custom-separator)할 수도 있습니다(예: `-`, `_`, `&`).

#### *Okta 통합이 동작하지 않는 이유는 무엇인가요?*

Okta의 문제 해결 안내를 참고하세요: https://help.okta.com/en-us/content/topics/users-groups-profiles/usgp-group-push-troubleshoot.htm.

### *다운그레이드가 지원되나요?*

다운그레이드는 공식적으로 지원되지 않습니다. LangSmith 업그레이드에는 데이터베이스 마이그레이션을 비롯해 하위 호환되지 않는 변경이 포함될 수 있습니다. 이전 버전으로 롤백해야 한다면 [지원 포털](https://support.langchain.com)을 통해 기술 지원팀에 문의해 안내를 받으세요.

## 배포

### LangGraph를 사용하려면 LangChain을 사용해야 하나요? 차이점은 무엇인가요?

아니요. LangGraph는 복잡한 에이전트 시스템을 위한 오케스트레이션 프레임워크로, LangChain 에이전트보다 더 저수준이며 더 세밀하게 제어할 수 있습니다. LangChain은 모델 및 다른 컴포넌트와 상호작용하는 표준 인터페이스를 제공하며, 단순한 체인과 검색 흐름에 유용합니다.

### LangGraph는 다른 에이전트 프레임워크와 어떻게 다른가요?

다른 에이전트 프레임워크는 단순하고 일반적인 작업에는 쓸 수 있지만, 회사의 필요에 맞춘 복잡한 작업에는 부족합니다. LangGraph는 사용자를 하나의 블랙박스 인지 아키텍처로 제한하지 않으면서 회사 고유의 작업을 처리할 수 있는, 표현력이 더 뛰어난 프레임워크를 제공합니다.

### LangGraph가 앱의 성능에 영향을 주나요?

LangGraph는 코드에 어떤 오버헤드도 추가하지 않으며, 스트리밍 워크플로를 염두에 두고 특별히 설계되었습니다.

### LangGraph는 오픈소스인가요? 무료인가요?

예. LangGraph는 MIT 라이선스를 따르는 오픈소스 라이브러리이며 무료로 사용할 수 있습니다.

### LangGraph와 LangSmith는 어떻게 다른가요?

LangGraph는 에이전트 워크플로를 더 세밀하게 제어할 수 있게 하는 상태 유지형 오케스트레이션 프레임워크입니다. LangSmith는 에이전트를 테스트, 배포, 모니터링, 개선하기 위한, 프레임워크에 구애받지 않는 플랫폼입니다. LangSmith의 런타임인 [LangSmith Agent Server](agent-server.md)는 에이전트 UX를 구축하기 위한 정형화된 API를 갖추고 에이전트 애플리케이션을 배포하고 확장합니다. LangSmith에는 통합 개발자 UI인 [Studio](studio.md)도 포함됩니다.

| 기능            | LangGraph(오픈소스)                                   | LangSmith Agent Server                                                                        |
|---------------------|-----------------------------------------------------------|--------------------------------------------------------------------------------------------------------|
| 설명         | 에이전트 애플리케이션을 위한 상태 유지형 오케스트레이션 프레임워크 | LangGraph 애플리케이션을 배포하기 위한 확장 가능한 인프라                                           |
| SDK                | Python과 JavaScript                                     | Python과 JavaScript                                                                                  |
| HTTP API           | 없음                                                      | 있음. 상태나 장기 메모리를 조회하고 업데이트하거나 구성 가능한 어시스턴트를 만드는 데 유용 |
| 스트리밍           | 기본                                                     | 토큰 단위 메시지를 위한 전용 모드                                                             |
| 체크포인터        | 커뮤니티 기여                                     | 기본 지원                                                                               |
| 지속성 계층   | 직접 관리                                              | 효율적인 스토리지를 갖춘 관리형 Postgres                                                                |
| 배포          | 직접 관리                                              | • Cloud <br /> • 무료 셀프 호스팅 <br /> • Enterprise(유료 셀프 호스팅)                      |
| 확장성         | 직접 관리                                              | 작업 큐와 서버의 오토스케일링                                                                |
| 내결함성     | 직접 관리                                              | 자동 재시도                                                                                      |
| 동시성 제어 | 단순 스레딩                                          | 더블 텍스팅 지원                                                                                |
| 예약          | 없음                                                      | cron 예약                                                                                        |
| 모니터링          | 없음                                                      | 관측 가능성을 위해 LangSmith와 통합                                                            |
| IDE 통합     | Studio                                          | Studio                                                                                       |

### LangSmith는 오픈소스인가요?

아니요. LangSmith는 독점 소프트웨어입니다.

자세한 내용은 [LangSmith 요금 페이지](https://www.langchain.com/pricing)를 참고하세요.

### LangGraph는 도구 호출을 지원하지 않는 LLM에서도 동작하나요?

예! LangGraph는 어떤 LLM과도 함께 사용할 수 있습니다. 도구 호출을 지원하는 LLM을 사용하는 주된 이유는, LLM이 무엇을 할지 결정하게 하는 가장 편리한 방법인 경우가 많기 때문입니다. LLM이 도구 호출을 지원하지 않아도 사용할 수 있습니다. LLM의 원시 문자열 응답을 무엇을 할지에 대한 결정으로 변환하는 로직을 조금 작성하면 됩니다.

### LangGraph는 OSS LLM에서도 동작하나요?

예! LangGraph는 내부에서 어떤 LLM을 사용하는지 전혀 가리지 않습니다. 대부분의 튜토리얼에서 비공개 LLM을 사용하는 주된 이유는 도구 호출을 매끄럽게 지원하기 때문이며, OSS LLM은 그렇지 않은 경우가 많습니다. 하지만 도구 호출이 꼭 필요한 것은 아니므로([LangGraph는 도구 호출을 지원하지 않는 LLM에서도 동작하나요?](#does-langgraph-work-with-llms-that-do-not-support-tool-calling) 참고) OSS LLM과 함께 LangGraph를 얼마든지 사용할 수 있습니다.

### LangSmith에 로그인하지 않고 Studio를 사용할 수 있나요?

예! [Agent Server의 개발 버전](local-dev-testing.md)을 사용해 백엔드를 로컬에서 실행할 수 있습니다.
이 백엔드는 LangSmith의 일부로 호스팅되는 Studio 프런트엔드에 연결됩니다.
환경 변수 `LANGSMITH_TRACING=false`를 설정하면 LangSmith로 트레이스를 보내지 않습니다.

### 배포 실행(Deployment Run)이란 무엇인가요?

배포 실행은 LangSmith Agent Server를 통해 배포한 LangGraph 에이전트를 처음부터 끝까지 한 번 호출하는 것입니다. 노드와 서브그래프에는 별도로 요금이 부과되지 않습니다. 다른 LangGraph 에이전트 호출(RemoteGraph나 LangGraph SDK를 통하거나 API를 직접 사용하는 호출)은 호출되는 에이전트를 호스팅하는 배포에 별도로 부과됩니다. 휴먼 인 더 루프를 위한 인터럽트는 재개할 때 별도의 배포 실행을 만듭니다.
