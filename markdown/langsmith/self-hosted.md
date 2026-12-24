<!-- 원문: https://docs.langchain.com/langsmith/self-hosted | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 셀프 호스팅 LangSmith

자체 Kubernetes 클러스터에서 LangSmith를 실행합니다. Insights와 Engine chat 같은 기본 기능을 Sandboxes와 Fleet 같은 선택 기능과 비교합니다.

!!! note

    셀프 호스팅 LangSmith는 LangChain의 가장 크고 보안에 가장 민감한 고객을 위해 설계된 Enterprise 요금제의 추가 기능입니다. 자세한 내용은 [요금](https://www.langchain.com/pricing)을 참고하세요. 자체 환경에서 LangSmith를 시험해 볼 라이선스 키가 필요하면 [영업팀에 문의](https://www.langchain.com/contact-sales)하세요.

셀프 호스팅 LangSmith는 트레이스 데이터와 운영 데이터가 자체 환경에 머물도록 LangSmith 플랫폼을 자체 인프라에서 실행합니다. LangChain이 제공하는 것과 사용자가 책임지는 것은 [셀프 호스팅 공동 책임 모델](self-hosted-shared-responsibility.md)을 참고하세요. 기본 설치에는 [관측 가능성](observability.md), [평가](evaluation.md), [프롬프트 엔지니어링](prompt-context-hub.md#prompts), [Insights](insights.md), [Engine chat](https://docs.langchain.com/langsmith/ask-engine)이 포함됩니다. 사용 사례에 필요하면 [Sandboxes](sandboxes.md), [Engine 추천과 수정](https://docs.langchain.com/langsmith/engine), [Fleet](https://docs.langchain.com/langsmith/fleet/index), [LLM Gateway](https://docs.langchain.com/langsmith/llm-gateway), [Agent Server 호스팅](deploy-to-self-hosted-overview.md)을 추가할 수 있습니다.

## 기능

| 기능 | 제공 여부 | 설정에 필요한 것 |
|---------|--------------|---------------------|
| 관측 가능성, 평가, 프롬프트 엔지니어링 | 포함됨 | [기본 설치](kubernetes.md). |
| [Insights](insights.md)와 [Engine chat](https://docs.langchain.com/langsmith/ask-engine)(이전 이름은 LangSmith Chat과 Polly) | Helm 차트 버전 0.15.1 이상에서 기본으로 활성화됨 | 기능마다 암호화 키 하나와 모델 접근 권한. [Insights와 Engine chat 구성하기](self-host-insights-chat.md)를 참고하세요. |
| [Sandboxes](https://docs.langchain.com/langsmith/enable-self-hosted-sandboxes) | 선택 사항 | EKS, GKE 또는 AKS의 KVM 지원 노드와 JuiceFS 스토리지. |
| [Engine 추천과 수정](https://docs.langchain.com/langsmith/engine-self-hosted) | 선택 사항 | Sandboxes, Engine 사용 권한이 있는 라이선스, Helm 차트 버전 0.16.0 이상. 에어갭 설치에는 Helm 차트 버전 0.17.0 이상이 필요합니다. |
| [Fleet](https://docs.langchain.com/langsmith/enable-self-hosted-fleet) | 선택 사항 | 클러스터의 Fleet 서비스. Agent Server 호스팅은 필요하지 않습니다. |
| [LLM Gateway](llm-gateway-self-hosted.md) | 선택 사항(베타) | Helm 차트 버전 0.17.1 이상. `agent-gateway` 서비스가 PostgreSQL, Redis, 다른 LangSmith 파드에 접근할 수 있어야 합니다. |
| [Agent Server 호스팅](enable-self-hosted-agent-server.md) | 선택 사항 | KEDA, 인그레스, 그리고 컨트롤 플레인과 데이터 플레인. 컨트롤 플레인 없이 Agent Server를 실행하려면 [독립형 서버](deploy-standalone-server.md)를 참고하세요. |
| [LangSmith Managed Agents](https://docs.langchain.com/langsmith/python/managed-agents-deploy#select-a-self-hosted-instance) | LangSmith v0.18 이상에서 선택 사항 | Agent Server 호스팅과 에이전트 이미지용 컨테이너 레지스트리. 연결, 샌드박스, 일정, Slack 앱에는 해당 서비스도 활성화해야 합니다. LangSmith Managed Agents CLI와 SDK v0.11 이상을 사용하세요. |

<a id="langsmith"></a>

## 아키텍처

셀프 호스팅 LangSmith 인스턴스는 여러 스토리지 서비스를 기반으로 하는 애플리케이션 서비스 모음을 실행합니다. [SmithDB](https://docs.langchain.com/langsmith/self-host-smithdb)를 활성화하면 SmithDB 서비스가 애플리케이션 안에서 실행되고, 메타스토어와 객체 스토리지가 스토리지 서비스에 추가됩니다.

![네트워크 안의 애플리케이션 서비스(SmithDB 포함)와 스토리지 서비스를 보여 주는 셀프 호스팅 LangSmith 아키텍처](../../langsmith/img/self-hosted-architecture-light.png.webp)

이 다이어그램은 백엔드, 플랫폼 백엔드, 큐, 수집 큐, Insights와 Engine chat 에이전트를 백엔드 서비스로 묶어 표시합니다. 각각에 대한 설명은 [서비스](#services) 표에 있습니다.

LangSmith UI에 접속하고 API 요청을 보내려면 [LangSmith 프런트엔드](#services) 서비스를 노출하세요. 설치 방법에 따라 로드 밸런서이거나 호스트 머신에 노출된 포트일 수 있습니다.

클라우드 제공자별 아키텍처 패턴과 모범 사례는 [AWS](aws-self-hosted.md), [GCP](gcp-self-hosted.md), [Azure](azure-self-hosted.md) 가이드를 참고하세요.

### 서비스

| 서비스 | 설명 |
|---------|-------------|
| <a id="langsmith-frontend"></a> **LangSmith 프런트엔드** | 프런트엔드는 Nginx를 사용해 LangSmith UI를 제공하고 API 요청을 다른 서버로 라우팅합니다. 애플리케이션의 진입점이며 사용자에게 노출해야 하는 유일한 구성 요소입니다. |
| <a id="langsmith-backend"></a> **LangSmith 백엔드** | 백엔드는 CRUD API 요청의 주요 진입점이며 애플리케이션 비즈니스 로직의 대부분을 처리합니다. 프런트엔드와 SDK의 요청 처리, 트레이스 수집 준비, 허브 API 지원이 포함됩니다. |
| <a id="langsmith-queue"></a> **LangSmith 큐** | 큐는 들어오는 트레이스와 피드백을 처리해 트레이스 및 피드백 데이터 저장소에 비동기로 수집되고 저장되게 합니다. 데이터 무결성을 확인하고 데이터 저장소에 성공적으로 삽입되게 하며, 데이터베이스 오류나 일시적인 데이터베이스 연결 불가 같은 상황에서 재시도를 처리합니다. |
| <a id="langsmith-ingest-queue"></a> **LangSmith 수집 큐** | 수집 큐는 큐에 들어온 실행과 피드백을 트레이스 및 피드백 데이터 저장소에 저장하는 워커입니다. 백필 같은 백그라운드 태스크도 실행합니다. |
| <a id="langsmith-platform-backend"></a> **LangSmith 플랫폼 백엔드** | 플랫폼 백엔드는 주로 인증, 실행 수집, 그 밖의 대용량 작업을 처리하는 또 하나의 중요한 서비스입니다. |
| <a id="langsmith-playground"></a> **LangSmith 플레이그라운드** | 플레이그라운드는 플레이그라운드 기능을 지원하기 위해 여러 LLM API로 요청을 전달하는 서비스입니다. 자체 사용자 지정 모델 서버에 연결하는 데도 사용할 수 있습니다. |
| <a id="langsmith-ace-arbitrary-code-execution-backend"></a> **LangSmith ACE(Arbitrary Code Execution) 백엔드** | ACE 백엔드는 안전한 환경에서 임의 코드를 실행하는 서비스입니다. LangSmith 안에서 사용자 지정 코드를 실행하는 데 사용됩니다. |
| <a id="insights-and-chat"></a> **Insights와 Engine chat 에이전트** | [Insights](insights.md)와 [Engine chat](https://docs.langchain.com/langsmith/ask-engine) 에이전트는 각각 자체 번들 PostgreSQL과 Redis를 가진 별도의 디플로이먼트로 실행됩니다. 둘 다 기본으로 활성화됩니다. [Insights와 Engine chat 구성하기](self-host-insights-chat.md)를 참고하세요. |

### 스토리지 서비스

!!! note

    LangSmith는 기본적으로 모든 스토리지 서비스를 번들로 포함합니다. 모든 스토리지 서비스를 외부 버전으로 사용하도록 구성할 수 있습니다. 프로덕션에서는 외부 스토리지 서비스를 사용하세요.

| 서비스 | 설명 |
|---------|-------------|
| <a id="clickhouse"></a> **ClickHouse** | [ClickHouse](https://clickhouse.com/docs/en/intro)는 온라인 분석 처리(OLAP)를 위한 고성능 열 지향 SQL 데이터베이스 관리 시스템(DBMS)입니다.<br/><br/>LangSmith는 ClickHouse를 트레이스와 피드백(대용량 데이터)의 기본 데이터 저장소로 사용합니다. LangSmith 0.17 이상에서는 새로 설치할 때 ClickHouse 없이 [SmithDB](https://docs.langchain.com/langsmith/self-host-smithdb)를 실행할 수 있습니다.<br/><br/>💡 [외부 ClickHouse에 연결하기](self-host-external-clickhouse.md) |
| <a id="smithdb"></a> **SmithDB** | SmithDB는 깊이 중첩된 스팬, 멀티모달 콘텐츠, 몇 시간 동안 열려 있는 스팬 같은 에이전트 트레이스 데이터를 위해 만든 선택적 열 지향 데이터 저장소입니다.<br/><br/>SmithDB는 LangSmith 0.17 이상에서 사용할 수 있습니다. 주 PostgreSQL 데이터베이스 및 Blob 스토리지와 별개로, 메타스토어용 전용 PostgreSQL 18 이상 데이터베이스와 전용 객체 스토리지 버킷이 필요합니다.<br/><br/>💡 [SmithDB 활성화하기](https://docs.langchain.com/langsmith/self-host-smithdb) - [지원 인프라 준비하기](https://docs.langchain.com/langsmith/self-host-smithdb-infrastructure) |
| <a id="postgresql"></a> **PostgreSQL** | [PostgreSQL](https://www.postgresql.org/about/)은 SQL 언어를 사용하고 확장하며, 매우 복잡한 데이터 워크로드를 안전하게 저장하고 확장하는 다양한 기능을 갖춘 강력한 오픈 소스 객체 관계형 데이터베이스 시스템입니다.<br/><br/>LangSmith는 PostgreSQL을 트랜잭션 워크로드와 운영 데이터(트레이스와 피드백을 제외한 거의 모든 것)의 기본 데이터 저장소로 사용합니다.<br/><br/>💡 [외부 PostgreSQL에 연결하기](self-host-external-postgres.md) - AWS RDS, GCP Cloud SQL, Azure Database |
| <a id="redis"></a> **Redis / Valkey** | [Redis](https://github.com/redis/redis)는 디스크에 영속화하는 강력한 인메모리 키-값 데이터베이스입니다. 데이터를 메모리에 두므로 캐싱 같은 작업에서 높은 성능을 제공합니다.<br/><br/>LangSmith는 큐와 캐싱 작업의 기반으로 Redis를 사용합니다. Redis를 그대로 대체할 수 있는 [Valkey](https://valkey.io/)도 공식 지원합니다.<br/><br/>💡 [외부 Redis 또는 Valkey에 연결하기](self-host-external-redis.md) - AWS ElastiCache, GCP Memorystore, Azure Cache |
| <a id="blob-storage"></a> **Blob 스토리지** | LangSmith는 [AWS S3](https://aws.amazon.com/s3/), [Azure Blob Storage](https://azure.microsoft.com/en-us/services/storage/blobs/), [Google Cloud Storage](https://cloud.google.com/storage)를 비롯한 여러 Blob 스토리지 제공자를 지원합니다.<br/><br/>LangSmith는 트레이스 아티팩트, 피드백 첨부 파일, 그 밖의 큰 데이터 객체 같은 큰 파일을 저장하는 데 Blob 스토리지를 사용합니다. LangSmith v0.18부터 Blob 스토리지가 필수입니다. 직접 구성하지 않으면 Helm 차트가 클러스터에 RustFS를 배포합니다. 프로덕션에서는 외부 Blob 스토리지를 사용하세요.<br/><br/>💡 [Blob 스토리지 구성하기](https://docs.langchain.com/langsmith/self-host-blob-storage) - AWS S3, GCP GCS, Azure Blob |

## 설치 절차

이 페이지는 개요입니다. 실제 설치는 [Kubernetes 설치 가이드](kubernetes.md)에서 진행하며, 선택 기능에는 별도의 설정 가이드가 있습니다.

이 페이지에서 시작해 실행 중인 인스턴스를 갖추기까지의 과정은 다음과 같습니다.

1. **기본 플랫폼 설치하기**

    [Kubernetes에 LangSmith 셀프 호스팅하기](kubernetes.md)를 처음부터 끝까지 따르세요. 사전 준비, Helm 구성, Insights와 Engine chat 암호화 키, 배포, 확인을 다룹니다. 완료하면 관측 가능성, 평가, 프롬프트 엔지니어링, Insights, Engine chat을 갖춘 LangSmith 인스턴스가 실행됩니다.

    시작하기 전에 [셀프 호스팅 의존성의 최소 버전](self-host-dependency-versions.md)을 검토하세요. 클러스터, 데이터 저장소, Helm 릴리스를 함께 프로비저닝하려면 Helm 전용 가이드 대신 [Terraform으로 배포하기](self-host-terraform.md)를 사용하세요.

    Helm 값을 직접 편집하는 대신 안내형 콘솔로 설치하려면 [Mission Control](https://docs.langchain.com/langsmith/self-hosted-mission-control#install-langsmith-with-the-guided-install)을 사용하세요. 안내형 설치에는 자체 버전 요구 사항과 스토리지 요구 사항이 있으므로 시작하기 전에 확인하세요.

2. **(선택 사항) 기능 추가하기**

    기본 플랫폼이 실행된 뒤 [기능](#features) 표에서 사용 사례에 필요한 선택 기능을 활성화하세요. [셀프 호스팅 추가 기능 구성하기](https://docs.langchain.com/langsmith/self-host-additional-features)를 참고하세요. 기본 설치로 충분하면 이 단계를 건너뛰세요.
