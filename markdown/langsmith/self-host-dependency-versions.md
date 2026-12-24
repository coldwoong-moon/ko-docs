<!-- 원문: https://docs.langchain.com/langsmith/self-host-dependency-versions | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 셀프 호스팅 의존성의 최소 버전

LangSmith를 셀프 호스팅하는 데 필요한 데이터베이스, 도구, 인프라의 최소 지원 버전입니다.

이 페이지는 셀프 호스팅 LangSmith가 사용하는 데이터베이스, 도구, 인프라의 최소 지원 버전을 나열합니다. 배포하거나 업그레이드하기 전에 최소 버전 이상을 설치하세요. 최소 버전보다 낮은 버전은 지원되지 않으며 설치나 런타임에서 실패할 수 있습니다.

!!! tip

    관리형 서비스(Amazon RDS, Google Cloud SQL, Azure Database 등)를 사용한다면 여기에 나열된 최소 버전 이상을 고르세요. 연결과 인증에 대한 자세한 내용은 링크된 '외부 서비스' 페이지를 참고하세요.

## 데이터 저장소

| 의존성 | 최소 버전 | 참고 |
|------------|------------------|-------|
| [PostgreSQL](self-host-external-postgres.md) | 14 | 운영 데이터를 위한 기본 관계형 저장소. LangSmith와 독립형 Agent Server 배포 모두에 필요합니다. `btree_gin`, `btree_gist`, `pgcrypto`, `citext`, `ltree`, `pg_trgm` 확장을 설치하는 데 사용됩니다. |
| [Redis](self-host-external-redis.md) | 6.2 | 큐와 캐싱에 사용됩니다. 독립형 모드와 Redis Cluster 모드를 모두 지원합니다. Agent Server 0.8.0부터 Redis 기반 실행 큐에는 Redis 6.2 이상이 필요합니다. 6.2에서 추가된 `ZADD ... LT` 플래그로 실행을 큐에 넣기 때문입니다. |
| [Valkey](self-host-external-redis.md) | 8 | Redis를 그대로 대체할 수 있도록 공식 지원됩니다. 독립형 모드와 Cluster 모드를 모두 지원합니다. |
| [ClickHouse](self-host-external-clickhouse.md) | [LangSmith Helm 차트](https://github.com/langchain-ai/helm/releases)에 지정된 버전 이상 | 트레이스와 피드백을 저장합니다. ClickHouse 24.2 이상에는 LangSmith v0.6 이상이 필요합니다. 다운그레이드는 지원되지 않습니다. |

!!! warning

    **Redis 6.2 미만과 PostgreSQL 14 미만은 지원되지 않습니다.** 더 오래된 Redis나 PostgreSQL 인스턴스를 사용하는 LangSmith 설치는 시작에 실패하거나 예측할 수 없게 동작할 수 있습니다. LangSmith를 설치하거나 업그레이드하기 전에 데이터 저장소를 업그레이드하세요.

## 컴퓨팅과 오케스트레이션 {#compute-and-orchestration}

| 의존성 | 최소 버전 | 참고 |
|------------|------------------|-------|
| [Kubernetes](kubernetes.md) | [업스트림 Kubernetes 릴리스 주기](https://kubernetes.io/releases/)에서 지원하는 모든 버전 | LangSmith는 GKE, EKS, AKS, Minikube, Kind에서 정기적으로 테스트됩니다. |
| [OpenShift](kubernetes.md) | 4.14 | LangSmith용 Kubernetes 배포판으로 지원됩니다. |
| [Helm](https://helm.sh/docs/intro/install/) | 3 | LangSmith Helm 차트를 설치하고 업그레이드하는 데 사용됩니다. |
| Docker | [Docker Compose v2](https://docs.docker.com/compose/)와 호환되는 버전 | Docker 기반 독립형 Agent Server 배포에 필요합니다. |

## LangSmith 차트와 플랫폼

| 의존성 | 최소 버전 | 참고 |
|------------|------------------|-------|
| [LangSmith Helm 차트](https://github.com/langchain-ai/helm/releases) | 최신 안정 릴리스 | 최신 안정 차트 릴리스로 고정하는 것이 좋습니다. 릴리스별 업그레이드 참고 사항은 [셀프 호스팅 변경 로그](https://docs.langchain.com/langsmith/self-hosted-changelog)를 참고하세요. |
| `https://beacon.langchain.com`으로의 이그레스 | LangSmith 0.9.0 이상 | [오프라인 모드](https://docs.langchain.com/langsmith/self-host-egress)로 실행하지 않는 한 라이선스 확인과 사용량 보고에 필요합니다. |

## 버전 요구 사항이 적용되는 곳

- PostgreSQL 14 이상: [외부 PostgreSQL 데이터베이스에 연결하기](self-host-external-postgres.md#requirements)를 참고하세요.
- Redis 6.2 이상과 Valkey 8: [외부 Redis 또는 Valkey 데이터베이스에 연결하기](self-host-external-redis.md#requirements)를 참고하세요.
- ClickHouse: [LangSmith Helm 차트](https://github.com/langchain-ai/helm/releases)에 지정된 버전 이상을 사용하세요. [외부 ClickHouse 데이터베이스에 연결하기](self-host-external-clickhouse.md#requirements)를 참고하세요.
- Kubernetes 클러스터 사전 준비: [Kubernetes에 LangSmith 셀프 호스팅하기](kubernetes.md#prerequisites)를 참고하세요.

현재 어떤 버전이 실행 중인지 확실하지 않으면 데이터베이스 관리자에게 문의하거나 클라우드 제공자의 콘솔을 참고하세요. LangSmith를 업그레이드하기 전에 의존성을 업그레이드해야 하면 해당 공급업체의 문서를 참고하세요.
