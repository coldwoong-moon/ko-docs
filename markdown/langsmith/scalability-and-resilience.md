<!-- 원문: https://docs.langchain.com/langsmith/scalability-and-resilience | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 확장성과 복원력

Agent Server가 API 서버와 큐 워커를 수평으로 확장하고 종료, 충돌, Postgres나 Redis 중단에서 복구하는 방법을 알아봅니다.

Agent Server는 워크로드에 따라 수평으로 확장되도록 설계되었습니다. 서비스의 각 인스턴스는 상태 비저장이며 메모리에 리소스를 보관하지 않습니다. 서비스는 강제 종료를 포함해 인스턴스가 추가되거나 제거되는 상황을 처리합니다.

## 서버 확장성

서비스에 인스턴스를 추가하면, 앞에 로드 밸런서가 있는 한 인스턴스들이 HTTP 부하를 나누어 처리합니다. 대부분의 배포 옵션은 서비스의 로드 밸런서를 자동으로 구성합니다. 컨트롤 플레인 없이 실행되는 [독립 실행형 서버](https://docs.langchain.com/langsmith/deploy-standalone-server)에서는 로드 밸런서를 직접 추가합니다. 인스턴스는 상태 비저장이므로 어떤 로드 밸런싱 전략이든 동작하며, 세션 고정은 필요하지도 권장되지도 않습니다. 모든 서버 인스턴스는 Redis PubSub을 통해 모든 큐 인스턴스와 통신할 수 있으므로, 어느 인스턴스든 진행 중인 실행을 취소하거나 스트리밍하는 요청을 처리할 수 있습니다.

## 큐 확장성

각 워커는 정해진 수의 동시 실행(`N_JOBS_PER_WORKER`, 기본값 10)을 처리하므로, 큐 워커를 추가할 때마다 실행 처리량이 선형으로 증가합니다. 이 값은 동시에 처리되는 실행 수를 제어하며, 배포가 처리할 수 있는 API 요청 수를 제어하지는 않습니다. 각 실행의 각 시도는 단일 인스턴스가 처리하며, Postgres의 MVCC 모델이 정확히 한 번(exactly-once) 의미 체계를 보장합니다. 충돌 후 Agent Server가 실행을 복구하는 방법은 [복원력](#resilience)을 참고하세요. 일시적인 데이터베이스 오류처럼 재시도할 수 있는 오류로 시도가 실패하면 Agent Server는 실행을 다시 큐에 넣습니다. 기본적으로 첫 시도를 포함해 실행당 최대 세 번 시도합니다. 이 한도를 변경하려면 [`BG_JOB_MAX_RETRIES`](https://docs.langchain.com/langsmith/env-var-cloud#bg_job_max_retries)를 설정하세요. Agent Server는 오래 지속되는 트랜잭션이나 잠금을 사용하지 않으므로 Postgres 리소스를 더 효율적으로 사용합니다.

## 복원력

큐 워커는 실행을 처리하는 동안 주기적으로 하트비트 타임스탬프를 Postgres에 기록합니다. 배포가 Redis를 사용하면 워커는 거기에도 하트비트를 기록합니다.

인스턴스가 종료 신호(`SIGTERM`)를 받으면 종료 모드로 들어가 다음을 수행합니다.

- 새 HTTP 요청을 더 이상 받지 않습니다.
- 큐에서 더 이상 실행을 가져오지 않습니다.
- 진행 중인 실행에 완료하거나 드레인할 유예 기간을 줍니다. 유예 기간의 기본값은 180초입니다. 변경하려면 [`BG_JOB_SHUTDOWN_GRACE_PERIOD_SECS`](https://docs.langchain.com/langsmith/env-var-cloud#bg_job_shutdown_grace_period_secs)를 설정하세요.

드레인된 실행의 재개가 활성화된 Postgres 기반 배포에서, 자격을 갖춘 Python 실행은 다음 단계 경계에서 멈추고 큐로 돌아가며, 다른 워커가 각 실행을 최신 체크포인트에서 재개합니다. 드레인된 실행의 재개는 Agent Server v0.20.0rc1부터 기본적으로 켜져 있습니다. 유예 기간이 끝날 때 아직 단계 안에 있는 실행은 서버가 취소하고 재시도를 위해 큐로 돌려보냅니다. JavaScript 실행과 상태 비저장 실행은 드레인되지 않으며, 유예 기간 안에 완료되어야 합니다. 자격 조건, 버전 요구 사항, 재시도된 실행이 재개되는 방식은 [활성 실행이 있는 Agent Server 업데이트하기](agent-server-revisions.md#update-an-agent-server-with-active-runs)를 참고하세요.

서버 충돌이나 인프라 장애로 강제 종료가 발생하면 내부 스위퍼 작업이 진행 중이던 실행을 복구합니다. 스위퍼는 기본적으로 2분마다 하트비트가 만료된 진행 중 실행을 찾아, 다른 인스턴스가 가져갈 수 있도록 큐에 다시 넣습니다.

## Postgres 복원력

LangSmith가 Postgres 데이터베이스를 관리하는 배포 옵션에서 LangSmith는 주기적으로 백업하고, 자동 장애 조치를 위해 지속적으로 복제되는 대기 복제본을 유지합니다. 이 Postgres 구성은 [Cloud 배포 옵션](https://docs.langchain.com/langsmith/cloud)의 [Dedicated 배포 유형](cloud-platform-features.md#deployment-types)에서만 사용할 수 있습니다. [체크포인트를 MongoDB에 저장](configure-checkpointer.md)한다면 그 MongoDB 인스턴스는 직접 관리해야 하며, 이 Postgres 백업에는 체크포인트 데이터가 포함되지 않습니다.

Agent Server는 재시도할 수 있는 오류로 실패한 Postgres 작업을 재시도합니다. 데이터베이스가 재시작하는 동안처럼 Postgres를 잠시 사용할 수 없어도 대부분 또는 모든 트래픽은 계속 성공해야 합니다. Postgres를 계속 사용할 수 없으면 Agent Server도 사용할 수 없게 됩니다.

## Redis 복원력

Agent Server는 영속적으로 저장해야 하는 모든 데이터를 Postgres에 저장하거나, 체크포인터 백엔드로 MongoDB를 구성한 경우 체크포인트를 MongoDB에 저장합니다. 영속 데이터는 Redis에 저장하지 않습니다. Redis는 임시 메타데이터와 인스턴스 간 통신에만 사용하므로 Redis에는 내구성 요구 사항이 없습니다.

Agent Server는 재시도할 수 있는 오류로 실패한 Redis 작업을 재시도합니다. 데이터베이스가 재시작하는 동안처럼 Redis를 잠시 사용할 수 없어도 대부분 또는 모든 트래픽은 계속 성공해야 합니다. Redis를 계속 사용할 수 없으면 Agent Server도 사용할 수 없게 됩니다.

## 함께 보기

- [Agent Server](agent-server.md)
- [데이터 플레인](data-plane.md)
- [확장을 위한 Agent Server 구성하기](https://docs.langchain.com/langsmith/agent-server-scale)
- [Agent Server 오토스케일링 사용자 지정하기](https://docs.langchain.com/langsmith/self-hosted-autoscaling-overrides)
- [셀프 호스팅 LangSmith의 재해 복구](https://docs.langchain.com/langsmith/self-host-disaster-recovery)
