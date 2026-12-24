<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/tempo/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Tempo 데이터 소스

Grafana에는 Grafana Labs의 대용량, 최소 의존성 분산 트레이싱 백엔드인 [Grafana Tempo](https://grafana.com/docs/tempo/latest/)를 위한 Tempo 데이터 소스가 미리 설치되어 제공됩니다. 시작하기 위해 설치할 것은 없습니다.
Tempo 데이터 소스를 사용하여 트레이스를 검색하고 시각화하며, 트레이스를 로그, 메트릭, 프로파일과 연관 짓고, Service Graph로 서비스 의존성을 모니터링하세요.

Grafana 13.2부터 Tempo는 Grafana 릴리스와 독립적으로 업데이트를 받을 수 있도록 독립형 플러그인으로 패키징됩니다. 자세한 내용은 [플러그인 업데이트](#plugin-updates)를 참고하세요.

트레이스와 다른 텔레메트리 신호에 대해 더 알아보고 싶으신가요?
[텔레메트리 신호 연관 짓기](https://grafana.com/docs/grafana-cloud/telemetry-signals/)를 참고하세요.

!!! note

    **Grafana Cloud 사용자:** Grafana Cloud에는 Tempo를 기반으로 하는 미리 설정된 트레이싱 데이터 소스인 [Grafana Cloud Traces](https://grafana.com/docs/grafana-cloud/send-data/traces/)가 포함되어 있습니다. Grafana Cloud Traces를 사용하면 추가 설정 없이 트레이스를 쿼리할 수 있습니다. 자체 관리형 Tempo 인스턴스에 연결해야 하거나 트레이스 상관관계 같은 사용자 지정 설정이 필요한 경우 Tempo 데이터 소스를 사용하세요.

## 지원되는 기능

Tempo 데이터 소스는 다음 기능을 지원합니다.

| 기능 | 지원 여부 | 참고 |
| ------------------ | ------------ | ----------------------------------------------------------------------------------------------------------------------------------- |
| TraceQL 쿼리 | 예 | 트레이스를 위해 설계된 쿼리 언어인 TraceQL을 사용하여 트레이스를 쿼리합니다 |
| 검색 | 예 | 서비스 이름, 스팬 이름, 기간, 어트리뷰트로 트레이스를 찾습니다 |
| Service Graph | 예 | 서비스 의존성과 RED 메트릭을 시각화합니다 |
| 트레이스에서 로그로 | 예 | 스팬에서 Loki 및 다른 로그 데이터 소스의 관련 로그로 이동합니다 |
| 트레이스에서 메트릭으로 | 예 | 스팬을 Prometheus의 메트릭 쿼리에 연결합니다 |
| 트레이스에서 프로파일로 | 예 | 스팬을 Grafana Pyroscope의 프로파일링 데이터에 연결합니다 |
| 트레이스 상관관계 | 예 | 트레이스 보기에 사용자 지정 상관관계 링크를 포함합니다 |
| 스트리밍 | 예 | TraceQL 결과를 사용할 수 있게 되는 대로 표시합니다 |
| JSON 트레이스 업로드 | 예 | Tempo 인스턴스 없이 트레이스 파일을 업로드하고 시각화합니다 |
| Explore | 예 | 대시보드 없이 임시로 트레이스를 조사합니다 |
| 경보 | 실험적 | TraceQL 메트릭 쿼리에 경보를 설정하려면 `tempoAlerting` 기능 토글을 활성화하거나, 메트릭 생성기의 Prometheus 메트릭을 사용합니다 |

!!! tip

    **트레이싱이 처음이신가요?** [텔레메트리 신호 연관 짓기](https://grafana.com/docs/grafana-cloud/telemetry-signals/)(Grafana Cloud)에서 텔레메트리 신호가 무엇이고 어떻게 함께 작동하는지 알아보거나, [트레이싱 소개](https://grafana.com/docs/learning-hub/intro-to-tracing/) 학습 여정에서 스팬, 트레이스, Grafana에서 트레이스를 읽는 방법을 알아보세요.

    **쿼리 없는 환경을 선호하시나요?** [Grafana Traces Drilldown](https://grafana.com/docs/grafana/latest/explore/simplified-exploration/traces/)을 사용하면 TraceQL 쿼리를 작성하지 않고 RED 메트릭으로 트레이싱 데이터를 탐색할 수 있습니다.

## 시작하기

다음 페이지는 Tempo 데이터 소스를 설정하고 사용하는 데 도움이 됩니다.

- [Tempo 데이터 소스 설정하기](https://grafana.com/docs/grafana/latest/datasources/tempo/configure-tempo-data-source/): Grafana를 Tempo에 연결하고, 인증을 설정하고, 트레이스 상관관계를 구성합니다.
- [트레이싱 데이터 쿼리하기](https://grafana.com/docs/grafana/latest/datasources/tempo/query-editor/): 트레이스를 검색하고, TraceQL 편집기를 사용하고, JSON 트레이스 파일을 업로드합니다.
- [Grafana Traces Drilldown](https://grafana.com/docs/grafana/latest/explore/simplified-exploration/traces/): 쿼리를 작성하지 않고 RED 메트릭을 사용하여 트레이싱 데이터를 시각적으로 탐색합니다.
- [Service Graph 및 Service Graph 보기](https://grafana.com/docs/grafana/latest/datasources/tempo/service-graph/): 서비스 의존성을 시각화하고 요청 비율, 오류 비율, 기간을 모니터링합니다. 서비스 그래프 메트릭이 있는 연결된 Prometheus 데이터 소스가 필요합니다.

Tempo 데이터 소스의 트레이싱 데이터를 탐색하려면 Grafana Play에서 Grafana Traces Drilldown을 사용해 보세요.

[Grafana Play: Grafana Traces Drilldown](https://play.grafana.org/a/grafana-exploretraces-app/explore)

## 트레이스를 다른 신호에 연결하기

Grafana를 Tempo에 연결한 후 트레이스와 다른 신호 간의 상관관계를 설정할 수 있습니다.

- [트레이스에서 로그로](https://grafana.com/docs/grafana/latest/datasources/tempo/configure-tempo-data-source/configure-trace-to-logs/): 양방향 연결을 포함하여 스팬에서 Loki의 관련 로그로 이동합니다.
- [트레이스에서 메트릭으로](https://grafana.com/docs/grafana/latest/datasources/tempo/configure-tempo-data-source/configure-trace-to-metrics/): 스팬을 Prometheus 또는 다른 메트릭 데이터 소스의 메트릭 쿼리에 연결합니다.
- [트레이스에서 프로파일로](https://grafana.com/docs/grafana/latest/datasources/tempo/configure-tempo-data-source/configure-trace-to-profiles/): 포함된 플레임 그래프로 스팬을 Grafana Pyroscope의 프로파일링 데이터에 연결합니다.
- [트레이스 상관관계](https://grafana.com/docs/grafana/latest/datasources/tempo/configure-tempo-data-source/trace-correlations/): 모든 데이터 소스나 외부 URL에 대한 사용자 지정 상관관계 링크를 만듭니다.

## 플러그인 업데이트

Grafana v13.2부터 Tempo 데이터 소스는 Grafana OSS와 Enterprise에 모두 미리 설치된 독립형 플러그인입니다. 이를 통해 Grafana 릴리스와 독립적으로 더 자주 업데이트할 수 있습니다. Grafana는 서버를 다시 시작할 때마다 플러그인 카탈로그를 자동으로 확인하고 현재 메이저 버전 안에서 최신 버전을 설치합니다. 새 메이저 버전은 자동으로 설치되지 않습니다.

이 동작을 조정하려면 다음과 같이 합니다.

- **자동 업데이트 끄기:** [설정 파일](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/)에서 `preinstall_auto_update`를 `false`로 설정합니다.
- **수동으로 업데이트하기:** Grafana를 재시작하지 않고 언제든지 **Administration > Plugins** 페이지에서 업데이트합니다.

독립형 플러그인에는 Grafana 12.3.0 이상이 필요합니다. Grafana 13.1 이하에 번들로 포함된 Tempo 데이터 소스는 이전처럼 계속 작동합니다. 이러한 버전은 외부화의 영향을 받지 않습니다.

Grafana 12.3.x부터 13.1.x까지를 실행하는 사용자는 Grafana 13.2로 업그레이드하기 전에 최신 기능을 원하는 경우 플러그인 카탈로그에서 독립형 플러그인을 설치할 수 있습니다. 이러한 버전에서 독립형 플러그인을 사용하려면 [설정 파일](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/)에 다음을 추가합니다.

```ini
[plugin.tempo]
as_external = true

[plugins]
; Install the latest version on startup:
preinstall_sync = tempo
; Or install a specific version:
; preinstall_sync = tempo@<version>
```

!!! note

    Grafana Cloud에서는 Tempo 플러그인을 Grafana가 관리하며 자동으로 업데이트됩니다.

## Grafana CLI로 쿼리하기

Grafana CLI인 `gcx`를 사용하여 명령줄과 AI 코딩 에이전트에서 이 데이터 소스를 쿼리할 수 있습니다. `gcx`는 사용자와 에이전트에게 Grafana 데이터 소스에 대한 구조화된 터미널 기반 접근을 제공하며, 이는 자동화와 에이전트 주도 조사에 유용합니다.

`gcx`는 Grafana Cloud와 Grafana OSS 또는 Enterprise v12 이상을 지원합니다. 쿼리하기 전에 `gcx`를 설치하고 인증하세요. 설치, 설정, 전체 명령 레퍼런스는 [`gcx` CLI 문서](https://grafana.com/docs/grafana/latest/ai-tools/grafana-cli/gcx/)를 참고하세요.

예를 들어 Tempo 데이터 소스를 검색하고 쿼리하려면 `gcx datasources tempo` 명령을 사용합니다.

```sh
# Search for traces with a TraceQL query
gcx datasources tempo query -d <DATASOURCE_UID> '{ span.http.status_code >= 500 }' --since 1h

# Retrieve a single trace by its ID
gcx datasources tempo get -d <DATASOURCE_UID> <TRACE_ID>

# List all trace labels, or the values for a single label
gcx datasources tempo labels -d <DATASOURCE_UID>
gcx datasources tempo labels -d <DATASOURCE_UID> --label service.name

# Run a TraceQL metrics query that returns time series
gcx datasources tempo metrics -d <DATASOURCE_UID> '{ } | rate()' --since 1h
```

`<DATASOURCE_UID>`를 Tempo 데이터 소스의 UID로, `<TRACE_ID>`를 16진수로 인코딩된 트레이스 ID로 바꿉니다. `gcx` 컨텍스트에 `datasources.tempo`가 설정되어 있으면 `-d` 플래그를 생략할 수 있습니다. `query` 명령은 트레이스를 검색하고, `get`은 ID로 단일 트레이스를 가져오며, `metrics`는 TraceQL 메트릭 쿼리의 시계열을 반환합니다.

## 관련 자료

- [트레이싱 소개](https://grafana.com/docs/tempo/latest/introduction/)
- [트레이스 모범 사례](https://grafana.com/docs/tempo/latest/set-up-for-tracing/instrument-send/best-practices/): 효과적인 트레이싱 데이터를 위해 스팬, 어트리뷰트, 트레이스 구조를 계획하는 지침.
- [TraceQL 쿼리 예제](query-editor/traceql-query-examples.md)
- [TraceQL 쿼리 언어 참조](https://grafana.com/docs/tempo/latest/traceql/)
    Tempo 데이터 소스에 문제가 발생하면 [Tempo 데이터 소스 문제 해결하기](https://grafana.com/docs/grafana/latest/datasources/tempo/troubleshooting/)를 참고하세요.

- [Tempo 설정하기](https://grafana.com/docs/grafana/latest/datasources/tempo/configure-tempo-data-source/)
- [트레이싱 데이터 쿼리하기](https://grafana.com/docs/grafana/latest/datasources/tempo/query-editor/)
- [서비스 그래프와 서비스 그래프 보기](https://grafana.com/docs/grafana/latest/datasources/tempo/service-graph/)
- [스팬 필터](span-filters.md)
- [문제 해결](https://grafana.com/docs/grafana/latest/datasources/tempo/troubleshooting/)
