<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/influxdb/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# InfluxDB 데이터 소스

[InfluxDB](https://www.influxdata.com/products/)는 [InfluxData](https://www.influxdata.com/)가 개발한 오픈 소스 시계열 데이터베이스(TSDB)입니다. 운영 모니터링, 애플리케이션 메트릭, IoT 센서 데이터, 실시간 분석 같은 분야에서 시계열 데이터를 빠르고 가용성 높게 저장하고 검색하는 데 최적화되어 있습니다.

Grafana에는 InfluxDB 데이터 소스가 기본으로 포함되어 제공됩니다. 이 데이터 소스는 Grafana OSS와 Grafana Enterprise 모두에 사전 설치되어 있으므로 따로 설치할 것이 없습니다. Grafana가 Grafana 릴리스와 독립적으로 업데이트할 수 있는 독립형 플러그인으로 패키징되어 있습니다. 자세한 내용은 [플러그인 업데이트](#plugin-updates)를 참고하세요.

Grafana는 이 데이터 소스에 대해 세 가지 쿼리 언어(SQL, InfluxQL, Flux) 선택을 포함한 여러 설정 옵션을 제공합니다. SQL과 InfluxQL은 시각적 빌더와 코드 편집 모드를 모두 제공하고, Flux는 코드 편집기만 제공합니다.

## 지원되는 버전

이 데이터 소스는 다음 InfluxDB 제품을 지원합니다.

- InfluxDB OSS 1.x, 2.x, 3.x
- InfluxDB Enterprise 1.x, 3.x
- InfluxDB Cloud Serverless
- InfluxDB Cloud Dedicated
- InfluxDB Cloud (TSM)

## 지원되는 기능

| 기능 | 지원 여부 |
| ----------- | --------- |
| 메트릭 | 예 |
| 로그 | 예 |
| 트레이스 | 아니요 |
| 경보 | 예 |
| 어노테이션 | 예 |

## 시작하기

다음 문서는 InfluxDB 데이터 소스를 설정하고 사용하는 데 도움이 됩니다.

- [InfluxDB 데이터 소스 설정하기](configure/index.md)
- [InfluxDB 쿼리 편집기](query-editor/index.md)
- [InfluxDB 템플릿 변수](template-variables/index.md)
- [InfluxDB 어노테이션](annotations/index.md)
- [InfluxDB 경보](alerting/index.md)
- [InfluxDB 데이터 소스 문제 해결](troubleshooting/index.md)

## 추가 기능

데이터 소스를 설정한 후 다음을 수행할 수 있습니다.

- [Explore](../../visualizations/explore/index.md)를 사용하여 대시보드를 만들지 않고 데이터를 쿼리합니다.
- [변환](../../visualizations/panels-visualizations/query-transform-data/transform-data/index.md)을 추가하여 쿼리 결과를 조작합니다.
- 동적 대시보드를 위해 [템플릿 변수](../../visualizations/dashboards/variables/index.md)를 설정합니다.
- [대시보드를 만들어](../../visualizations/dashboards/build-dashboards/index.md) InfluxDB 데이터를 시각화합니다.
- InfluxDB 쿼리 결과를 기반으로 [경보](../../alerting/index.md) 규칙을 설정합니다.

InfluxDB 데이터 소스가 작동하는 모습을 보려면 Grafana Play의 다음 데모 대시보드를 살펴보세요.

[Grafana Play: InfluxDB 3.0: 미국 시간별 전력망 모니터](https://play.grafana.org/d/f9a5b2d1-0227-4341-93fd-113fedba6481/)

## 플러그인 업데이트

Grafana v13.2부터 InfluxDB 데이터 소스는 Grafana OSS와 Enterprise 모두에 사전 설치되는 독립형 플러그인입니다. 이를 통해 Grafana 릴리스와 독립적으로 더 자주 업데이트할 수 있습니다. Grafana는 서버를 재시작할 때마다 플러그인 카탈로그를 자동으로 확인하고 최신 버전을 설치합니다.

이 동작을 조정하려면 다음과 같이 합니다.

- **자동 업데이트 끄기:** [설정 파일](../../setup-grafana/configure-grafana/index.md)에서 `preinstall_auto_update`를 `false`로 설정합니다.
- **수동으로 업데이트하기:** Grafana를 재시작하지 않고 언제든지 **Administration > Plugins** 페이지에서 업데이트합니다.

독립형 플러그인에는 Grafana 12.3.0 이상이 필요합니다. Grafana 13.1 이하에 번들로 포함된 InfluxDB 데이터 소스는 이전과 같이 계속 작동합니다. 해당 버전은 이 변경의 영향을 받지 않습니다.

!!! caution

    Grafana는 플러그인 버전 13.1.0 이상을 실행할 것을 권장합니다. 이전 버전은 기본 로그 수준에서 API 토큰을 Grafana 서버 로그에 일반 텍스트로 기록할 수 있었습니다. 이전 버전을 실행한 적이 있다면 서버 로그를 민감한 정보로 취급하고 노출되었을 수 있는 토큰을 모두 교체하세요.

Grafana 12.3.x부터 13.1.x까지를 실행하는 사용자는 Grafana 13.2로 업그레이드하기 전에 최신 기능을 원하는 경우 플러그인 카탈로그에서 독립형 플러그인을 설치할 수 있습니다. 이러한 버전에서 독립형 플러그인을 사용하려면 [설정 파일](../../setup-grafana/configure-grafana/index.md)에 다음을 추가합니다.

```ini
[plugin.influxdb]
as_external = true

[plugins]
; Install the latest version on startup:
preinstall_sync = influxdb
; Or install a specific version:
; preinstall_sync = influxdb@<version>
```

자체 관리형 Grafana에서는 플러그인 버전을 직접 제어합니다. 문제가 있는 업데이트 이후 롤백하려면 `preinstall_sync = influxdb@<version>`으로 정상 작동이 확인된 버전을 고정하고 Grafana를 재시작하거나, **Administration > Plugins** 페이지에서 특정 버전을 설치합니다.

!!! note

    Grafana Cloud에서는 플러그인 업데이트가 자동으로 관리됩니다. 플러그인을 특정 버전으로 고정하거나 이전 버전으로 직접 롤백할 수 없습니다. 플러그인 업데이트로 인해 대시보드나 쿼리에 문제가 발생하면 Grafana 지원팀에 문의하세요.

## Grafana CLI로 쿼리하기

Grafana CLI인 `gcx`를 사용하여 명령줄과 AI 코딩 에이전트에서 이 데이터 소스를 쿼리할 수 있습니다. `gcx`는 사용자와 에이전트에게 Grafana 데이터 소스에 대한 구조화된 터미널 기반 접근을 제공하며, 이는 자동화와 에이전트 주도 조사에 유용합니다.

`gcx`는 Grafana Cloud와 Grafana OSS 또는 Enterprise v12 이상을 지원합니다. 쿼리하기 전에 `gcx`를 설치하고 인증하세요. 설치, 설정, 전체 명령 레퍼런스는 [`gcx` CLI 문서](https://grafana.com/docs/grafana/latest/ai-tools/grafana-cli/gcx/)를 참고하세요.

예를 들어 InfluxDB 데이터 소스를 쿼리하려면 `gcx datasources influxdb` 명령을 사용합니다.

```sh
# Run a query (InfluxQL, Flux, or SQL, auto-detected from the data source)
gcx datasources influxdb query -d <DATASOURCE_UID> 'SELECT mean("value") FROM "cpu" WHERE time > now() - 1h'

# List measurements (add --bucket to use Flux mode)
gcx datasources influxdb list-measurements -d <DATASOURCE_UID>

# List field keys and tag keys, optionally filtered by measurement
gcx datasources influxdb list-field-keys -d <DATASOURCE_UID> --measurement cpu
gcx datasources influxdb list-tag-keys -d <DATASOURCE_UID> --measurement cpu

# List the values for a tag key
gcx datasources influxdb list-tag-values -d <DATASOURCE_UID> --key host
```

`<DATASOURCE_UID>`를 InfluxDB 데이터 소스의 UID로 바꿉니다. `gcx` 컨텍스트에 `datasources.influxdb`가 설정되어 있으면 `-d` 플래그를 생략할 수 있습니다. `list-field-keys`, `list-tag-keys`, `list-tag-values` 명령은 InfluxQL 모드에서만 작동합니다.

## 관련 자료

- [공식 InfluxDB 문서](https://docs.influxdata.com/)
- [Grafana 커뮤니티 포럼](https://community.grafana.com/)
