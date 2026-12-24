<!-- 원문: https://docs.langchain.com/langsmith/cloud-platform-features | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Cloud 플랫폼 기능

데이터 리전, 고정 IP 주소, 페이로드 제한, 배포 유형 등 LangSmith Agent Server의 Cloud 전용 플랫폼 기능입니다.

이 페이지에서는 [Cloud](https://docs.langchain.com/langsmith/cloud) 배포에만 적용되는 플랫폼 기능을 설명합니다. 셀프 호스팅에서 이에 해당하는 기능은 [셀프 호스팅으로 배포하기](https://docs.langchain.com/langsmith/deploy-to-self-hosted-overview)를 참고하세요.

## 데이터 리전

배포는 모든 [LangSmith Cloud 리전](https://docs.langchain.com/langsmith/cloud-regions)에서 만들 수 있습니다.

배포의 데이터 리전은 배포를 만든 LangSmith 조직의 데이터 리전에 따라 정해집니다. 배포와 배포의 기반 데이터베이스는 데이터 리전 간에 마이그레이션할 수 없습니다.

## 고정 IP 주소

2025년 1월 6일 이후에 만든 배포의 모든 트래픽은 NAT 게이트웨이를 통해 나갑니다. 이 NAT 게이트웨이에는 데이터 리전에 따라 여러 개의 고정 IP 주소가 있습니다.

### IP 주소 허용 목록에 추가하기

리전별 트래픽을 허용 목록에 추가하려면 다음 고정 IP 주소를 사용합니다.

!!! note

    다른 LangSmith 서비스는 [별도의 IP 목록](https://docs.langchain.com/langsmith/cloud-ip-allowlist#egress-from-langchain-saas)에서 외부로 나갑니다.

자동으로 업데이트하려면 <a href="/langsmith/egress-ip-addresses.json" target="_blank" rel="noopener noreferrer">송신 IP 인벤토리(JSON)</a>를 사용하세요. `service: langsmith-deployment`, 사용 중인 클라우드, 데이터 리전으로 필터링합니다. 일치하는 모든 `cidr`을 허용 목록에 추가하세요. 필드 정의와 업데이트 안내는 [송신 IP 인벤토리](https://docs.langchain.com/langsmith/cloud-ip-allowlist#egress-ip-inventory)를 참고하세요.

| GCP US | GCP EU | GCP APAC | AWS US |
| --- | --- | --- | --- |
| 35.197.29.146 | 34.90.213.236 | 34.40.236.16 | 3.13.80.97 |
| 34.145.102.123 | 34.13.244.114 | 34.40.140.88 | 3.146.216.198 |
| 34.169.45.153 | 34.32.180.189 | 34.151.88.209 | 16.59.72.244 |
| 34.82.222.17 | 34.34.69.108 | 35.189.51.120 |  |
| 35.227.171.135 | 34.32.145.240 | 34.40.172.39 |  |
| 34.169.88.30 | 34.90.157.44 | 35.189.56.87 |  |
| 34.19.93.202 | 34.141.242.180 | 35.189.17.201 |  |
| 34.19.34.50 | 34.32.141.108 | 35.244.99.196 |  |
| 34.59.244.194 | 34.12.178.175 | 34.40.149.177 |  |
| 34.9.99.224 | 34.91.192.230 | 34.40.144.104 |  |
| 34.68.27.146 | 34.32.209.237 | 34.151.130.182 |  |
| 34.41.178.137 | 34.178.128.69 | 34.116.82.199 |  |
| 34.123.151.210 | 34.7.227.11 | 34.151.71.75 |  |
| 34.135.61.140 |  |  |  |
| 34.121.166.52 |  |  |  |
| 34.31.121.70 |  |  |  |
| 136.107.81.228 |  |  |  |
| 136.107.155.54 |  |  |  |
| 8.228.118.112 |  |  |  |
| 136.70.239.145 |  |  |  |
| 8.234.246.249 |  |  |  |
| 35.221.47.168 |  |  |  |
| 136.90.3.18 |  |  |  |
| 34.48.88.158 |  |  |  |
| 136.67.157.35 |  |  |  |
| 136.69.232.150 |  |  |  |
| 34.45.36.249 |  |  |  |
| 34.121.5.92 |  |  |  |
| 34.182.176.33 |  |  |  |

## 페이로드 크기

Cloud 배포로 보내는 모든 요청의 최대 페이로드 크기는 25 MB입니다. 페이로드가 25 MB보다 큰 요청은 `413 Payload Too Large` 오류를 반환합니다.

## 배포 유형

컨트롤 플레인은 Serverless와 Dedicated 두 가지 배포 유형을 제공합니다. 각 유형은 Small, Medium, Large 세 가지 [크기](#sizes)로 사용할 수 있습니다.

!!! note

    `langgraph deploy`는 기본적으로 Serverless 배포를 만듭니다. 이전 CLI 버전에서는 0으로 축소되지 않는 레거시 Development 배포에 `dev`를, Dedicated 배포에 `prod`를 사용합니다. 레거시 `dev`는 Serverless와 같지 않습니다. [`langgraph deploy`](cli.md#deploy)를 참고하세요.

| **Agent Server 유형** | **스케일링** | **데이터베이스** | **적합한 용도** |
|---|---|---|---|
| Serverless | 비활성 상태가 지속되면 0으로 축소되고 다음 요청에 깨어남 | 공유, 멀티 테넌트 | 백그라운드 및 그 밖에 지연 시간을 허용할 수 있는 프로덕션 워크로드, 개발, 테스트 |
| Dedicated | 상시 가동, 여러 레플리카로 오토스케일링 | 전용, 자동 백업과 고가용성 제공 | 상시 용량이 필요한 지연 시간에 민감한 워크로드 |

!!! warning

    **변경할 수 없는 배포 유형**
    LangSmith는 배포를 만든 뒤 유형을 변경하는 것을 지원하지 않습니다. 다른 유형으로 옮기려면 새 배포를 만들고 [Agent Server API](https://docs.langchain.com/langsmith/server-api-ref)로 이전 배포의 데이터를 복사하거나, [지원팀](https://support.langchain.com)에 문의해 마이그레이션 도움을 받으세요. 배포의 [크기](#sizes)는 여전히 변경할 수 있습니다.

Agent Server는 두 배포 유형 모두에서 내결함성을 갖추고 있습니다. Redis나 Postgres의 일시적인 중단에서 자동으로 복구하고 실패한 백그라운드 실행을 재시도합니다.

### Serverless

Serverless 배포는 레플리카 하나를 실행하며, 유휴 상태일 때 0으로 축소되고 다음 요청에 깨어납니다. 백그라운드 에이전트, 개발, 테스트와 콜드 스타트 지연을 허용할 수 있는 프로덕션 워크로드에 적합합니다.

만들 때나 **Scaling** 대화 상자에서 **Scale down after**를 `1 hour`, `1 day`, `1 week`(기본값) 중 하나로 설정합니다. 기간이 짧으면 유휴 컴퓨팅 요금이 줄고, 길면 콜드 스타트가 줄어듭니다.

플랫폼은 10분 안에 실행될 예약된 실행과 활성화된 [cron 작업](cron-jobs.md)을 확인해 축소된 배포를 미리 시작합니다. 이렇게 하면 콜드 스타트 지연이 줄지만 준비 완료가 보장되지는 않습니다. 시작 중에 들어온 요청은 기본적으로 최대 60초 동안 기다린 뒤 시간이 초과됩니다.

레플리카는 스케일 아웃되지 않습니다. 큐 워커는 기본적으로 최대 10개의 동시 실행을 처리하며, 이 값은 [`N_JOBS_PER_WORKER`](https://docs.langchain.com/langsmith/env-var-cloud#n_jobs_per_worker)로 구성할 수 있습니다. 추가 실행은 큐에 들어갑니다.

Serverless 배포는 공유 PostgreSQL 데이터베이스에 체크포인트를 저장하며 [MongoDB 체크포인터](configure-checkpointer.md#set-up-mongodb-checkpointing)를 지원하지 않습니다.

!!! note

    0으로 축소하는 기능은 [베타](https://docs.langchain.com/langsmith/release-stages) 단계이며, 처음에는 사용량 기반 요금제의 배포에서만 사용할 수 있습니다. 요금과 전환 일정은 [청구 관리하기](https://docs.langchain.com/langsmith/billing)를 참고하세요.

### Dedicated

Dedicated 배포는 계속 켜져 있으며 API 서버 레플리카와 큐 워커 레플리카를 따로 [오토스케일링](#scaling)합니다. 각 배포에는 자동 백업, 특정 시점 복구, 고가용성을 갖춘 자체 데이터베이스가 있습니다. 상시 용량이 필요한 지연 시간에 민감한 워크로드에 적합합니다.

Dedicated 배포는 유휴 상태일 때를 포함해 런타임 컴퓨팅과 데이터베이스 용량에 대해 각각 요금이 청구됩니다. 오토스케일링은 런타임 요금을 바꾸지만 데이터베이스 요금은 바꾸지 않습니다. 요율과 예시는 [LangSmith Agent Server 청구](https://docs.langchain.com/langsmith/billing)를 참고하세요.

리소스를 더 요청하려면 [지원팀에 문의](https://support.langchain.com)하세요. 증설 여부는 사용 사례와 가용 용량에 따라 달라집니다.

## 크기

다음 표는 GCP의 LangSmith Cloud에서 청구 대상 컴퓨팅에 요청되는 vCPU와 메모리를 보여 줍니다. Redis는 어떤 배포 유형이나 크기에서도 청구되지 않으므로 제외했습니다. [컴퓨팅 청구](https://docs.langchain.com/langsmith/billing)를 참고하세요.

Serverless 배포는 API 서버와 큐 워커가 들어 있는 레플리카 하나와 별도의 Redis 컨테이너를 실행합니다.

| 컨테이너 | Serverless S | Serverless M | Serverless L |
|---|---|---|---|
| API 서버 | 0.4 vCPU / 1 GiB | 2 vCPU / 2 GiB | 4 vCPU / 4 GiB |
| 큐 워커 | 0.4 vCPU / 1 GiB | 2 vCPU / 2 GiB | 4 vCPU / 4 GiB |
| **청구 대상 런타임 합계** | **0.8 vCPU / 2 GiB** | **4 vCPU / 4 GiB** | **8 vCPU / 8 GiB** |
| 데이터베이스 | 공유, 멀티 테넌트 | 공유, 멀티 테넌트 | 공유, 멀티 테넌트 |

Dedicated 배포는 API 서버 레플리카와 큐 워커 레플리카의 개별 풀, Redis 컨테이너 하나, 자체 데이터베이스 인스턴스를 실행합니다.

| 컨테이너 | Dedicated S | Dedicated M | Dedicated L |
|---|---|---|---|
| API 서버, 레플리카당 | 1 vCPU / 2 GiB | 2 vCPU / 4 GiB | 4 vCPU / 8 GiB |
| API 서버 레플리카 | 2~10 | 2~20 | 2~40 |
| 큐 워커, 레플리카당 | 1 vCPU / 2 GiB | 2 vCPU / 4 GiB | 4 vCPU / 8 GiB |
| 큐 워커 레플리카 | 1~10 | 1~20 | 1~40 |
| **최소 청구 대상 런타임 합계** | **3 vCPU / 6 GiB** | **6 vCPU / 12 GiB** | **12 vCPU / 24 GiB** |
| 데이터베이스 인스턴스 | 1 vCPU / 4 GiB | 2 vCPU / 8 GiB | 4 vCPU / 16 GiB |
| 데이터베이스 스토리지 | 자동 확장 디스크 | 자동 확장 디스크 | 자동 확장 디스크 |

최소 청구 대상 런타임 합계에는 API 서버 레플리카 2개와 큐 워커 1개가 포함됩니다. 데이터베이스 용량은 별도로 청구되며 이 합계에 포함되지 않습니다. [오토스케일링](#scaling)은 표에 나온 레플리카당 크기로 런타임 레플리카를 추가합니다.

Dedicated 배포에서는 **Scaling** 대화 상자에서 컴퓨팅 크기와 데이터베이스 크기를 따로 설정할 수 있습니다. 크기 변경은 새 리비전으로 롤아웃되며 배포의 스레드, 체크포인트, API URL은 유지됩니다.

각 크기의 가격은 배포 비용 계산기가 포함된 [요금 페이지](https://www.langchain.com/pricing)를 참고하세요. Serverless와 Dedicated 배포의 청구 방식은 [청구 관리하기](https://docs.langchain.com/langsmith/billing)를 참고하세요.

### 하나의 배포에서 여러 에이전트 실행하기

배포 요금은 제공하는 에이전트 수가 아니라 [소비하는 리소스를 기준으로 청구](https://docs.langchain.com/langsmith/billing)됩니다. 배포 하나의 리소스로 여러 에이전트를 실행하려면 하나의 `langgraph.json`에 [여러 그래프를 정의](application-structure.md#define-multiple-graphs-in-one-deployment)하세요. 이 방식은 Dedicated에 잘 맞습니다. 자체 데이터베이스가 있는 상시 가동 인스턴스 하나로 여러 프로덕션 에이전트를 호스팅할 수 있습니다.

한 배포의 모든 그래프는 컴퓨팅, 데이터베이스, 오토스케일링, 배포 유형을 공유합니다. 또한 하나의 리비전으로 함께 배포됩니다. 에이전트에 다른 크기나 지연 시간 특성, 다른 에이전트와의 격리가 필요하다면 별도의 배포를 사용하세요.

## 데이터베이스 프로비저닝

컨트롤 플레인과 [데이터 플레인](data-plane.md) 리스너 애플리케이션이 협력해 Cloud 배포마다 Postgres 데이터베이스를 자동으로 만듭니다. 이 데이터베이스는 배포의 [지속성 계층](https://docs.langchain.com/oss/python/langgraph/persistence#memory-store) 역할을 합니다.

LangGraph 애플리케이션을 구현할 때 [체크포인터](https://docs.langchain.com/oss/python/langgraph/persistence#checkpointer-libraries)를 구성할 필요가 없습니다. 그래프에 체크포인터가 자동으로 구성됩니다. 그래프에 구성한 체크포인터는 자동으로 구성된 체크포인터로 대체됩니다.

데이터베이스에 직접 접근할 수는 없습니다. 데이터베이스에 대한 모든 접근은 [Agent Server](agent-server.md)를 통해 이루어집니다.

데이터베이스는 배포 자체를 삭제할 때까지 삭제되지 않습니다.

셀프 호스팅 배포는 [사용자 지정 PostgreSQL 구성](https://docs.langchain.com/langsmith/self-hosted-platform-features#custom-postgresql)을 참고하세요.

## 스케일링

Cloud 배포는 자동으로 오토스케일링됩니다. 큐 워커, 레플리카, 풀 크기를 직접 구성하지 않습니다.

[Serverless](#serverless)는 레플리카 0개와 1개 사이에서 스케일링됩니다.

Dedicated 배포는 [크기별 최댓값](#sizes)까지 레플리카를 추가하고 제거합니다. [API 서버](agent-server.md#runtime-architecture)와 [큐 워커](agent-server.md#runtime-architecture)는 독립적으로 스케일링되는 별개의 풀이므로, 읽기 트래픽이 실행 제출을 늦추지 않고 그 반대도 마찬가지입니다.

- **API 서버**는 CPU를 기준으로 스케일링됩니다. 목표는 CPU 제한의 50%이며, CPU 제한은 [크기 표](#sizes)에 나온 요청 vCPU의 두 배입니다. 최소 레플리카는 2개입니다.
- **큐 워커**는 CPU와 실행 백로그 가운데 더 많은 레플리카가 필요한 쪽을 기준으로 스케일링됩니다. CPU 목표는 같습니다. 백로그 목표는 대기 중인 실행과 진행 중인 실행을 세어 [`N_JOBS_PER_WORKER`](https://docs.langchain.com/langsmith/env-var-cloud#n_jobs_per_worker)의 75%를 내림한 값으로 정합니다. 기본값 10을 사용하면 목표는 레플리카당 실행 7개이며, 실행이 30개면 워커 5개가 필요합니다. 최소 레플리카는 1개입니다.

메모리는 스케일링을 트리거하지 않습니다. Redis와 데이터베이스 컴퓨팅은 오토스케일링되지 않습니다. 급격한 스케일링 변화를 피하기 위해 스케일 다운은 15분을 기다린 다음 2분마다 레플리카의 최대 10%(최소 1개)를 제거합니다. 리비전 롤아웃 중에는 일시 중지됩니다. 레플리카는 스케일 다운될 때까지 계속 [청구 대상](https://docs.langchain.com/langsmith/billing)입니다.

오토스케일링은 레플리카 수를 바꾸지만, 각 레플리카가 사용할 수 있는 CPU와 메모리는 배포의 [크기](#sizes)에 따라 고정됩니다. 배포에 CPU 부하가 지속되거나 컨테이너의 메모리가 부족해지면 더 큰 크기로 업그레이드하세요. 크기 변경은 다운타임 없이 새 리비전으로 롤아웃되며, 배포 유형은 변경할 수 없습니다.

애플리케이션 수준의 스케일링 수단(내구성 모드, 비동기 패턴, 동기 블로킹 피하기, 폴링 대신 `/join` 사용)은 셀프 호스팅과 마찬가지로 Cloud에도 적용됩니다. 기본 개념은 [셀프 호스팅의 스케일링](https://docs.langchain.com/langsmith/agent-server-scale)을 참고하세요. 그 문서의 Helm 및 리소스 구성은 Cloud에 적용되지 않습니다.

## 다음 단계

- [배포 만들기](deploy-to-cloud.md): GitHub 저장소나 `langgraph deploy` CLI로 배포합니다.
- [청구 관리하기](https://docs.langchain.com/langsmith/billing): 배포 컴퓨팅과 데이터베이스가 어떻게 청구되는지 알아봅니다.
