<!-- 원문: https://prometheus.io/docs/concepts/jobs_instances/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 작업과 인스턴스

Prometheus 용어로, 스크레이프할 수 있는 엔드포인트를 *인스턴스(instance)*라고 하며, 보통 하나의 프로세스에 해당합니다. 같은 목적을 가진 인스턴스의 모음, 예를 들어 확장성이나 신뢰성을 위해 복제된 프로세스를 *작업(job)*이라고 합니다.

예를 들어 복제된 인스턴스가 네 개인 API 서버 작업은 다음과 같습니다.

* 작업: `api-server`
    * 인스턴스 1: `1.2.3.4:5670`
    * 인스턴스 2: `1.2.3.4:5671`
    * 인스턴스 3: `5.6.7.8:5670`
    * 인스턴스 4: `5.6.7.8:5671`

## 자동으로 생성되는 레이블과 시계열

Prometheus가 타깃을 스크레이프할 때, 스크레이프한 타깃을 식별하는 데 쓰이는 몇 가지 레이블을 스크레이프한 시계열에 자동으로 첨부합니다.

* `job`: 타깃이 속한, 설정된 작업 이름
* `instance`: 스크레이프한 타깃 URL의 `<host>:<port>` 부분

스크레이프한 데이터에 이 레이블 중 하나가 이미 있는 경우의 동작은 `honor_labels` 설정 옵션에 따라 달라집니다. 자세한 내용은 [스크레이프 설정 문서](../prometheus/configuration/configuration.md#scrape_config)를 참고하세요.

인스턴스를 스크레이프할 때마다 Prometheus는 다음 시계열에 [샘플](../introduction/glossary.md#sample)을 저장합니다.

* `up{job="<job-name>", instance="<instance-id>"}`: 인스턴스가 정상이면, 즉 도달할 수 있으면 `1`, 스크레이프가 실패했으면 `0`
* `scrape_duration_seconds{job="<job-name>", instance="<instance-id>"}`: 스크레이프 소요 시간
* `scrape_samples_post_metric_relabeling{job="<job-name>", instance="<instance-id>"}`: 메트릭 레이블 재지정을 적용한 뒤 남은 샘플 수
* `scrape_samples_scraped{job="<job-name>", instance="<instance-id>"}`: 타깃이 노출한 샘플 수
* `scrape_series_added{job="<job-name>", instance="<instance-id>"}`: 이번 스크레이프의 대략적인 새 시계열 수. *v2.10에서 추가*

`up` 시계열은 인스턴스 가용성을 모니터링하는 데 유용합니다.

[`extra-scrape-metrics` 기능 플래그](../prometheus/feature_flags.md#extra-scrape-metrics)를 사용하면 다음과 같은 추가 메트릭을 사용할 수 있습니다.

* `scrape_timeout_seconds{job="<job-name>", instance="<instance-id>"}`: 타깃에 설정된 `scrape_timeout`
* `scrape_sample_limit{job="<job-name>", instance="<instance-id>"}`: 타깃에 설정된 `sample_limit`. 설정된 제한이 없으면 0을 반환합니다.
* `scrape_body_size_bytes{job="<job-name>", instance="<instance-id>"}`: 가장 최근 스크레이프 응답이 성공한 경우 압축되지 않은 크기. `body_size_limit`을 초과해 실패한 스크레이프는 -1을, 그 밖의 스크레이프 실패는 0을 보고합니다.
