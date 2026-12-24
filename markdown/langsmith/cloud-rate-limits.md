<!-- 원문: https://docs.langchain.com/langsmith/cloud-rate-limits | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# API 속도 제한

LangSmith Cloud API 엔드포인트에 적용되는 속도 제한을 간격당 요청 수로 나타내고, 리전별 및 신원별로 나누어 설명합니다.

LangSmith Cloud는 서비스를 안정적으로 유지하고 용량을 공정하게 나누기 위해 개별 API 엔드포인트에 속도 제한을 적용합니다. 각 제한은 API 키나 IP 주소 같은 하나의 호출자 신원이 한 간격 안에 엔드포인트로 보낼 수 있는 요청 수의 상한입니다.

이러한 엔드포인트별 제한은 시간당 트레이스 이벤트, 시간당 수집 데이터, 월간 트레이스에 대한 플랜 수준 제한과는 별개입니다. 그러한 제한과 HTTP 429 응답 처리 방법은 [사용량 및 청구의 속도 제한](usage-and-billing.md#rate-limits)을 참고하세요.

## 엔드포인트 제한

다음 표는 GCP US와 GCP EU [리전](cloud-regions.md)의 제한을 나열합니다. 다른 리전의 제한은 다를 수 있습니다. 조직에 적용되는 정확한 제한은 [LangSmith 지원팀](https://support.langchain.com)에 문의하세요.

표를 읽는 방법은 다음과 같습니다.

- 각 제한은 `count / interval`로 표기하며, `count`는 초 단위 간격 안에 허용되는 요청 수입니다. 예를 들어 `2000 / 10`은 10초당 요청 2000개를 의미합니다.
- 엔드포인트 열에 HTTP 메서드가 없으면 제한이 해당 엔드포인트의 모든 HTTP 메서드에 적용됩니다.
- 엔드포인트 열에 `POST`나 `GET` 같은 메서드가 있으면 제한이 그 메서드에만 적용됩니다.

| 일치 조건 / 엔드포인트(메서드) | 신원 키 | GCP US 제한 | GCP EU 제한 | 범주 |
| --- | --- | --- | --- | --- |
| OPTIONS, `/info`, `*/v1/metadata/submit` | IP | 2000 / 10 | 2000 / 10 | [높은 처리량](#rate-limit-categories) |
| `/auth` | `x-api-key` | 2000 / 10 | 2000 / 10 | [높은 처리량](#rate-limit-categories) |
| `/auth` | `x-user-id` + IP | 2000 / 10 | 2000 / 10 | [높은 처리량](#rate-limit-categories) |
| `/v1/beacon` | IP | 2000 / 10 | 2000 / 10 | [높은 처리량](#rate-limit-categories) |
| `/repos` | `x-api-key` | 100 / 60 | 100 / 60 | [저장소](#rate-limit-categories) |
| `/repos` | `x-user-id` + IP | 100 / 60 | 100 / 60 | [저장소](#rate-limit-categories) |
| `POST /runs/batch` | `x-api-key` | 2000 / 10 | 2000 / 10 | [높은 처리량](#rate-limit-categories) |
| `POST /otel/v1/traces` | `x-api-key` | 2000 / 10 | 2000 / 10 | [실행 수집](#rate-limit-categories) |
| `/charts`를 포함하는 `POST` | `x-api-key` | 750 / 600 | 750 / 600 | [차트](#rate-limit-categories) |
| `/charts`를 포함하는 `POST` | `x-user-id` + IP | 750 / 600 | 750 / 600 | [차트](#rate-limit-categories) |
| `POST /runs/multipart` | `x-api-key` | 6000 / 10 | 6000 / 10 | [멀티파트 수집](#rate-limit-categories) |
| `POST /runs/query` | `x-api-key` | 15 / 10 | 15 / 10 | [실행 쿼리(API)](#rate-limit-categories) |
| `POST /runs/query` | `x-user-id` + IP | 300 / 10 | 300 / 10 | [실행 쿼리(사용자)](#rate-limit-categories) |
| `/generate` | `x-api-key` | 30 / 3600 | 30 / 3600 | [생성](#rate-limit-categories) |
| `/generate` | `x-user-id` + IP | 30 / 3600 | 30 / 3600 | [생성](#rate-limit-categories) |
| `/commits` | `x-api-key` | 10000 / 60 | 2000 / 60 | [커밋](#rate-limit-categories) |
| `/commits` | `x-user-id` + IP | 10000 / 60 | 2000 / 60 | [커밋](#rate-limit-categories) |
| `DELETE /sessions` 또는 `*/trigger` | `x-api-key` | 10 / 60 | 10 / 60 | [삭제](#rate-limit-categories) |
| `DELETE /sessions` 또는 `*/trigger` | `x-user-id` + IP | 30 / 60 | 30 / 60 | [삭제](#rate-limit-categories) |
| `POST /runs` (단일 실행 수집) | `x-api-key` | 2000 / 10 | 2000 / 10 | [실행 수집](#rate-limit-categories) |
| `/runs`를 포함하는 `PATCH` | `x-api-key` | 2000 / 10 | 2000 / 10 | [실행 수집](#rate-limit-categories) |
| `POST /feedback` | `x-api-key` | 2000 / 10 | 2000 / 10 | [높은 처리량](#rate-limit-categories) |
| `GET /runs/{uuid}` 또는 `/api/v1/runs/{uuid}` | `x-api-key` | 30 / 60 | 30 / 60 | [실행 조회](#rate-limit-categories) |
| `/examples`를 포함하는 `GET` | `x-api-key` | 5000 / 60 | 5000 / 60 | [예제](#rate-limit-categories) |
| `x-api-key`가 있는 모든 요청 | `x-api-key` | 1000 / 10 | 1000 / 10 | [기본(API 키)](#rate-limit-categories) |
| `x-user-id`가 있는 모든 요청 | `x-user-id` + IP | 1000 / 10 | 1000 / 10 | [기본(사용자)](#rate-limit-categories) |
| `/public/download` | IP | 5000 / 60 | 5000 / 60 | [공개 다운로드](#rate-limit-categories) |
| `/runs/stats` | `x-api-key` | 1 / 10 | 20 / 10 | [통계](#rate-limit-categories) |
| 그 밖의 모든 IP(포괄) | IP | 100 / 60 | 100 / 60 | [공개(포괄)](#rate-limit-categories) |

## 속도 제한 범주

[엔드포인트 제한](#endpoint-limits) 표의 각 행은 다음 범주 중 하나에 속합니다. 범주는 엔드포인트가 수행하는 작업의 종류에 따라 엔드포인트를 묶습니다.

| 범주 | 적용 대상 |
| --- | --- |
| 높은 처리량 | 인증, 메타데이터, 피드백 같은 핵심 작업을 위한 일반적인 대량 엔드포인트. |
| 저장소 | 저장소와 프롬프트 관리 작업. |
| 실행 수집 | 관측성을 위한 개별 트레이스 및 실행 수집 엔드포인트. |
| 차트 | 차트 생성과 시각화 엔드포인트. |
| 멀티파트 수집 | 대량 추적을 위한 멀티파트 업로드 방식의 일괄 실행 수집. |
| 실행 쿼리(API) | API 키로 인증된 실행 쿼리. 복잡한 쿼리에는 더 엄격한 제한이 적용됩니다. |
| 실행 쿼리(사용자) | 사용자로 인증된 실행 쿼리. 대화형 사용을 위해 제한이 더 높습니다. |
| 생성 | AI 기반 코드 및 콘텐츠 생성 엔드포인트. 남용을 막기 위해 제한됩니다. |
| 커밋 | 프롬프트 버전 관리와 커밋 작업. |
| 삭제 | 세션 삭제와 워크플로 트리거 작업. |
| 실행 조회 | UUID로 특정 실행 조회. |
| 예제 | 퓨샷 프롬프팅을 위한 데이터셋 예제 조회. |
| 기본(API 키) | 특정 패턴과 일치하지 않는 인증된 API 요청의 대체 제한. |
| 기본(사용자) | 특정 패턴과 일치하지 않는 인증된 사용자 요청의 대체 제한. |
| 공개 다운로드 | 공유 리소스를 위한 대량 공개 다운로드 엔드포인트. |
| 통계 | 실행 통계와 분석 엔드포인트. 제한은 리전마다 다릅니다. |
| 공개(포괄) | 인증되지 않은 공개 접근의 기본 제한. |

## 함께 보기

- [사용량 및 청구의 속도 제한](usage-and-billing.md#rate-limits): 플랜 수준의 트레이스 제한과 HTTP 429 응답 처리 방법.
- [사용량 제한](usage-and-billing.md#usage-limits): 조직이 구성하는 월간 트레이스 상한.
- [리전](cloud-regions.md): LangSmith Cloud 리전과 API URL.
