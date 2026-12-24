<!-- 원문: https://grafana.com/docs/grafana/latest/whatsnew/whats-new-in-v7-5/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana v7.5의 새로운 기능

이 문서에는 Grafana v7.5의 릴리스 노트가 포함되어 있습니다. 모든 세부 정보는 전체 [CHANGELOG.md](https://github.com/grafana/grafana/blob/main/CHANGELOG.md)를 읽어 보세요.

## Grafana OSS 기능

이 기능들은 Grafana 오픈 소스 에디션에 포함되어 있습니다.

### 파이 차트 패널 시각화(베타)

Grafana 7.5는 차세대 파이 차트 패널의 베타 버전을 추가합니다.

[그림: 파이 차트 패널](https://grafana.com/static/img/docs/pie-chart-panel/pie-chart-panel-7-5.png)

자세한 내용은 [파이 차트 패널](../visualizations/panels-visualizations/visualizations/pie-chart/index.md)을 참고하세요.

### Loki 경보

Grafana 7.5는 Loki에 대한 경보 지원을 제공합니다. LogQL을 사용하면 "rate()"처럼 로그에서 메트릭을 만들 수 있는 함수로 로그 쿼리를 감쌀 수 있습니다. 그런 다음 메트릭 쿼리를 사용하여 오류 메시지의 비율 같은 것을 계산할 수 있습니다. [로그 파서와 결합](https://www.youtube.com/watch?v=H9z2V0Ib1q0)하면 지연 시간이나 요청 크기처럼 로그 줄 안의 값에서 메트릭을 계산하는 데 사용할 수 있습니다.

Loki에 대한 경보 지원으로 이제 Loki 메트릭 쿼리에 경보를 만들 수 있습니다.

이 변경에 따라 [경보](../alerting/index.md) 문서가 업데이트되었습니다.

[그림: Loki 경보](https://grafana.com/static/img/docs/alerting/alerting-for-loki-7-5.png)

### Loki 레이블 브라우저

새로운 Loki 로그 브라우저를 사용하면 쿼리를 단계별로 구성할 수 있습니다. "job"처럼 고려할 레이블을 선택한 다음 "my-app1"처럼 원하는 값을 선택합니다. 둘 이상의 레이블에서 값을 선택할 수 있으며 패싯이 적용된다는 점에 유의하세요. 즉, 가능한 레이블 조합만 선택할 수 있습니다. 완료되면 쿼리를 로그 쿼리 또는 메트릭 쿼리로 실행할 수 있습니다(메트릭 쿼리는 로그 볼륨을 차트로 반환합니다).

### 새 Prometheus 데이터 소스의 기본 HTTP 메서드 변경

새 Prometheus 데이터 소스의 기본 HTTP 메서드를 POST로 변경했습니다. POST는 GET 메서드를 사용할 때보다 훨씬 큰 쿼리 본문을 허용합니다. 이는 대시보드 변수에 호스트가 많은 경우처럼 대상이 많은 그래프에서 쿼리를 보낼 때 필요합니다. 또한 GET 쿼리는 URL 인코딩되는 반면 POST 메서드의 쿼리는 일반 텍스트이므로 Query Inspector 데이터를 더 쉽게 읽을 수 있습니다.

> **참고:** 이 변경은 프로비저닝된 데이터 소스나 이미 생성된 데이터 소스에는 영향을 주지 않습니다.

이 변경에 따라 [Prometheus 데이터 소스](../datasources/prometheus/index.md) 문서가 업데이트되었습니다.

### Elasticsearch의 단어 강조 표시

Elasticsearch 로그에서 텍스트를 검색하면 이제 쿼리가 반환한 로그 줄에서 일치하는 단어가 강조 표시됩니다.

[그림: Elastic 로그 강조 표시](https://grafana.com/static/img/docs/elasticsearch/elastic-word-highlighting-7-5.png)

### 트레이스 데이터의 개선된 형식 정의

Grafana 7.5에서는 트레이스 뷰의 데이터가 데이터 소스에서 전송되는 방식을 변경했습니다. 필요한 데이터 프레임은 명확한 형식을 가지며, 이는 Grafana에서 데이터가 일반적으로 표현되는 방식과 더 잘 맞습니다. 따라서 서드파티 개발자가 트레이스 뷰를 활용하는 데이터 소스를 더 쉽게 구현할 수 있습니다.

자세한 내용은 [트레이스 데이터 API 문서](../visualizations/explore/trace-integration.md#data-api)를 참고하세요.

### Postgres 데이터 소스의 SSL 인증서 붙여넣기

이전에는 사용자가 SSL 인증서로 연결하도록 Postgres 데이터 소스를 설정하려면 인증서를 서버에 두고 파일 경로로 데이터 소스를 설정해야 했습니다.

이제 사용자는 파일 경로 대신 SSL 인증서 내용을 UI에 붙여넣을 수 있습니다. 이를 통해 서버에 접근할 수 없는 경우에도 인증서를 설정할 수 있습니다.

> **참고:** 사용자가 서버 설정에 접근할 수 없을 수 있으므로 Grafana Cloud에서는 여전히 제한 사항으로 남아 있습니다.

이 변경에 따라 [Postgres 데이터 소스](../datasources/postgres/index.md)와 [프로비저닝](../administration/provisioning/index.md) 문서가 업데이트되었습니다.

### 일부 Azure Monitor 쿼리의 사용 중단 공지

곧 출시될 Grafana 8.0 릴리스에서는 Azure Monitor 데이터 소스의 Application Insights 및 Insights Analytics 쿼리 유형이 사용 중단되고 읽기 전용이 되며, 대신 Metrics와 Logs에서 Application Insights를 쿼리하게 됩니다.

Grafana 7.5에는 이러한 쿼리에 대한 사용 중단 공지와 사용자가 예정된 변경에 대비하는 데 도움이 되는 문서가 포함되어 있습니다.

자세한 내용은 [Application Insights 및 Insights Analytics 사용 중단](../datasources/azure-monitor/index.md#application-insights-and-insights-analytics--removed-)을 참고하세요.

### Cloudwatch 데이터 소스 개선 사항

- CloudWatch 데이터 소스에 eu-south-1 리전 지원이 추가되었습니다. 또한 AWS/Timestream, AWS/RDS(RDS Proxy 메트릭), AWS/NetworkFirewall, AWS/GroundStation, AWS/DDoSProtection 네임스페이스에 새 메트릭이 추가되었습니다. 기여해 주신 [relvira](https://github.com/relvira), [ilyastoli](https://github.com/ilyastoli), [rubycut](https://github.com/rubycut) 님께 깊이 감사드립니다!
- 속도를 높이고 메모리 사용량을 줄이기 위해 List Metrics API 호출에 페이지 제한을 추가했습니다. Grafana 설정 파일의 [list_metrics_page_limit](../setup-grafana/configure-grafana/index.md#list-metrics-page-limit)에 더 큰 값을 입력하여 이 제한을 변경할 수 있습니다.
- 이제 Grafana 설정 파일의 [allowed_auth_providers](../setup-grafana/configure-grafana/index.md#allowed_auth_providers) 및 [assume_role_enabled](../setup-grafana/configure-grafana/index.md#assume_role_enabled) 옵션을 변경하여 인증 공급자를 활성화하거나 비활성화하고 기본값이 아닌 역할을 맡을 수 있습니다. 기본적으로 허용되는 인증 공급자는 *AWS SDK Default*, *Access and secret key*, *Credentials File*이며, 역할은 *Assume role (ARN)*입니다.
- 이제 CloudWatch 데이터 소스 설정 페이지에서 사용자 지정 엔드포인트를 지정할 수 있습니다. 이 필드는 선택 사항이며, 비워 두면 CloudWatch의 기본 엔드포인트가 사용됩니다. 리전 엔드포인트를 지정하면 요청 지연 시간을 줄일 수 있습니다.

    이 변경에 따라 [AWS Cloudwatch 데이터 소스](../datasources/aws-cloudwatch/index.md) 문서가 업데이트되었습니다.

### CloudMonitoring 서비스의 API 제한 증가

이전 버전에서는 CloudMonitoring 데이터 소스에서 서비스 수준 목표(SLO)의 메트릭을 쿼리할 때 **Service** 필드 목록에 처음 100개의 서비스만 나열되었습니다. 이 문제를 해결하기 위해 서비스 나열에 대한 API 제한을 1000으로 늘렸습니다.

### 백엔드 데이터 소스로서의 Tempo

Tempo를 백엔드 데이터 소스로 전환하고 tempo-query(Jaeger) 응답에 대한 지원을 중단했습니다. 이를 설정하려면 이제 Tempo 설정 파일에 설정된 포트를 가리키도록 하면 됩니다.

```yaml
server:
  http_listen_port: 3101
```

이 변경에 따라 [Azure Monitor 데이터 소스](../datasources/azure-monitor/index.md) 문서가 업데이트되었습니다.

## Enterprise 기능

이 기능들은 Grafana Enterprise 에디션에 포함되어 있습니다.

### 쿼리 캐싱

캐싱이 활성화되면 Grafana는 데이터 소스 쿼리의 결과를 임시로 저장합니다. 본인이나 다른 사용자가 같은 쿼리를 다시 제출하면 결과가 데이터 소스(예: Splunk 또는 ServiceNow)가 아니라 캐시에서 반환됩니다.

쿼리 캐싱의 장점은 다음과 같습니다.

- 특히 인기 있는 대시보드의 로드 시간이 빨라집니다.
- API 비용이 줄어듭니다.
- API가 요청의 속도를 제한하거나 스로틀링할 가능성이 줄어듭니다.

캐싱은 현재 모든 백엔드 데이터 소스에서 작동합니다. 캐시를 전역으로 또는 데이터 소스별로 활성화할 수 있으며, 캐시 기간을 데이터 소스별로 설정할 수 있습니다. 캐시는 현재 인메모리 방식입니다.

자세한 내용은 [쿼리 캐싱](../administration/data-source-management/index.md#query-and-resource-caching)을 참고하세요.

### 보고서에서 템플릿 변수 사용하기

템플릿 변수가 있는 대시보드를 만들었다면 보고서를 렌더링할 때 어떤 값을 선택할지 고를 수 있습니다. 이를 통해 대상 독자에 맞게 보고서를 조정하거나 같은 대시보드에서 여러 보고서를 생성하기가 더 쉬워집니다.

설정에서 `templateVariables` 플래그를 사용하여 이 기능을 활성화하세요.

자세한 내용은 [보고서](../visualizations/dashboards/create-reports/index.md#customize-template-variables)를 참고하세요.

### 활성 사용자 제한

Grafana 인스턴스가 라이선스에 허용된 활성 사용자 수를 초과하면 Grafana에 로그인하려는 비활성 사용자의 로그인이 차단됩니다. 활성 사용자는 지난 30일 동안 Grafana에 로그인한 사용자입니다. Grafana에 등록된 전체 사용자 수는 이 규칙에 영향을 주지 않습니다. 이 제한은 Viewer와 Editor/Admin에 각각 별도로 적용되므로, 활성 Viewer 제한에 도달하더라도 새 Editor/Admin은 여전히 로그인할 수 있습니다. 이 규칙에는 10%의 여유분도 포함되어 있으므로, 제한을 10% 초과해야 사용자의 로그인이 차단됩니다.

다음은 예입니다.

어떤 Grafana Enterprise 인스턴스에 Viewer 100명과 Editor/Admin 50명이 포함되어 있습니다. 지난 30일 동안 Viewer 110명과 Editor/Admin 20명이 Grafana에 로그인했습니다.

지난 30일 동안 로그인한 모든 Viewer는 계속 로그인할 수 있습니다.

이전에 비활성 상태였던 Viewer(지난 30일 동안 로그인하지 않은 사람)가 로그인하려고 하면 메시지가 표시되고, 활성 사용자 수가 다시 110명 미만으로 떨어질 때까지 로그인이 차단됩니다. 새 Editor/Admin은 이에 영향을 받지 않으며, 활성 Editor/Admin 수가 55명에 도달할 때까지 계속 로그인할 수 있습니다.

네 번째 장치나 브라우저에 로그인하려고 하면 로그인이 차단됩니다. 동시 세션의 제한은 3개입니다.

네 번째 장치나 브라우저에 로그인하면 가장 오래된 세션에서 로그아웃됩니다.
동시 세션 제한
각 Grafana Enterprise 사용자는 동시 사용자 세션이 3개로 제한됩니다. 사용자가 네 번째 세션을 열면 가장 오랫동안 비활성 상태였던 세션이 자동으로 로그아웃됩니다.

다른 장치나 다른 브라우저에서 Grafana에 로그인하면 새 세션이 생성됩니다. 같은 브라우저의 여러 창과 탭은 모두 같은 세션에 속하므로 Grafana 탭을 많이 열어 두어도 문제가 되지 않습니다.

Grafana Enterprise 라이선스와 제한에 대한 자세한 내용은 [라이선스 제한](../administration/enterprise-licensing/index.md#license-restrictions)을 참고하세요.

## 호환성을 깨는 변경 사항

이번 릴리스에는 알려진 호환성을 깨는 변경 사항이 없습니다.

## 업데이트된 설정

```
[server]
read_timeout = 0
```

들어오는 요청의 읽기를 타임아웃하고 유휴 연결을 닫기까지의 최대 시간을 기간 형식(5s/5m/5ms)으로 설정합니다.
`0`은 요청 읽기에 타임아웃이 없음을 의미합니다.
