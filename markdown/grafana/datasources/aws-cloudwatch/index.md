<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/aws-cloudwatch/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Amazon CloudWatch 데이터 소스

Amazon CloudWatch는 AWS 리소스, 애플리케이션, 서비스에서 메트릭, 로그, 이벤트를 수집, 집계, 저장하는 AWS 네이티브 모니터링 및 관측 가능성 서비스입니다. CloudWatch를 사용하면 성능 데이터를 시각화하고, 시스템 상태를 추적하고, 정의된 임계값을 기반으로 자동화된 경보를 설정할 수 있습니다. Grafana의 Amazon CloudWatch 데이터 소스는 이러한 기능을 확장하여 CloudWatch 데이터를 쿼리하고, 통합 대시보드에서 다른 시스템의 데이터와 연관 지을 수 있는 풍부한 대화형 시각화를 만들 수 있게 합니다.

Grafana는 Amazon CloudWatch 플러그인을 기본적으로 지원하므로 플러그인을 설치할 필요가 없습니다.

## 지원되는 기능

| 기능 | 지원 여부 |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 메트릭 | 예 |
| 로그 | 예 |
| 트레이스 | 아니요. AWS X-Ray 트레이스에는 [AWS Application Signals 데이터 소스](https://grafana.com/docs/plugins/grafana-x-ray-datasource/latest/)(이전의 AWS X-Ray 데이터 소스)를 사용하세요. |
| 경보 | 예 |
| 어노테이션 | 예 |

## 시작하기

다음 문서는 CloudWatch 데이터 소스 작업을 시작하는 데 도움이 됩니다.

- [CloudWatch 데이터 소스 설정하기](configure/index.md)
- [CloudWatch 쿼리 편집기](query-editor/index.md)
- [템플릿과 변수](template-variables/index.md)
- [AWS 인증 설정하기](aws-authentication/index.md)
- [CloudWatch 어노테이션](annotations/index.md)
- [CloudWatch 경보](alerting/index.md)
- [CloudWatch 문제 해결하기](troubleshooting/index.md)

## 사전 설정된 대시보드 가져오기

CloudWatch 데이터 소스에는 널리 사용되는 다섯 가지 AWS 서비스에 대해 선별된 사전 설정된 대시보드가 포함되어 있습니다.

- **Amazon Elastic Compute Cloud:** `Amazon EC2`
- **Amazon Elastic Block Store:** `Amazon EBS`
- **AWS Lambda:** `AWS Lambda`
- **Amazon CloudWatch Logs:** `Amazon CloudWatch Logs`
- **Amazon Relational Database Service:** `Amazon RDS`

선별된 대시보드를 가져오려면 다음을 수행합니다.

1. 데이터 소스의 설정 페이지로 이동합니다.
1. **Dashboards** 탭을 클릭합니다.

    그러면 가져올 수 있는 선별된 대시보드가 표시됩니다.

1. 가져오려는 각 대시보드에 대해 **Import**를 클릭합니다.

[Image: CloudWatch 사전 설정된 대시보드 Grafana v12.1](https://grafana.com/media/docs/cloudwatch/preconfigured-dashboards-cloudwatch-v12.1.png)

이러한 대시보드 중 하나를 사용자 지정하려면 다른 이름으로 저장할 것을 권장합니다. 그렇지 않으면 Grafana를 업그레이드할 때 새 버전이 사용자 지정 내용을 덮어씁니다.

## 추가 기능

Amazon CloudWatch 데이터 소스를 설치하고 설정한 후 다음을 수행할 수 있습니다.

- 다양한 [시각화](../../visualizations/panels-visualizations/visualizations/index.md) 만들기
- [템플릿과 변수](../../visualizations/dashboards/variables/index.md)를 설정하고 사용합니다
- [변환](../../visualizations/panels-visualizations/query-transform-data/transform-data/index.md)을 추가합니다
- [어노테이션](../../visualizations/dashboards/build-dashboards/annotate-visualizations/index.md)을 추가합니다
- [경보](../../alerting/index.md)를 설정합니다
- [쿼리 캐싱](../../administration/data-source-management/index.md#query-and-resource-caching)으로 성능을 최적화합니다

## 비용 제어하기

Grafana용 Amazon CloudWatch 데이터 소스는 [`ListMetrics`](https://docs.aws.amazon.com/AmazonCloudWatch/latest/APIReference/API_ListMetrics.html)와 [`GetMetricData`](https://docs.aws.amazon.com/AmazonCloudWatch/latest/APIReference/API_GetMetricData.html) CloudWatch API 호출을 사용하여 메트릭을 나열하고 가져옵니다.
CloudWatch Logs 요금은 CloudWatch Logs Insights 쿼리를 통해 수집, 보관, 분석한 데이터 양을 기준으로 합니다.
쿼리 편집기에서 차원을 선택할 때마다 Grafana는 `ListMetrics` API 요청을 보냅니다.
쿼리 편집기에서 쿼리를 변경할 때마다 Grafana는 `GetMetricData` API에 새 요청을 보냅니다.

!!! note

    Grafana는 이제 CloudWatch 쿼리에 `GetMetricStatistics` 대신 `GetMetricData` API를 사용합니다. 이 변경으로 CloudWatch 메트릭 수식에 대한 지원이 개선되고, 와일드카드를 사용하거나 `Match Exact` 옵션을 비활성화할 때 Grafana가 검색 표현식을 자동으로 생성할 수 있습니다.

    `GetMetricStatistics` 요청과 달리 `GetMetricData` 요청은 CloudWatch API 프리 티어 대상이 아닙니다.

자세한 내용은 [CloudWatch 요금 페이지](https://aws.amazon.com/cloudwatch/pricing/)를 참고하세요.

## 서비스 할당량 관리하기

AWS는 AWS 계정의 리소스, 작업, 항목에 대한 할당량(제한)을 정의합니다.
대시보드의 쿼리 수와 대시보드에 접근하는 사용자 수에 따라 다양한 CloudWatch 및 CloudWatch Logs 리소스의 사용량 제한에 도달할 수 있습니다.
할당량은 계정별, 리전별로 정의됩니다.

여러 리전을 사용하거나 여러 계정을 쿼리하기 위해 둘 이상의 CloudWatch 데이터 소스를 설정한 경우, 제한에 도달한 각 계정과 리전에 대해 할당량 증가를 요청해야 합니다.

할당량 증가를 요청하려면 [AWS Service Quotas 콘솔](https://console.aws.amazon.com/servicequotas/home#!/services/monitoring/quotas/L-5E141212)을 방문하세요.
자세한 내용은 [Service Quotas](https://docs.aws.amazon.com/servicequotas/latest/userguide/intro.html)와 [CloudWatch 제한](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/cloudwatch_limits.html)에 대한 AWS 문서를 참고하세요.

## 교차 계정 관측 가능성

CloudWatch 플러그인을 사용하면 여러 리전 계정에 걸쳐 애플리케이션을 모니터링하고 문제를 해결할 수 있습니다. 교차 계정 관측 가능성을 사용하면 계정 경계를 걱정하지 않고 메트릭과 로그를 원활하게 검색, 시각화, 분석할 수 있습니다.

이 기능을 사용하려면 [CloudWatch Settings 아래의 AWS 콘솔](https://aws.amazon.com/blogs/aws/new-amazon-cloudwatch-cross-account-observability/)에서 모니터링 계정과 소스 계정을 설정한 다음 필요한 IAM 권한을 추가합니다. 교차 계정 관측 가능성 작업은 [권한 레퍼런스](configure/index.md#permissions-reference)를 참고하세요.

## Grafana CLI로 쿼리하기

Grafana CLI인 `gcx`를 사용하여 명령줄과 AI 코딩 에이전트에서 이 데이터 소스를 쿼리할 수 있습니다. `gcx`는 사용자와 에이전트에게 Grafana 데이터 소스에 대한 구조화된 터미널 기반 접근을 제공하며, 이는 자동화와 에이전트 주도 조사에 유용합니다.

`gcx`는 Grafana Cloud와 Grafana OSS 또는 Enterprise v12 이상을 지원합니다. 쿼리하기 전에 `gcx`를 설치하고 인증하세요. 설치, 설정, 전체 명령 레퍼런스는 [`gcx` CLI 문서](https://grafana.com/docs/grafana/latest/ai-tools/grafana-cli/gcx/)를 참고하세요.

예를 들어 CloudWatch 데이터 소스를 탐색하고 쿼리하려면 `gcx datasources cloudwatch` 명령을 사용합니다.

```sh
# Discover the regions, namespaces, and metrics available to the data source
gcx datasources cloudwatch list-regions -d <DATASOURCE_UID>
gcx datasources cloudwatch list-namespaces -d <DATASOURCE_UID> --region us-east-1
gcx datasources cloudwatch list-metrics -d <DATASOURCE_UID> --region us-east-1 --namespace AWS/EC2

# List the dimension keys for a metric
gcx datasources cloudwatch list-dimensions -d <DATASOURCE_UID> --region us-east-1 --namespace AWS/EC2 --metric CPUUtilization

# List AWS accounts available through cross-account monitoring
gcx datasources cloudwatch list-accounts -d <DATASOURCE_UID> --region us-east-1

# Run a structured metric query
gcx datasources cloudwatch query -d <DATASOURCE_UID> --region us-east-1 --namespace AWS/EC2 --metric CPUUtilization \
  --dimensions InstanceId=i-0123456789abcdef0 --since 1h
```

_`<DATASOURCE_UID>`_ 부분을 CloudWatch 데이터 소스의 UID로 바꾸세요. `gcx` 컨텍스트에 `datasources.cloudwatch`가 설정되어 있으면 `-d` 플래그를 생략할 수 있습니다. CloudWatch 쿼리는 표현식 기반이 아니라 구조화되어 있으므로 `--region`, `--namespace`, `--metric`이 필수입니다. `list-accounts` 명령은 교차 계정 모니터링용으로 설정된 데이터 소스에 대해서만 데이터를 반환합니다.

## 관련 자료

- [Amazon CloudWatch 문서](https://docs.aws.amazon.com/cloudwatch/)
- [CloudWatch 문제 해결하기](troubleshooting/index.md)
- [Grafana 커뮤니티 포럼](https://community.grafana.com/)
