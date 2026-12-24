<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/prometheus/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Prometheus 데이터 소스

Prometheus는 모니터링과 경보에 사용되는 메트릭을 스크레이프하고 저장하는 오픈 소스 모니터링 시스템이자 시계열 데이터베이스입니다.

Prometheus 데이터 소스는 Grafana에 미리 설치되어 있으므로 수동으로 설치할 필요가 없습니다. 쿼리 편집기에서 [PromQL](https://prometheus.io/docs/prometheus/latest/querying/basics/)로 쿼리를 작성하거나, [Metrics Drilldown](https://grafana.com/docs/grafana/latest/explore/simplified-exploration/metrics/)을 사용하여 쿼리를 작성하지 않고 메트릭을 탐색할 수 있습니다. Prometheus 데이터 소스는 [Grafana Mimir](https://grafana.com/docs/mimir/latest/), [Thanos](https://thanos.io/tip/components/query.md/) 등 [Prometheus 쿼리 API](https://prometheus.io/docs/prometheus/latest/querying/api/)를 구현하는 다른 프로젝트와도 함께 동작합니다.

## 지원되는 기능

| 기능         | 지원 여부 |
| --------------- | --------- |
| 메트릭         | 예       |
| 경보        | 예       |
| 어노테이션     | 예       |
| 기록 규칙 | 예       |
| 예시(exemplar)       | 예       |

## 시작하기

다음 문서는 Prometheus 데이터 소스를 설정하고 사용하는 데 도움이 됩니다.

- [Prometheus 데이터 소스 설정하기](configure/index.md)
- [Prometheus 쿼리 편집기](query-editor/index.md)
- [템플릿 변수](template-variables/index.md)
- [어노테이션](annotations/index.md)
- [경보](alerting/index.md)
- [문제 해결](troubleshooting/index.md)

## 추가 기능

Prometheus 데이터 소스를 설정한 후에는 다음을 할 수 있습니다.

- [Metrics Drilldown](https://grafana.com/docs/grafana/latest/explore/simplified-exploration/metrics/)을 사용하여 PromQL을 작성하지 않고 Prometheus 메트릭을 둘러보고 탐색합니다.
- [Explore](../../visualizations/explore/index.md)를 사용하여 대시보드를 만들지 않고 데이터를 쿼리합니다.
- [변환](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/query-transform-data/transform-data/)을 추가하여 쿼리 결과를 조작합니다.
- 미리 집계된 데이터를 위한 [기록된 쿼리](https://grafana.com/docs/grafana/latest/administration/recorded-queries/)를 만듭니다.
- [저장된 쿼리](../../visualizations/panels-visualizations/query-transform-data/index.md#saved-queries)로 대시보드, Explore, 어노테이션에서 PromQL 쿼리를 저장하고 재사용합니다(Grafana Enterprise와 Grafana Cloud에서 사용 가능).
- 다양한 [시각화](../../visualizations/panels-visualizations/visualizations/index.md)를 만듭니다.

Prometheus 데이터 소스가 동작하는 모습을 보려면 Grafana Play에서 다음 데모 대시보드를 살펴보세요.

[Grafana Play: The Four Golden Signals](https://play.grafana.org/d/000000109/)

## 클라우드 관리형 Prometheus 서비스

!!! note

    Grafana 13에서 핵심 Prometheus 데이터 소스는 더 이상 SigV4(AWS) 또는 Azure AD 인증을 지원하지 않습니다. 이러한 인증 방법은 전용 플러그인으로 마이그레이션되었습니다.

    - **Amazon Managed Service for Prometheus:** [Amazon Managed Service for Prometheus 데이터 소스](https://grafana.com/grafana/plugins/grafana-amazonprometheus-datasource/)를 사용하세요. 마이그레이션에 대한 자세한 내용은 [AWS 인증(사용 중단)](configure/aws-authentication.md)을 참고하세요.
    - **Azure Monitor Managed Service for Prometheus:** [Azure Monitor Managed Service for Prometheus 데이터 소스](https://grafana.com/grafana/plugins/grafana-azureprometheus-datasource/)를 사용하세요. 마이그레이션에 대한 자세한 내용은 [Azure 인증(사용 중단)](configure/azure-authentication.md)을 참고하세요.

    이러한 방법을 사용하는 기존 데이터 소스는 시작 시 자동으로 마이그레이션됩니다.

## 플러그인 업데이트

Grafana에는 여전히 Prometheus 데이터 소스가 기본으로 제공됩니다. Grafana OSS와 Grafana Enterprise에 모두 미리 설치되어 있으므로 설치할 것이 없습니다. Grafana v13.2부터는 Grafana 코드베이스에 내장되는 대신 독립형 플러그인으로 패키징되므로, Grafana 릴리스를 기다리지 않고 필요에 따라 플러그인을 업데이트할 수 있습니다. 기본적으로 Grafana는 서버가 재시작될 때마다 플러그인 카탈로그를 확인하고 최신 버전을 설치합니다.

이 동작을 조정하려면 다음과 같이 합니다.

- **자동 업데이트 끄기:** [설정 파일](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/)에서 `preinstall_auto_update`를 `false`로 설정합니다.
- **수동으로 업데이트하기:** Grafana를 재시작하지 않고 언제든지 **Administration > Plugins** 페이지에서 업데이트합니다.

독립형 플러그인에는 Grafana 12.3.0 이상이 필요합니다. Grafana 13.1 이하에 번들로 제공된 Prometheus 데이터 소스는 이전과 같이 계속 동작하며, 해당 버전은 이 변경의 영향을 받지 않습니다.

Grafana 12.3.x부터 13.1.x까지를 실행하는 사용자는 Grafana 13.2로 업그레이드하기 전에 최신 기능을 원하면 플러그인 카탈로그에서 독립형 플러그인을 설치할 수 있습니다. Grafana 12.3.x부터 13.1.x까지에서 독립형 플러그인을 사용하려면 [설정 파일](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/)에 다음을 추가합니다.

```ini
[plugin.prometheus]
as_external = true

[plugins]
; Install the latest version on startup:
preinstall_sync = prometheus
; Or install a specific version:
; preinstall_sync = prometheus@<version>
```

## Grafana CLI로 쿼리하기

Grafana CLI인 `gcx`를 사용하여 명령줄과 AI 코딩 에이전트에서 이 데이터 소스를 쿼리할 수 있습니다. `gcx`는 사용자와 에이전트에게 Grafana 데이터 소스에 대한 구조화된 터미널 기반 접근을 제공하며, 이는 자동화와 에이전트 주도 조사에 유용합니다.

`gcx`는 Grafana Cloud와 Grafana OSS 또는 Enterprise v12 이상을 지원합니다. 쿼리하기 전에 `gcx`를 설치하고 인증하세요. 설치, 설정, 전체 명령 레퍼런스는 [`gcx` CLI 문서](https://grafana.com/docs/grafana/latest/ai-tools/grafana-cli/gcx/)를 참고하세요.

예를 들어 Prometheus 데이터 소스를 쿼리하려면 `gcx datasources prometheus` 명령을 사용합니다.

```sh
# Run an instant PromQL query using an explicit data source UID
gcx datasources prometheus query -d <DATASOURCE_UID> 'up{job="grafana"}'

# Run a range query over the last hour
gcx datasources prometheus query -d <DATASOURCE_UID> 'rate(http_requests_total[5m])' --since 1h --step 1m

# List all labels, or the values for a single label
gcx datasources prometheus labels -d <DATASOURCE_UID>
gcx datasources prometheus labels -d <DATASOURCE_UID> --label job

# Get metadata, including the type and help text, for a metric
gcx datasources prometheus metadata -d <DATASOURCE_UID> --metric http_requests_total
```

*`<DATASOURCE_UID>`*를 Prometheus 데이터 소스의 UID로 바꾸세요. `gcx` 컨텍스트에 `datasources.prometheus`가 설정되어 있으면 `-d` 플래그를 생략할 수 있습니다. 같은 명령은 Amazon Managed Service for Prometheus와 그 밖의 `grafana-*prometheus-datasource` 계열을 포함하여 `gcx`가 이 리졸버에 매핑하는 Prometheus 호환 데이터 소스에서도 동작합니다.

## 관련 자료

- [Prometheus란?](../../fundamentals/intro-to-prometheus/index.md)
- [Prometheus 데이터 모델](https://prometheus.io/docs/concepts/data_model/)
- [Prometheus 시작하기](https://prometheus.io/docs/prometheus/latest/getting_started/)
- [Grafana 커뮤니티 포럼](https://community.grafana.com/)
