<!-- 원문: https://docs.langchain.com/langsmith/self-host-smithdb-architecture | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# SmithDB 아키텍처

셀프 호스팅 LangSmith에서 SmithDB와 LangSmith 구성 요소가 서로 의존하는 방식입니다.

SmithDB는 LangSmith의 트레이스 데이터 저장소입니다. LangSmith 서비스는 실행과 피드백을 받고 UI와 API를 제공합니다. 이들은 SmithDB에 직접 쓰지 않습니다. 새 데이터를 Redis의 큐에 넣으면 수집 큐 워커가 SmithDB에 기록합니다. 읽기는 SmithDB로 직접 갑니다. SmithDB는 모든 데이터를 객체 스토리지와 자체 PostgreSQL 데이터베이스인 메타스토어에 보관합니다. SmithDB 파드에는 데이터의 사본과 진행 중인 작업만 있습니다. 백그라운드에서는 컴팩션이 작은 데이터 파일을 큰 파일로 병합하고, 피드백을 파일에 기록하고, 만료되거나 삭제된 데이터를 제거해 쿼리 속도를 빠르게 유지합니다.

SmithDB가 데이터를 쓰고, 읽고, 변경하고, 컴팩션하는 방식은 [SmithDB가 데이터를 처리하는 방식](self-host-smithdb-data-paths.md)을 참고하세요.

![LangSmith 서비스와 SmithDB 서비스, 둘 사이의 의존 관계, 그리고 각각의 스토리지.](../../langsmith/img/overview.svg)

## 구성 요소

| 구성 요소 | 설명 |
|---|---|
| 프런트엔드 | LangSmith UI를 제공합니다. |
| 백엔드 | LangSmith API의 대부분을 제공합니다. |
| 플랫폼 백엔드 | 클라이언트에서 실행과 피드백을 받아 기록하도록 큐에 넣습니다. 트레이스 쿼리를 SmithDB로 보냅니다. |
| 큐 | 온라인 평가를 포함한 자동화 규칙을 실행합니다. |
| 수집 큐 | 큐에 들어온 실행, 피드백, 삭제를 SmithDB에 기록합니다. |
| SmithDB 클러스터 관리자 | 관련된 요청이 같은 파드로 가도록 어느 SmithDB 파드가 어떤 요청을 처리할지 결정합니다. |
| SmithDB 쿼리 | 쿼리에 응답하고 피드백과 삭제를 적용합니다. 선택적 [쿼리 풀](#query-pools)이 주 쿼리 파드에서 무거운 작업을 덜어 내어 UI와 API 읽기를 빠르게 유지합니다. |
| SmithDB 수집 | 새 실행과 실행 업데이트를 저장합니다. |
| SmithDB 컴팩션 스케줄러 | 만료된 데이터 제거를 포함한 컴팩션 작업을 계획합니다. |
| SmithDB 컴팩션 워커 | 컴팩션 작업을 실행합니다. 객체 스토리지의 데이터를 병합하고 다시 씁니다. |
| SmithDB 메타스토어 마이그레이션 | 설치와 업그레이드 중에 메타스토어를 준비합니다. |
| SmithDB 마이그레이션 | ClickHouse에서 과거 데이터를 복사합니다. 선택 사항입니다. |
| SmithDB 메타스토어 | 각 SmithDB 데이터 파일의 기록을 보관하고 새 피드백을 저장합니다. |
| 객체 스토리지 | 모든 SmithDB 데이터 파일을 보관합니다. |
| Redis, PostgreSQL | LangSmith 데이터 저장소입니다. |

## 쿼리 풀 {#query-pools}

기본적으로 하나의 SmithDB 쿼리 풀인 `query`가 모든 쿼리 작업을 수행합니다. 규모가 큰 배포에서는 [전용 쿼리 서비스](self-host-smithdb-scale.md#dedicated-query-services)를 활성화하세요. 각 서비스가 `query` 풀에서 한 가지 유형의 작업을 덜어 내므로 부하가 커도 UI와 API 읽기가 느려지지 않습니다.

| 풀 | 작업 | 요청의 출처 |
|---|---|---|
| `query` | 실행 목록과 트레이스 보기 같은 UI와 API의 트레이스 읽기. 활성화하지 않은 선택적 풀의 모든 작업. | 플랫폼 백엔드 |
| `stats-query` | 프로젝트 보기와 실험 보기의 실행 수, 지연 시간, 오류율 같은 실행 통계. 선택 사항. | 플랫폼 백엔드 |
| `run-rules` | 자동화 규칙과 온라인 평가를 적용할 실행을 찾습니다. 규칙과 평가 자체는 큐 구성 요소가 실행합니다. 선택 사항. | 큐 |
| `mutations` | 피드백과 삭제를 적용합니다. 선택 사항. | 수집 큐 |

## 용어

| 용어 | 의미 |
|---|---|
| 실행 | 트레이스의 한 단계. 예: LLM 호출이나 도구 호출. |
| 피드백 | 사용자, 평가자 또는 자동화 규칙이 실행에 남긴 점수나 댓글. |
| 태스크 | Redis 큐의 작업 단위 하나. 예: 실행 배치나 피드백 배치. 각 수집 큐 워커 파드는 여러 태스크를 동시에 처리합니다. |
| 수집 큐, 피드백 큐 | 수집 큐 워커가 처리하는 Redis 큐. 수집 큐에는 실행이, 피드백 큐에는 피드백이 들어 있습니다. |
| 세그먼트 | 객체 스토리지의 데이터 파일 하나와 메타스토어의 해당 행. SmithDB는 세그먼트를 기록한 뒤 절대 변경하지 않습니다. |
| 메타스토어 | SmithDB의 PostgreSQL 데이터베이스. 각 세그먼트의 기록을 보관하고 새 피드백을 저장합니다. |
| 디스크 캐시 | 로컬 SSD나 네트워크 디스크에 있는 SmithDB 파드의 캐시 볼륨. 데이터의 사본만 보관하며 유일한 사본을 보관하는 일은 없습니다. |
| 쿼리 풀 | 한 가지 유형의 요청을 처리하는 SmithDB 쿼리 파드 그룹. [쿼리 풀](#query-pools)을 참고하세요. |
| 컴팩션 | 작은 세그먼트를 큰 세그먼트로 병합하고, 피드백을 파일에 기록하고, 만료되거나 삭제된 데이터를 제거하는 백그라운드 작업. |
| 컴팩션 작업 | 작은 세그먼트의 병합 같은 컴팩션 작업 단위 하나. 컴팩션 스케줄러가 작업을 계획하고 컴팩션 워커가 실행합니다. |
| 슬라이스 | 클러스터 관리자가 SmithDB 파드에 배정하는 키 공간의 범위. 수집에서는 테넌트와 프로젝트가, 쿼리에서는 테넌트가 키입니다. |

## 함께 보기

- [SmithDB가 데이터를 처리하는 방식](self-host-smithdb-data-paths.md)
- [셀프 호스팅 LangSmith에서 SmithDB 활성화하기](https://docs.langchain.com/langsmith/self-host-smithdb)
- [권장 SmithDB 알림](https://docs.langchain.com/langsmith/self-host-smithdb-alerts)
- [흔한 SmithDB 문제 진단하기](https://docs.langchain.com/langsmith/self-host-smithdb-common-issues)
- [필수 SmithDB 지표](https://docs.langchain.com/langsmith/self-host-smithdb-metrics)
- [확장을 위한 SmithDB 구성하기](self-host-smithdb-scale.md)
- [SmithDB 문제 해결하기](self-host-smithdb-troubleshooting.md)
