<!-- 원문: https://docs.langchain.com/langsmith/hybrid | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 하이브리드

Agent Server를 자체 인프라에서 셀프 호스팅하고 트레이스를 LangSmith Cloud 또는 셀프 호스팅 LangSmith 인스턴스로 보내는 LangSmith Agent Server 설정입니다.

하이브리드는 **프로덕션에서 에이전트를 배포하고 실행하는** [LangSmith Agent Server](agent-server.md)의 호스팅 설정입니다.

하이브리드 플랫폼 설정에서는 자체 인프라에서 [Agent Server](agent-server.md)를 셀프 호스팅하고 그 트레이스를 LangSmith로 보냅니다. 이때 LangSmith는 [셀프 호스팅](self-hosted.md) 인스턴스이거나 [LangSmith Cloud](cloud.md)일 수 있습니다.

이 설정을 사용하면 에이전트 워크로드가 실행되는 위치를 제어하면서 관측 가능성과 규정 준수 요구 사항에 가장 적합한 [LangSmith 플랫폼 옵션](platform-setup.md)을 선택할 수 있습니다.

## 구성 요소

| 구성 요소 | 실행 위치 | 관리 주체 |
|-----------|---------------|----------------|
| <abbr title="애플리케이션을 실행하는 서버입니다.">Agent Server</abbr> | 사용자의 인프라 | 사용자 |
| LangSmith <br></br>(추적, 평가, 프롬프트) | 사용자의 인프라에서 셀프 호스팅 또는 LangSmith SaaS | 사용자(셀프 호스팅) 또는 LangSmith(SaaS) |

!!! note

    하이브리드는 Agent Server 호스팅 설정(에이전트 서빙)입니다. 관측 가능성, 평가, 프롬프트 엔지니어링만을 위해 LangSmith를 설정하려면 [LangSmith 설정하기](platform-setup.md)를 참고하세요.

## 워크플로

1. 에이전트를 로컬에서 빌드하고 테스트합니다.
1. [자체 인프라에서 실행되는 Agent Server](#self-host-your-agent-servers)에 에이전트를 배포합니다.
1. [관측 가능성과 평가를 위해 LangSmith(셀프 호스팅 또는 SaaS)](#choose-where-traces-are-sent)로 에이전트의 트레이스를 보냅니다.

### Agent Server 셀프 호스팅하기

Docker, Docker Compose 또는 Kubernetes를 사용하여 독립형 Agent Server를 배포합니다. 사전 요구 사항, 환경 변수, 플랫폼별 안내는 [독립형 서버 가이드](deploy-standalone-server.md)를 참고하세요.

### 트레이스를 보낼 위치 선택하기

Agent Server는 `LANGSMITH_ENDPOINT` 환경 변수에 따라 LangSmith로 트레이스를 보냅니다.

- **LangSmith SaaS**: 기본값(GCP US)을 사용하려면 `LANGSMITH_ENDPOINT`를 생략하거나, 해당 리전의 엔드포인트로 설정합니다.

    | LangSmith 리전 | URL |
    | --- | --- |
    | GCP US | `https://api.smith.langchain.com` |
    | GCP EU | `https://eu.api.smith.langchain.com` |
    | GCP APAC | `https://apac.api.smith.langchain.com` |
    | AWS US | `https://aws.api.smith.langchain.com` |
    | Azure US | `https://azure.api.smith.langchain.com` |

- **셀프 호스팅 LangSmith**: `LANGSMITH_ENDPOINT`를 [셀프 호스팅 LangSmith](self-hosted.md) 인스턴스의 호스트 이름으로 설정합니다.

두 경우 모두 추적 대상 LangSmith 인스턴스에서 발급한 [LangSmith API 키](create-account-api-key.md)로 인증합니다.
