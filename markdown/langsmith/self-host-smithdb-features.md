<!-- 원문: https://docs.langchain.com/langsmith/self-host-smithdb-features | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# SmithDB 기능 제공 여부

ClickHouse를 쿼리하는 셀프 호스팅 설치에서 사용할 수 없는 LangSmith 기능과, SmithDB 없이도 동작하는 것을 설명합니다.

일부 LangSmith 기능은 [SmithDB](https://docs.langchain.com/langsmith/self-host-smithdb)에서만 트레이스 데이터를 읽습니다. 아직 ClickHouse를 쿼리하는 셀프 호스팅 설치에서는 이러한 기능이 숨겨지거나, 비활성화되거나, 이전 방식으로 대체됩니다. 쿼리를 SmithDB로 옮기면 무엇을 얻는지, 옮기지 않았다면 무엇이 계속 동작하는지 이 페이지에서 확인하세요.

!!! note

    ClickHouse 지원은 LangSmith v0.19에서 끝납니다. 업그레이드 시기는 [셀프 호스팅 변경 로그](https://docs.langchain.com/langsmith/self-hosted-changelog)를 참고하세요.

## 쿼리가 SmithDB를 사용하는지 확인하기

이 페이지의 기능은 LangSmith가 [SmithDB를 쿼리](https://docs.langchain.com/langsmith/self-host-smithdb-install#step-6-switch-queries-to-smithdb)할 때 켜집니다. [이중 수집](https://docs.langchain.com/langsmith/self-host-smithdb-install#step-4-enable-dual-ingestion)만으로는 활성화되지 않습니다. 현재 설정을 확인하려면 `sdb_query_enabled` 인스턴스 플래그를 읽으세요.

```bash
curl -s https://LANGSMITH_HOST/api/v1/info | jq '.instance_flags | {sdb_ingestion_enabled, sdb_query_enabled}'
```

SmithDB는 필요하지만 항상 그것만으로 충분하지는 않습니다. 기능이 LangSmith 버전에 의존할 수도 있고, 일부 기능은 LangSmith Cloud에 제공된 뒤에 셀프 호스팅 설치로 배포됩니다. 버전 및 리전별 제공 여부는 각 기능의 페이지에 나와 있습니다.

## SmithDB가 필요한 기능

일부 행은 SmithDB 없이도 동작하는 기능의 새 버전을 다룹니다. 마지막 열에는 ClickHouse를 쿼리하는 설치에서도 계속 사용할 수 있는 것이 나와 있습니다.

| 기능 | SmithDB가 필요한 것 | SmithDB 없이 동작하는 것 |
| --- | --- | --- |
| [필터 쿼리 구문](filter-traces.md#query-syntax) | 스레드, 루트 실행, 단일 실행, 모든 실행 범위를 지원하는 필터 검색창과 `field:value` 쿼리 구문. | 레거시 함수 방식 필터를 사용한 필터링. |
| [사용자 지정 대시보드 차트 편집기](dashboards.md#custom-dashboards) | 템플릿, 비율, 시리즈별 필터, 그룹화, 세부 분류, 차트 드릴다운을 갖춘 현재 차트 편집기. | [사용자 지정 대시보드(레거시)](dashboards.md#custom-dashboards-legacy)로 사용자 지정 대시보드와 차트 만들기, 그리고 미리 만들어진 대시보드. |
| [궤적 보기](view-traces.md#trajectory-view) | 턴, 모델 호출, 도구, 서브에이전트에 걸쳐 중복을 제거한 대화. 스레드의 Markdown 내보내기와 실험 실행 세부 정보의 파싱된 메시지에도 사용됩니다. | 단일 실행의 트레이스 살펴보기와 메시지 렌더링. |
| [궤적 평가자](online-evaluations-multi-turn.md#evaluate-trajectories) | `trajectory` 변수를 사용해 하위 모델 호출과 도구 호출을 포함한 에이전트의 전체 경로를 채점하는 온라인 평가자. | 실행 평가자와, 루트 실행 메시지를 읽는 스레드 평가자. |
| [주석 대기열의 스레드](annotation-queues.md#assign-runs-and-threads-to-a-single-run-queue) | 스레드 보기에서 주석 대기열에 스레드를 추가하고, 궤적이 표시되는 스레드 항목을 검토하기. | 실행 수준 주석 대기열. |
| [주석 대기열의 궤적 검토](annotation-queues.md#review-a-single-run-queue) | 대기열에 있는 실행을 궤적 보기에서 채점 대상 턴으로 열기. | 도구 호출을 접은 상태로 실행의 입력과 출력 검토하기. |
| [데이터셋의 스레드](manage-datasets-in-application.md#manually-from-an-agent-environment) | 주석 대기열의 스레드 항목을 포함해, 선택한 스레드를 대화 예제로 데이터셋에 추가하기. | 데이터셋에 실행 추가하기. |
| [스레드 자동화 규칙](rules.md#set-the-item-type-to-runs-or-threads) | 스레드를 주석 대기열이나 데이터셋에 추가하거나 [웹훅](webhooks.md#read-a-thread-rule-payload)을 보내는 스레드 규칙 만들기. 과거 데이터에 스레드 규칙 백필하기. | 실행 자동화 규칙. |
| 공개 스레드 공유 | 전체 스레드를 공개 링크로 공유하기. | 단일 트레이스를 공개 링크로 공유하기. |
| 큰 트레이스 작업 | 큰 트레이스를 위한 페이지 단위 트레이스 트리, 전체 트레이스를 JSON으로 내려받기, 트레이스 세부 정보 페이지에서 전체 트레이스 삭제하기. | 트레이스 보기, 개별 실행 내려받기, 기존 삭제 워크플로. |
| [LLM Gateway 사용량](https://docs.langchain.com/langsmith/llm-gateway-monitoring) | **Usage** 대시보드: 지출 요약, 차트, 세부 분류, 필터, 드릴다운. | 게이트웨이 라우팅과 [정책](https://docs.langchain.com/langsmith/llm-gateway-spend-policies). |
| 에이전트 트레이스 양 | 에이전트 개요 카드의 트레이스 수 스파크라인과 에이전트 개요의 트레이스 양 차트. | 에이전트 배포, 관리, 기타 에이전트 통계. |
| [지속적 Insights](insights.md) | 새 트레이스가 도착하는 대로 분류하고 카테고리 추세, 세부 분류, CSV 내보내기, Slack 업데이트를 제공. LangSmith v0.18 이상이 필요합니다. | 트레이스 샘플에 대해 한 번 또는 일정에 따라 만드는 [배치 Insights 보고서](insights-batch-reports.md). |
| [대량 내보내기 필터](data-export.md#2-create-an-export-job) | `field:value` 쿼리 구문으로 내보낼 실행 필터링하기. | 함수 방식 필터로 내보낼 실행 필터링하기. |
| [대량 내보내기의 피드백](data-export.md#limit-exported-fields) | 피드백 키와 댓글이 들어 있는 `feedbacks` 필드 내보내기. | 그 밖의 모든 필드 대량 내보내기. |

추적, 스레드 목록, 데이터셋, 실험은 어느 데이터 저장소에서나 동작합니다.

## 함께 보기

- [셀프 호스팅 LangSmith에서 SmithDB 활성화하기](https://docs.langchain.com/langsmith/self-host-smithdb)
- [SmithDB 설치하기](https://docs.langchain.com/langsmith/self-host-smithdb-install)
- [ClickHouse 기록을 SmithDB로 마이그레이션하기](self-host-smithdb-migrate.md)
- [SmithDB 기반 API로 마이그레이션하기](https://docs.langchain.com/langsmith/smithdb-sdk-migration)
