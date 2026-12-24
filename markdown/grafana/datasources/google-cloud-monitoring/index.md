<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/google-cloud-monitoring/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Google Cloud Monitoring 데이터 소스

Google Cloud Monitoring은 GCP 리소스, 호스팅된 업타임 프로브, 애플리케이션 계측에서 메트릭, 이벤트, 메타데이터를 수집하는 Google Cloud Platform의 네이티브 모니터링 및 관측 가능성 서비스입니다. Grafana의 Google Cloud Monitoring 데이터 소스를 사용하면 다른 시스템의 메트릭과 함께 이 데이터를 쿼리하고 시각화하여 인프라와 애플리케이션을 포괄적으로 모니터링하는 통합 대시보드를 만들 수 있습니다.

Grafana OSS와 Grafana Enterprise 모두에 Google Cloud Monitoring 데이터 소스가 사전 설치되어 제공되므로 따로 설치할 것이 없습니다. Grafana 릴리스와 독립적으로 업데이트되는 독립형 플러그인으로 패키징되어 있습니다. 자세한 내용은 [플러그인 업데이트](#plugin-updates)를 참고하세요.

## 시작하기

다음 문서는 Google Cloud Monitoring 데이터 소스를 시작하는 데 도움이 됩니다.

- [데이터 소스 설정하기](configure/index.md) - 인증을 설정하고 Google Cloud에 연결합니다.
- [쿼리 편집기](query-editor/index.md) - Metrics, SLO, PromQL 쿼리를 만들고 편집합니다.
- [템플릿 변수](template-variables/index.md) - Google Cloud Monitoring 변수로 동적 대시보드를 만듭니다.
- [어노테이션](annotations/index.md) - 그래프 위에 Google Cloud Monitoring 이벤트를 겹쳐 표시합니다.
- [경보](alerting/index.md) - GCP 메트릭과 SLO를 기반으로 경보 규칙을 만듭니다.
- [Google 인증](google-authentication/index.md) - GCP 접근을 위한 인증 방법을 설정합니다.
- [문제 해결](troubleshooting/index.md) - 일반적인 설정 및 쿼리 오류를 해결합니다.

## 지원되는 쿼리 유형

Google Cloud Monitoring 데이터 소스는 다음 쿼리 유형을 지원합니다.

| 쿼리 유형 | 설명 |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| **Metrics** | 시각적 빌더나 Monitoring Query Language(MQL)를 사용하여 GCP 리소스의 시계열 데이터를 쿼리합니다. |
| **Service Level Objectives (SLOs)** | Google Cloud Monitoring에 정의된 SLO 데이터를 쿼리하여 서비스 신뢰성과 오류 예산을 추적합니다. |
| **PromQL** | Prometheus Query Language(PromQL) 구문을 사용하여 Google Cloud Monitoring 메트릭을 쿼리합니다. |

## 추가 기능

Google Cloud Monitoring 데이터 소스를 설정한 후 다음을 수행할 수 있습니다.

- GCP 메트릭을 사용하여 다양한 [시각화](../../visualizations/panels-visualizations/visualizations/index.md)를 만듭니다.
- 동적 대시보드를 위해 [템플릿 변수](../../visualizations/dashboards/variables/index.md)를 설정하고 사용합니다.
- [변환](../../visualizations/panels-visualizations/query-transform-data/transform-data/index.md)을 추가하여 쿼리 결과를 조작합니다.
- [어노테이션](../../visualizations/dashboards/build-dashboards/annotate-visualizations/index.md)을 추가하여 그래프 위에 이벤트를 겹쳐 표시합니다.
- GCP 메트릭을 기반으로 [경보](../../alerting/index.md)를 설정합니다.
- [Explore](../../visualizations/explore/index.md)를 사용하여 대시보드를 만들지 않고 Google Cloud 데이터를 조사합니다.

## GCP 서비스용 대시보드 가져오기

Google Cloud Monitoring 플러그인에는 더 이상 사전 설정된 대시보드가 번들로 포함되지 않습니다. 이전 버전에는 데이터 소스의 **Dashboards** 탭에서 가져오는, 인기 있는 GCP 서비스용으로 선별된 대시보드가 포함되어 있었습니다. 플러그인 버전 12.6.1부터는 이러한 대시보드가 포함되지 않으므로 **Dashboards** 탭에 표시되지 않습니다.

이에 상응하는 대시보드를 만들려면 다음 중 하나를 수행합니다.

- [Grafana 대시보드 카탈로그](https://grafana.com/grafana/dashboards/?dataSource=stackdriver)에서 Google Cloud Monitoring 데이터 소스를 사용하는 커뮤니티 및 Grafana 제작 대시보드를 찾아봅니다.
- [Google Cloud 대시보드 샘플](https://github.com/GoogleCloudPlatform/monitoring-dashboard-samples)을 참조하여 [쿼리 편집기](query-editor/index.md)로 패널을 다시 만듭니다.

여러 GCP 프로젝트용 대시보드를 만들 때는 설정된 [서비스 계정](google-authentication/index.md)이 접근할 수 있는 프로젝트로 채워진 [템플릿 변수](template-variables/index.md)를 추가하여 드롭다운에서 프로젝트를 전환할 수 있게 합니다.

## 플러그인 업데이트

Grafana v13.2부터 Google Cloud Monitoring 데이터 소스는 Grafana OSS와 Grafana Enterprise 모두에 사전 설치되는 독립형 플러그인입니다. 이를 통해 Grafana 릴리스와 독립적으로 더 자주 업데이트할 수 있습니다. Grafana는 서버를 재시작할 때마다 플러그인 카탈로그를 자동으로 확인하고 최신 버전을 설치합니다.

이 동작을 조정하려면 다음과 같이 합니다.

- **자동 업데이트 끄기:** [설정 파일](../../setup-grafana/configure-grafana/index.md)에서 `preinstall_auto_update`를 `false`로 설정합니다.
- **수동으로 업데이트하기:** Grafana를 재시작하지 않고 언제든지 **Administration > Plugins** 페이지에서 업데이트합니다.

독립형 플러그인에는 Grafana 12.3.0 이상이 필요합니다. Grafana 12.2 이하에 번들로 포함된 Google Cloud Monitoring 데이터 소스는 이전과 같이 계속 작동합니다. 이러한 버전은 이 변경의 영향을 받지 않습니다.

Grafana 12.3.x부터 13.1.x까지를 실행하는 사용자는 Grafana 13.2로 업그레이드하기 전에 최신 기능을 원하는 경우 플러그인 카탈로그에서 독립형 플러그인을 설치할 수 있습니다. 이러한 버전에서 독립형 플러그인을 사용하려면 [설정 파일](../../setup-grafana/configure-grafana/index.md)에 다음을 추가합니다.

```ini
[plugin.stackdriver]
as_external = true

[plugins]
; Install the latest version on startup:
preinstall_sync = stackdriver
; Or install a specific version:
; preinstall_sync = stackdriver@<version>
```

## Grafana CLI로 쿼리하기

Grafana CLI인 `gcx`를 사용하여 명령줄과 AI 코딩 에이전트에서 이 데이터 소스를 쿼리할 수 있습니다. `gcx`는 사용자와 에이전트에게 Grafana 데이터 소스에 대한 구조화된 터미널 기반 접근을 제공하며, 이는 자동화와 에이전트 주도 조사에 유용합니다.

`gcx`는 Grafana Cloud와 Grafana OSS 또는 Enterprise v12 이상을 지원합니다. 쿼리하기 전에 `gcx`를 설치하고 인증하세요. 설치, 설정, 전체 명령 레퍼런스는 [`gcx` CLI 문서](https://grafana.com/docs/grafana/latest/ai-tools/grafana-cli/gcx/)를 참고하세요.

예를 들어 Google Cloud Monitoring 데이터 소스를 탐색하고 쿼리하려면 `gcx datasources cloudmonitoring` 명령을 사용합니다.

```sh
# List the projects and metrics available to the data source
gcx datasources cloudmonitoring list-projects -d <DATASOURCE_UID>
gcx datasources cloudmonitoring list-metrics -d <DATASOURCE_UID> --project my-project --service compute.googleapis.com

# Run a structured metrics query
gcx datasources cloudmonitoring query -d <DATASOURCE_UID> --project my-project \
  --metric compute.googleapis.com/instance/cpu/utilization --since 1h

# Split the result into one series per instance with a cross-series reducer
gcx datasources cloudmonitoring query -d <DATASOURCE_UID> --project my-project \
  --metric compute.googleapis.com/instance/cpu/utilization \
  --reducer REDUCE_MEAN --group-by resource.label.instance_name --since 1h
```

`<DATASOURCE_UID>`를 Google Cloud Monitoring 데이터 소스의 UID로 바꿉니다. `gcx` 컨텍스트에 `datasources.cloudmonitoring`이 설정되어 있으면 `-d` 플래그를 생략할 수 있습니다. 쿼리는 표현식 기반이 아니라 구조화된 방식이므로 `--project`와 `--metric`이 필수입니다. `--group-by` 플래그에는 `REDUCE_NONE`이 아닌 `--reducer`가 필요하며, `--filter` 일치는 정확히 일치하고 대소문자를 구분하며 정규 표현식이나 와일드카드를 지원하지 않습니다. `list-projects`와 `list-metrics` 명령은 유효한 값을 찾는 데 도움이 됩니다.

## 관련 자료

- [Google Cloud Monitoring 문서](https://cloud.google.com/monitoring/docs)
- [Monitoring Query Language(MQL) 레퍼런스](https://cloud.google.com/monitoring/mql/reference)
- [Google Cloud 메트릭 목록](https://cloud.google.com/monitoring/api/metrics_gcp)
- [Grafana 커뮤니티 포럼](https://community.grafana.com/)
