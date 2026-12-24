<!-- 원문: https://docs.langchain.com/langsmith/langsmith-managed-clickhouse | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# LangSmith 관리형 ClickHouse

!!! note

    이 가이드를 진행하기 전에 [LangSmith 아키텍처 개요](self-hosted.md)와 [외부 ClickHouse 연결 가이드](self-host-external-clickhouse.md)를 읽어 보세요.

LangSmith는 **트레이스**와 **피드백**의 기본 스토리지 엔진으로 ClickHouse를 사용합니다. 더 쉽게 관리하고 확장하려면 셀프 호스팅 LangSmith 인스턴스를 외부 ClickHouse 인스턴스에 연결하는 것이 좋습니다. LangSmith 관리형 ClickHouse는 LangSmith 팀이 모니터링하고 유지 관리하는 완전 관리형 ClickHouse 인스턴스를 사용할 수 있게 하는 옵션입니다.

## 아키텍처 개요

셀프 호스팅 LangSmith 인스턴스에서 LangSmith 관리형 ClickHouse를 사용하는 아키텍처는 완전히 셀프 호스팅하는 ClickHouse 인스턴스를 사용하는 것과 비슷하지만 몇 가지 중요한 차이점이 있습니다.

- LangSmith 인스턴스와 LangSmith 관리형 ClickHouse 인스턴스 사이에 비공개 네트워크 연결을 설정해야 합니다. 이는 데이터를 안전하게 유지하고 셀프 호스팅 LangSmith 인스턴스에서 ClickHouse 인스턴스에 연결할 수 있도록 하기 위한 것입니다.
- 이 옵션을 사용하면 민감한 정보가 VPC를 벗어나지 않도록 트레이스의 민감한 정보(입력과 출력)가 ClickHouse 대신 자체 클라우드의 클라우드 객체 스토리지(S3 또는 GCS)에 저장됩니다. 특정 데이터 필드가 저장되는 위치에 대한 자세한 내용은 [데이터 저장](#data-storage)을 참고하세요.
- LangSmith 팀이 ClickHouse 인스턴스를 모니터링하고 원활하게 실행되는지 확인합니다. 이를 통해 실행 수집 지연과 쿼리 성능 같은 메트릭을 추적할 수 있습니다.

전체 아키텍처는 다음과 같습니다.

![LangSmith 관리형 ClickHouse 아키텍처.](../../langsmith/img/managed-clickhouse-light.png.webp)

## 요구 사항

- **지원되는 Blob 스토리지 옵션을 사용해야 합니다.** 자세한 내용은 [Blob 스토리지 가이드](self-host-blob-storage.md)를 참고하세요.
- 비공개 엔드포인트를 사용하려면 VPC가 ClickHouse Cloud에서 지원하는 [리전](https://clickhouse.com/docs/en/cloud/reference/supported-regions)에 있어야 합니다. 그렇지 않으면 방화벽 규칙으로 보호되는 공개 엔드포인트를 사용해야 합니다. 트래픽을 허용 목록에 추가할 수 있도록 VPC에 NAT 게이트웨이가 있어야 합니다.
- LangSmith 관리형 ClickHouse 서비스에 연결할 수 있는 VPC가 있어야 합니다. 필요한 네트워킹을 설정하려면 LangSmith 팀과 협력해야 합니다.
- 셀프 호스팅 LangSmith 인스턴스가 실행 중이어야 합니다. 관리형 ClickHouse 서비스는 [Kubernetes](kubernetes.md) 설치 환경에서 사용할 수 있습니다.

## TLS 인증서

LangSmith 관리형 ClickHouse는 Let's Encrypt가 발급한 인증서를 제공합니다. 체인은 서버 인증서, Let's Encrypt 중간 인증서, ISRG Root X1 루트로 구성됩니다.

LangSmith 파드가 시스템 CA 저장소를 신뢰한다면 할 일이 없습니다. ISRG Root X1이 이미 포함되어 있습니다.

`config.customCa`로 자체 CA 번들을 마운트한다면 해당 번들에 ISRG Root X1을 추가하세요. 서버 인증서가 아니라 루트를 신뢰하세요. 서버 인증서는 약 90일마다 재발급되고 중간 인증서는 가끔 변경되지만, 루트는 2035년까지 유효합니다. 서버 인증서나 중간 인증서만 있는 번들은 다음 교체 시 동작을 멈추며, 가장 먼저 업그레이드 중 ClickHouse 마이그레이션 작업이 실패합니다. [사용자 지정 TLS 인증서 구성하기](self-host-custom-tls-certificates.md#mount-internal-cas-for-tls)를 참고하세요.

## 데이터 저장

ClickHouse는 **실행**과 **피드백** 데이터를 저장하며, 구체적으로 다음과 같습니다.

- 모든 피드백 데이터 필드.
- 일부 실행 데이터 필드.

필드 목록은 [저장되는 실행 데이터 필드](#stored-run-data-fields)와 [저장되는 피드백 데이터 필드](#stored-feedback-data-fields)를 참고하세요.

LangChain은 실행의 `inputs`, `outputs`, `errors`, `manifests`, `extras`, `events`에 LLM 프롬프트와 완성이 포함될 수 있으므로 이 필드를 민감한 애플리케이션 데이터로 정의합니다. LangSmith 관리형 ClickHouse를 사용하면 이러한 민감한 필드는 자체 클라우드의 클라우드 객체 스토리지(S3 또는 GCS)에 저장되고 나머지 실행 데이터는 ClickHouse에 저장되므로 민감한 정보가 VPC를 벗어나지 않습니다.

### 저장되는 피드백 데이터 필드

!!! note

    모든 피드백 데이터는 ClickHouse에 저장되므로 피드백(점수와 주석/댓글)이나 [저장되는 실행 데이터 필드](#stored-run-data-fields)에 언급된 다른 실행 필드에 민감한 정보를 보내지 마세요.

LangSmith 관리형 ClickHouse 설정을 사용하면 **모든 피드백 데이터 필드가 ClickHouse에 저장됩니다**.

| 필드 이름 | 타입 | 설명 |
| --- | --- | --- |
| `id` | UUID | 레코드 자체의 고유 식별자 |
| `created_at` | datetime | 레코드가 만들어진 타임스탬프 |
| `modified_at` | datetime | 레코드가 마지막으로 수정된 타임스탬프 |
| `session_id` | UUID | 실행의 에이전트 환경의 `tracer_session_id` 또는 실험 ID. 실행에 대한 피드백을 만들 때 필수입니다. |
| `run_id` | UUID | 세션 안에서 특정 실행의 고유 식별자 |
| `start_time` | datetime | 피드백 대상 실행의 시작 시각. 선택 사항이지만 제공하면 LangSmith가 피드백을 더 빨리 처리할 수 있습니다. |
| `key` | string | 피드백의 기준을 설명하는 키. 예: `'correctness'` |
| `score` | number | 피드백 키와 연결된 수치 점수 |
| `value` | string | 점수와 연결된 값을 저장하기 위해 예약됨. 범주형 피드백에 유용합니다. |
| `comment` | string | 레코드와 연결된 의견이나 주석. 부여한 점수의 근거가 될 수 있습니다. |
| `correction` | object | 수정 세부 사항이 있으면 저장하기 위해 예약됨 |
| `feedback_source` | object | 피드백 출처에 대한 정보를 담은 객체 |
| `feedback_source.type` | string | 피드백이 나온 출처의 유형. 예: `'api'`, `'app'`, `'evaluator'` |
| `feedback_source.metadata` | object | 현재는 추가 메타데이터를 위해 예약됨 |
| `feedback_source.user_id` | UUID | 피드백을 제공한 사용자의 고유 식별자

이 [참조 문서](feedback-data-format.md)는 LangSmith가 실행에 대한 평가 점수와 주석을 표현하는 방식인 저장된 피드백 형식을 설명합니다.

### 저장되는 실행 데이터 필드

실행 데이터 필드는 관리형 ClickHouse 데이터베이스와 자체 클라우드 객체 스토리지(예: S3 또는 GCS)로 나뉘어 저장됩니다.

!!! note

    객체 스토리지에 저장되는 실행 필드의 경우 ClickHouse에는 참조나 포인터만 유지됩니다. 예를 들어 `inputs`와 `outputs` 콘텐츠는 S3/GCS로 오프로드되고, ClickHouse 레코드는 `inputs_s3_urls` 및 `outputs_s3_urls` 필드에 해당 S3 URL을 저장합니다.

다음 표는 각 실행 필드와 저장 위치를 자세히 보여 줍니다.

| 필드                     | 저장 위치 |
|---------------------------|------------------|
| `id`                      | ClickHouse       |
| `name`                    | ClickHouse       |
| `inputs`                  | **객체 스토리지**   |
| `run_type`                | ClickHouse       |
| `start_time`              | ClickHouse       |
| `end_time`                | ClickHouse       |
| `extra`                   | **객체 스토리지**   |
| `error`                   | **객체 스토리지**   |
| `outputs`                 | **객체 스토리지**   |
| `events`                  | **객체 스토리지**   |
| `tags`                    | ClickHouse       |
| `trace_id`                | ClickHouse       |
| `dotted_order`            | ClickHouse       |
| `status`                  | ClickHouse       |
| `child_run_ids`           | ClickHouse       |
| `direct_child_run_ids`    | ClickHouse       |
| `parent_run_ids`          | ClickHouse       |
| `feedback_stats`         | ClickHouse       |
| `reference_example_id`    | ClickHouse       |
| `total_tokens`            | ClickHouse       |
| `prompt_tokens`           | ClickHouse       |
| `completion_tokens`       | ClickHouse       |
| `total_cost`              | ClickHouse       |
| `prompt_cost`             | ClickHouse       |
| `completion_cost`         | ClickHouse       |
| `first_token_time`        | ClickHouse       |
| `session_id`              | ClickHouse       |
| `in_dataset`              | ClickHouse       |
| `parent_run_id`           | ClickHouse       |
| `execution_order` (사용 중단됨) | ClickHouse    |
| `serialized`              | ClickHouse       |
| `manifest_id` (사용 중단됨) | ClickHouse       |
| `manifest_s3_id`          | ClickHouse       |
| `inputs_s3_urls`          | ClickHouse       |
| `outputs_s3_urls`         | ClickHouse       |
| `price_model_id`          | ClickHouse       |
| `app_path`                | ClickHouse       |
| `last_queued_at`          | ClickHouse       |
| `share_token`             | ClickHouse       |

이 [참조 문서](run-data-format.md)는 트레이스의 구성 요소인 저장된 실행(스팬)의 형식을 설명합니다.
