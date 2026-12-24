<!-- 원문: https://docs.langchain.com/langsmith/data-plane | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# LangSmith 데이터 플레인

*데이터 플레인*(data plane)은 [Agent Server](agent-server.md)(배포), 이를 지원하는 인프라, [LangSmith 컨트롤 플레인](control-plane.md)의 업데이트를 계속 폴링하는 리스너 애플리케이션으로 이루어집니다.

## 서버 인프라

[Agent Server](agent-server.md) 자체 외에 각 서버의 다음 인프라 구성 요소도 넓은 의미의 "데이터 플레인"에 포함됩니다.

- **PostgreSQL**: 사용자, 실행, 메모리 데이터의 영속성 계층.
- **Redis**: 통신과 워커용 임시 메타데이터.
- **비밀 저장소**: 환경 비밀의 안전한 관리.
- **오토스케일러**: 부하에 따라 서버 컨테이너를 확장.

## 리스너 애플리케이션

데이터 플레인 리스너 애플리케이션은 주기적으로 [컨트롤 플레인 API](control-plane.md#control-plane-api)를 호출해 다음을 수행합니다.

* 새 배포를 만들어야 하는지 판단합니다.
* 기존 배포를 업데이트해야 하는지(즉, 새 리비전) 판단합니다.
* 기존 배포를 삭제해야 하는지 판단합니다.

다시 말해 데이터 플레인 리스너는 컨트롤 플레인의 최신 상태(원하는 상태)를 읽고, 진행 중인 배포(현재 상태)를 최신 상태와 일치하도록 조정하는 조치를 취합니다.

## PostgreSQL

PostgreSQL은 서버 리소스(스레드, 실행, 어시스턴트, 크론)와 [장기 메모리 저장소](https://docs.langchain.com/oss/python/langgraph/persistence#memory-store)에 저장된 항목을 보관합니다. [체크포인트](https://docs.langchain.com/oss/python/langgraph/persistence)(그래프 실행 상태)의 기본 백엔드이기도 합니다. 선택적으로 체크포인트를 MongoDB에 저장할 수 있습니다. [체크포인터 백엔드 구성하기](configure-checkpointer.md)를 참고하세요. PostgreSQL은 체크포인터 백엔드와 관계없이 항상 필요합니다.

## Redis

Redis는 각 Agent Server에서 서버와 큐 워커가 통신하는 수단이자 임시 메타데이터를 저장하는 곳으로 사용됩니다. Redis에는 사용자 데이터나 실행 데이터가 저장되지 않습니다.

### 통신

Agent Server의 모든 실행은 각 배포에 속한 백그라운드 워커 풀이 실행합니다. 이 실행들에 (취소와 출력 스트리밍 같은) 일부 기능을 제공하려면 서버와 특정 실행을 처리하는 워커 사이에 양방향 통신 채널이 필요합니다. 그 통신을 구성하는 데 Redis를 사용합니다.

1. Redis 리스트는 새 실행이 만들어지는 즉시 워커를 깨우는 메커니즘으로 사용됩니다. 이 리스트에는 센티널 값만 저장되며 실제 실행 정보는 저장되지 않습니다. 그런 다음 워커가 PostgreSQL에서 실행 정보를 조회합니다.
2. Redis 문자열과 Redis PubSub 채널의 조합은 서버가 실행 취소 요청을 해당 워커에 전달하는 데 사용됩니다.
3. Redis PubSub 채널은 실행이 처리되는 동안 워커가 에이전트의 스트리밍 출력을 브로드캐스트하는 데 사용됩니다. 서버에 열려 있는 모든 `/stream` 요청은 이 채널을 구독하고 이벤트가 도착하는 대로 응답으로 전달합니다. 이벤트는 어떤 시점에도 Redis에 저장되지 않습니다.

### 임시 메타데이터

Agent Server의 실행은 특정 실패(현재는 실행 중에 발생한 일시적인 PostgreSQL 오류만 해당)에 대해 재시도될 수 있습니다. 재시도 횟수를 제한하기 위해(현재 실행당 3회 시도로 제한) 실행이 선택될 때 시도 번호를 Redis 문자열에 기록합니다. 여기에는 ID 외에 실행별 정보가 들어 있지 않으며, 짧은 시간이 지나면 만료됩니다.

## 데이터 플레인 기능

이 절에서는 데이터 플레인의 여러 기능을 설명합니다. 플랫폼별 동작은 [Cloud 플랫폼 기능](cloud-platform-features.md) 또는 [셀프 호스팅에 배포하기](https://docs.langchain.com/langsmith/deploy-to-self-hosted-overview)를 참고하세요.

### 오토스케일링

LangSmith Cloud에서 [Dedicated 배포](cloud-platform-features.md#scaling)는 API 서버 풀과 큐 워커 풀을 따로 오토스케일링합니다. Serverless 배포는 레플리카 0개와 1개 사이에서 확장됩니다.

셀프 호스팅 데이터 플레인에서 오토스케일링은 설치된 오퍼레이터의 버전과 구성에 따라 달라집니다. 현재 오퍼레이터는 HPA 확장에 CPU를 사용합니다. KEDA가 활성화되어 있으면 별도의 큐 워커는 대기 중인 [실행](runs.md)과 진행 중인 실행도 기준으로 확장되며, 더 많은 레플리카를 요구하는 지표를 사용합니다. 어느 경로도 메모리를 확장 트리거로 사용하지 않습니다.

기본적으로 CPU 목표는 CPU 제한의 50%이며, 큐 워커에는 `queue_cpu_limit`, API 서버에는 `cpu_limit`가 적용됩니다. [오토스케일링 재정의](https://docs.langchain.com/langsmith/self-hosted-autoscaling-overrides)로 이 비율을 변경하거나 CPU 트리거를 비활성화할 수 있습니다. 컨테이너에 CPU 제한이 없으면 이 비율은 대신 CPU 요청에 적용됩니다. 기본 비율에서 `queue_cpu: 0.3`과 `queue_cpu_limit: 1.8`이면 큐 워커의 목표는 파드당 900m입니다. KEDA 백로그 목표는 구성된 워커당 작업 수의 75%이며, 내림하되 최소 1입니다.

배포가 확장되는 시점을 바꾸지 않고 CPU 요청을 낮추려면 `resource_spec`에 요청과 제한을 모두 보내세요. CPU 제한을 명시적으로 비활성화하지 않는 한, 제한을 생략하면 기본값이 요청의 2배가 되므로 요청을 낮추면 확장 목표도 낮아집니다. [리소스 사양](https://docs.langchain.com/langsmith/api-ref-control-plane#resource-spec)을 참고하세요.

축소 동작은 오토스케일러와 오퍼레이터 버전에 따라 달라집니다. 셀프 호스팅 구성에 대한 자세한 내용은 [확장을 위한 Agent Server 구성하기](https://docs.langchain.com/langsmith/agent-server-scale)를 참고하세요.

### MongoDB 체크포인팅

!!! info

    [Cloud](https://docs.langchain.com/langsmith/cloud)(외부에서 관리하는 MongoDB 인스턴스 사용)와 [독립 실행형](https://docs.langchain.com/langsmith/deploy-standalone-server) 배포에서 사용할 수 있습니다.

체크포인트 저장을 위한 대체 백엔드로 MongoDB를 사용할 수 있습니다. 구성하면 MongoDB는 체크포인트 데이터만 처리하며, 다른 모든 서버 리소스에는 여전히 PostgreSQL이 필요합니다.

설정 방법은 [체크포인터 백엔드 구성하기](configure-checkpointer.md)를 참고하세요.

### LangSmith 추적

Agent Server는 LangSmith로 트레이스를 보내도록 자동으로 구성됩니다. 각 배포 옵션에 대한 자세한 내용은 아래 표를 참고하세요.

| Cloud | 하이브리드 | 셀프 호스팅 |
|------------|------------------------|----------------------|
| 필수<br />LangSmith SaaS로 추적합니다. | 선택<br />추적을 비활성화하거나 LangSmith SaaS로 추적합니다. | 선택<br />추적을 비활성화하거나, LangSmith SaaS로 추적하거나, 셀프 호스팅 LangSmith로 추적합니다. |

### 텔레메트리

Agent Server는 청구 목적으로 텔레메트리 메타데이터를 보고하도록 자동으로 구성됩니다. 각 배포 옵션에 대한 자세한 내용은 아래 표를 참고하세요.

| Cloud | 하이브리드 | 셀프 호스팅 |
|------------|------------------------|----------------------|
| 텔레메트리를 LangSmith SaaS로 보냅니다. | 텔레메트리를 LangSmith SaaS로 보냅니다. | 폐쇄망(air-gapped) 라이선스 키는 사용량을 자체 보고합니다(감사).<br />LangSmith 라이선스 키는 텔레메트리를 LangSmith SaaS로 보냅니다. |

### 라이선스

Agent Server는 라이선스 키 검증을 수행하도록 자동으로 구성됩니다. 각 배포 옵션에 대한 자세한 내용은 아래 표를 참고하세요.

| Cloud | 하이브리드 | 셀프 호스팅 |
|------------|------------------------|----------------------|
| LangSmith API 키를 LangSmith SaaS에서 검증합니다. | LangSmith API 키를 LangSmith SaaS에서 검증합니다. | 폐쇄망 라이선스 키, 또는 LangSmith SaaS에서 검증하는 플랫폼 라이선스 키. |
