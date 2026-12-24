<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/aws-cloudwatch/configure/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Amazon CloudWatch 데이터 소스 설정하기

이 문서에서는 Amazon CloudWatch 데이터 소스를 설정하는 방법과 사용 가능한 설정 옵션을 설명합니다. 데이터 소스 추가 및 관리에 대한 일반 정보는 [데이터 소스 관리](../../../administration/data-source-management/index.md)를 참고하세요.

## 시작하기 전에

- CloudWatch 데이터 소스를 설정하려면 `Organization administrator` 역할이 있어야 합니다. 조직 관리자는 Grafana 프로비저닝 시스템으로 [YAML을 통해 데이터 소스를 설정](#provision-the-data-source)할 수도 있습니다.

- Grafana에는 CloudWatch 데이터 소스 플러그인이 내장되어 있으므로 플러그인을 설치할 필요가 없습니다.

- CloudWatch 보안 설정을 숙지하고 필요한 보안 인증서, 클라이언트 인증서, 클라이언트 키를 준비합니다.

## 주요 개념

AWS를 처음 사용한다면 설정 전반에서 다음 용어가 사용됩니다.

| 용어 | 설명 |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **IAM policy** | AWS API 작업에 대한 권한을 부여하는, ID에 연결된 JSON 문서입니다. |
| **IAM role** | 신뢰할 수 있는 엔터티가 장기 키를 사용하는 대신 일시적으로 수임할 수 있는, 권한이 있는 ID입니다. |
| **Assume role** | 한 ID가 IAM 역할의 권한을 일시적으로 넘겨받을 수 있게 하는 AWS 메커니즘으로, 교차 계정 접근에 자주 사용됩니다. |
| **External ID** | 다른 당사자가 사용자를 대신하여 역할을 수임하지 못하도록 하는, 역할의 신뢰 정책에 있는 공유 값입니다. |
| **STS(Security Token Service)** | 역할을 수임할 때 사용되는 단기 임시 자격 증명을 발급하는 AWS 서비스입니다. |
| **교차 계정 관측 가능성(OAM)** | Observability Access Manager를 통해 관리되는 AWS 기능으로, 모니터링 계정과 소스 계정을 연결하여 여러 계정의 메트릭과 로그를 쿼리할 수 있게 합니다. |

## CloudWatch 데이터 소스 추가하기

새 CloudWatch 데이터 소스를 설정하려면 다음 단계를 완료합니다.

1. 왼쪽 메뉴에서 **Connections**를 클릭합니다.
1. **Add new connection**을 클릭합니다.
1. 검색창에 `CloudWatch`를 입력합니다.
1. **CloudWatch data source**를 선택합니다.
1. 오른쪽 위에서 **Add new data source**를 클릭합니다.

Grafana가 **Settings** 탭으로 이동하며, 여기에서 CloudWatch 설정을 구성합니다.

## UI에서 데이터 소스 설정하기

다음은 CloudWatch 데이터 소스의 설정 옵션입니다.

| **설정** | **설명** |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| **Name** | 데이터 소스 이름입니다. 패널과 쿼리에서 데이터 소스를 참조할 때 사용하는 이름을 설정합니다. |
| **Default** | 대시보드 패널에서 기본 이름으로 선택하려면 켭니다. 대시보드 패널로 이동하면 이 데이터 소스가 기본으로 선택됩니다. |

Grafana 플러그인의 AWS 요청은 AWS Identity and Access Management(IAM) 역할 또는 IAM 사용자를 대신하여 이루어집니다.
특정 API 작업을 수행하려면 IAM 사용자 또는 IAM 역할에 관련 정책이 연결되어 있어야 합니다.

인증 옵션과 설정 세부 정보는 [AWS 인증](../aws-authentication/index.md)을 참고하세요.

| 설정 | 설명 |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Authentication Provider** | 사용할 AWS 자격 증명 체인을 지정합니다. Grafana 플러그인의 AWS 요청은 IAM 역할 또는 IAM 사용자를 대신하여 이루어집니다. IAM 사용자 또는 IAM 역할에는 필요한 API 작업을 수행하는 데 필요한 정책이 있어야 합니다. |

**Access & secret key:**

인증하려면 액세스 키 ID와 시크릿 액세스 키를 모두 사용해야 합니다.

| 설정 | 설명 |
| --------------------- | ---------------------------- |
| **Access Key ID** | 키 ID를 입력합니다. |
| **Secret Access Key** | 시크릿 액세스 키를 입력합니다. |

**Credentials file:**

**Credentials file** 인증 공급자를 선택하면 AWS 공유 자격 증명 파일에서 읽을 프로파일을 지정할 수 있습니다.

| 설정 | 설명 |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| **Credentials Profile Name** | 자격 증명 파일에 지정된 `~/.aws/credentials`의 프로파일 이름입니다. `default` 프로파일을 사용하려면 비워 둡니다. |

**Assume Role**:

| 설정 | 설명 |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Assume Role ARN** | _선택 사항입니다._ 수임할 IAM 역할의 ARN을 지정합니다. 이렇게 하면 선택한 인증 방법이 직접 사용되지 않고 역할을 수임하는 데 사용됩니다. |
| **External ID** | 외부 ID가 필요한 다른 AWS 계정의 역할을 수임하는 경우 여기에 지정합니다. |

**Additional Settings:**

| 설정 | 설명 |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Endpoint** | _선택 사항_. AWS 서비스의 사용자 지정 엔드포인트를 지정합니다. |
| **Default Region** | AWS 리전을 지정합니다. 예: 리전이 US West (Oregon)이면 `us-west-2`를 사용합니다. |
| **Namespaces of Custom Metrics** | 하나 이상의 사용자 지정 메트릭 네임스페이스를 쉼표로 구분하여 추가합니다(예: `Namespace1,Namespace2`). Grafana는 [CloudWatch GetMetricData API](https://docs.aws.amazon.com/AmazonCloudWatch/latest/APIReference/API_GetMetricData.html)를 사용하여 사용자 지정 네임스페이스를 자동으로 로드할 수 없습니다. 쿼리 편집기에서 사용자 지정 메트릭을 사용할 수 있게 하려면 데이터 소스 설정의 `Namespaces of Custom Metrics` 필드에 네임스페이스를 수동으로 지정합니다. |

**프록시 설정:**

**Proxy Configuration** 설정은 Grafana 설정 파일의 `per_datasource_http_proxy_enabled` 옵션으로 데이터 소스별 HTTP 프록시 지원을 활성화한 경우에만 나타납니다. 이 설정을 사용하면 각 CloudWatch 데이터 소스가 AWS 요청에 자체 아웃바운드 HTTP 프록시를 사용할 수 있습니다.

| 설정 | 설명 |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Proxy Type** | 프록시 설정 방식을 선택합니다. `Environment (default)`는 `HTTP_PROXY`와 `HTTPS_PROXY` 환경 변수를 사용하고, `None`은 프록시를 비활성화하며, `URL`은 프록시 URL을 지정할 수 있게 합니다. Secure Socks Proxy가 활성화되어 있으면 이 값을 설정하지 마세요. |
| **Proxy URL** | _Proxy Type이 `URL`인 경우에만 해당합니다._ 프록시 URL입니다(예: `https://localhost:3004`). URL에 사용자 이름이나 비밀번호를 포함하지 마세요. |
| **Proxy Username** | _Proxy Type이 `URL`인 경우에만 해당합니다._ _선택 사항입니다._ 프록시 사용자 이름입니다. |
| **Proxy Password** | _Proxy Type이 `URL`인 경우에만 해당합니다._ _선택 사항입니다._ 프록시 비밀번호입니다. |

**CloudWatch Logs**:

| 설정 | 설명 |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Query Result Timeout** | Grafana는 AWS가 `Done` 상태를 반환하거나 타임아웃에 도달할 때까지 매초 CloudWatch Logs를 폴링합니다. 타임아웃을 초과하면 오류가 반환됩니다. 경보의 경우 Grafana 설정 파일에 정의된 타임아웃이 우선합니다. `30m`, `30s`, `200ms` 같은 유효한 기간 문자열을 입력합니다. 기본값은 `30m`입니다. |
| **Default Log Groups** | _선택 사항_. CloudWatch Logs 쿼리의 기본 로그 그룹을 지정합니다. |

**Application Signals 트레이스 링크:**

| 설정 | 설명 |
| --------------- | ------------------------------------------------------------------- |
| **Data source** | 드롭다운 메뉴에서 Application Signals 데이터 소스를 선택합니다. |

로그에 `@xrayTraceId` 필드가 포함되어 있으면 Grafana가 Application Signals 데이터 소스의 트레이스로 연결되는 링크를 자동으로 만듭니다. 이 기능을 사용하려면 Application Signals 데이터 소스가 이미 설정되어 있어야 합니다. 자세한 내용은 [Application Signals 데이터 소스 문서](https://grafana.com/docs/plugins/grafana-x-ray-datasource/latest/)를 참고하세요. Application Signals 링크를 보려면 Explore 뷰나 대시보드 [Logs 패널](../../../visualizations/panels-visualizations/visualizations/logs/index.md)에서 로그 행을 선택하여 로그 세부 정보 섹션을 확인합니다.

`@xrayTraceId`를 로그에 기록하려면 [AWS Application Signals 문서](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/CloudWatch-Application-Monitoring-Sections.html)를 참고하세요. Grafana에 이 필드를 제공하려면 로그 쿼리에도 `@xrayTraceId` 필드가 포함되어야 합니다. 예를 들어 `fields @message, @xrayTraceId` 쿼리를 사용합니다.

**Private data source connect** - _Grafana Cloud 사용자 전용._

| 설정 | 설명 |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Private data source connect** | Grafana Cloud 스택과 프라이빗 네트워크 내 데이터 소스 간에 비공개 보안 연결을 설정합니다. 드롭다운을 사용하여 PDC URL을 찾습니다. 설정 지침은 [Private data source connect(PDC)](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/private-data-source-connect/)와 [PDC 설정하기](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/private-data-source-connect/configure-pdc/#configure-grafana-private-data-source-connect-pdc)를 참고하세요. **Manage private data source connect**를 클릭하면 PDC 연결 페이지가 열리고 설정 세부 정보를 볼 수 있습니다. |

Amazon CloudWatch 데이터 소스 옵션을 설정한 후 하단의 **Save & test**를 클릭하여 연결을 테스트합니다. 테스트가 성공하면 Grafana가 두 CloudWatch API에 모두 도달했음을 확인해 줍니다.

```
1. Successfully queried the CloudWatch metrics API.
2. Successfully queried the CloudWatch logs API.
```

[Image: CloudWatch-config-success-message.png](https://grafana.com/media/docs/CloudWatch/CloudWatch-config-success-message.png)

!!! note

    CloudWatch 데이터 소스를 설정하는 동안 발생하는 문제를 해결하려면 `/var/log/grafana/grafana.log` 파일을 확인합니다. 일반적인 문제로는 유효하지 않은 자격 증명, 누락된 리전, 메트릭 전용 자격 증명 등이 있습니다.

### IAM 정책 예제

CloudWatch 메트릭과 EC2 태그, 인스턴스, 리전, 경보를 읽으려면 IAM을 통해 Grafana에 권한을 부여해야 합니다.
이러한 권한은 [AWS 인증](../aws-authentication/index.md)에서 설정한 IAM 역할 또는 IAM 사용자에 연결할 수 있습니다.

**메트릭 전용 권한:**

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "AllowReadingMetricsFromCloudWatch",
      "Effect": "Allow",
      "Action": [
        "CloudWatch:DescribeAlarmsForMetric",
        "CloudWatch:DescribeAlarmHistory",
        "CloudWatch:DescribeAlarms",
        "CloudWatch:ListMetrics",
        "CloudWatch:GetMetricData",
        "CloudWatch:GetInsightRuleReport"
      ],
      "Resource": "*"
    },
    {
      "Sid": "AllowReadingTagsInstancesRegionsFromEC2",
      "Effect": "Allow",
      "Action": ["ec2:DescribeTags", "ec2:DescribeInstances", "ec2:DescribeRegions"],
      "Resource": "*"
    },
    {
      "Sid": "AllowReadingResourcesForTags",
      "Effect": "Allow",
      "Action": "tag:GetResources",
      "Resource": "*"
    },
    {
      "Sid": "AllowReadingResourceMetricsFromPerformanceInsights",
      "Effect": "Allow",
      "Action": "pi:GetResourceMetrics",
      "Resource": "*"
    }
  ]
}
```

**로그 전용 권한:**

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "AllowReadingLogsFromCloudWatch",
      "Effect": "Allow",
      "Action": [
        "logs:DescribeLogGroups",
        "logs:ListAggregateLogGroupSummaries",
        "logs:GetLogGroupFields",
        "logs:StartQuery",
        "logs:StopQuery",
        "logs:GetQueryResults",
        "logs:GetLogEvents"
      ],
      "Resource": "*"
    },
    {
      "Sid": "AllowReadingTagsInstancesRegionsFromEC2",
      "Effect": "Allow",
      "Action": ["ec2:DescribeTags", "ec2:DescribeInstances", "ec2:DescribeRegions"],
      "Resource": "*"
    },
    {
      "Sid": "AllowReadingResourcesForTags",
      "Effect": "Allow",
      "Action": "tag:GetResources",
      "Resource": "*"
    }
  ]
}
```

**메트릭 및 로그 권한:**

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "AllowReadingMetricsFromCloudWatch",
      "Effect": "Allow",
      "Action": [
        "CloudWatch:DescribeAlarmsForMetric",
        "CloudWatch:DescribeAlarmHistory",
        "CloudWatch:DescribeAlarms",
        "CloudWatch:ListMetrics",
        "CloudWatch:GetMetricData",
        "CloudWatch:GetInsightRuleReport"
      ],
      "Resource": "*"
    },
    {
      "Sid": "AllowReadingResourceMetricsFromPerformanceInsights",
      "Effect": "Allow",
      "Action": "pi:GetResourceMetrics",
      "Resource": "*"
    },
    {
      "Sid": "AllowReadingLogsFromCloudWatch",
      "Effect": "Allow",
      "Action": [
        "logs:DescribeLogGroups",
        "logs:ListAggregateLogGroupSummaries",
        "logs:GetLogGroupFields",
        "logs:StartQuery",
        "logs:StopQuery",
        "logs:GetQueryResults",
        "logs:GetLogEvents"
      ],
      "Resource": "*"
    },
    {
      "Sid": "AllowReadingTagsInstancesRegionsFromEC2",
      "Effect": "Allow",
      "Action": ["ec2:DescribeTags", "ec2:DescribeInstances", "ec2:DescribeRegions"],
      "Resource": "*"
    },
    {
      "Sid": "AllowReadingResourcesForTags",
      "Effect": "Allow",
      "Action": "tag:GetResources",
      "Resource": "*"
    }
  ]
}
```

#### 교차 계정 관측 가능성 권한

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Action": ["oam:ListSinks", "oam:ListAttachedLinks"],
      "Effect": "Allow",
      "Resource": "*"
    }
  ]
}
```

!!! note

    교차 계정 관측 가능성을 사용하면 단일 리전에서 여러 계정의 메트릭과 로그를 가져올 수 있지만, EC2 Instance Attributes는 CloudWatch API가 아닌 EC2 API에서 가져오므로 여러 계정에 걸쳐 쿼리할 수 없습니다.

인증 설정에 대한 자세한 내용은 [AWS 인증 설정하기](../aws-authentication/index.md)를 참고하세요.

### 권한 레퍼런스

다음 표는 각 권한이 필요한 이유와 필수 여부를 설명하므로, 사용하는 기능만으로 정책 범위를 지정할 수 있습니다. `cloudwatch:GetMetricData`는 메트릭에만, `logs:` 작업은 로그에만, EC2 및 태그 작업은 관련 템플릿 변수를 사용하는 경우에만 부여하세요. 사용하지 않는 권한을 부여해도 기능에는 영향이 없습니다.

| 권한 | 용도 | 필수 여부 |
| ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------- |
| `cloudwatch:ListMetrics` | 사용 가능한 메트릭을 나열하고 쿼리 편집기의 네임스페이스, 메트릭, 차원 필드를 채웁니다. | 메트릭 쿼리와 메트릭 템플릿 변수에 필수입니다. |
| `cloudwatch:GetMetricData` | 쿼리와 메트릭 수식 표현식에 사용할 메트릭 데이터 포인트를 가져옵니다. | 메트릭 쿼리에 필수입니다. |
| `cloudwatch:GetInsightRuleReport` | CloudWatch Contributor Insights 규칙에서 데이터를 가져옵니다. | 선택 사항입니다. Contributor Insights 규칙을 쿼리하는 경우에만 필요합니다. |
| `cloudwatch:DescribeAlarms`, `cloudwatch:DescribeAlarmsForMetric`, `cloudwatch:DescribeAlarmHistory` | CloudWatch 경보 설정과 기록을 읽습니다. | 선택 사항입니다. 경보 데이터를 표시하는 경우에만 필요합니다. |
| `pi:GetResourceMetrics` | RDS 데이터베이스 같은 지원되는 리소스의 Performance Insights 메트릭을 가져옵니다. | 선택 사항입니다. Performance Insights 메트릭을 쿼리하는 경우에만 필요합니다. |
| `logs:DescribeLogGroups` | 로그 그룹을 나열하고 로그 그룹 선택기를 채웁니다. | 로그 쿼리와 Log Groups 템플릿 변수에 필수입니다. |
| `logs:StartQuery`, `logs:StopQuery`, `logs:GetQueryResults` | CloudWatch Logs Insights 쿼리를 실행하고 결과를 가져옵니다. | 로그 쿼리에 필수입니다. |
| `logs:GetLogGroupFields` | 자동 완성을 위해 로그 그룹에서 사용 가능한 필드를 가져옵니다. | 선택 사항입니다. 로그 쿼리 편집기 경험을 개선합니다. |
| `logs:GetLogEvents` | 개별 로그 이벤트를 가져옵니다. | 선택 사항입니다. 원시 로그 이벤트를 읽는 쿼리에만 필요합니다. |
| `logs:Unmask` | CloudWatch Logs 데이터 보호 정책으로 마스킹된 데이터를 표시합니다. | 선택 사항입니다. 마스킹된 민감한 데이터를 보는 경우에만 필요합니다. |
| `ec2:DescribeRegions` | 사용 가능한 AWS 리전을 나열합니다. | 선택 사항입니다. 동적 리전 검색에 의존하는 경우에만 필요합니다. |
| `ec2:DescribeInstances`, `ec2:DescribeTags` | 차원 및 EC2 템플릿 변수에 사용할 EC2 인스턴스 속성과 태그를 확인합니다. | 선택 사항입니다. EC2 Instance Attributes 템플릿 변수에만 필요합니다. |
| `ec2:DescribeVolumes` | EBS Volume IDs 템플릿 변수에 사용할 EBS 볼륨 ID를 확인합니다. | 선택 사항입니다. EBS Volume IDs 템플릿 변수에만 필요합니다. |
| `tag:GetResources` | Resource ARNs 템플릿 변수에 사용할 리소스 ARN을 확인합니다. | 선택 사항입니다. Resource ARNs 템플릿 변수에만 필요합니다. |
| `oam:ListSinks`, `oam:ListAttachedLinks` | CloudWatch 교차 계정 관측 가능성을 위해 연결된 계정을 검색합니다. | 선택 사항입니다. 교차 계정 관측 가능성에만 필요합니다. |

**Assume Role ARN**을 사용하는 경우 이러한 쿼리 권한을 수임되는 역할에 연결합니다. 기본 자격 증명에는 `sts:AssumeRole`을 수행할 권한만 있으면 됩니다. 자세한 내용은 [역할 수임](../aws-authentication/index.md#assume-a-role)을 참고하세요.

### CloudWatch Logs 데이터 보호

CloudWatch Logs는 로그 그룹 데이터 보호 정책을 적용하여 데이터를 보호할 수 있습니다. 로그 그룹에 데이터 보호가 활성화되면 선택한 식별자와 일치하는 민감한 데이터가 자동으로 마스킹됩니다. 마스킹된 데이터를 보려면 IAM 역할 또는 사용자에게 `logs:Unmask` 권한이 있어야 합니다. 자세한 내용은 민감한 로그 데이터 마스킹에 대한 [AWS 가이드](https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/mask-sensitive-log-data.html)를 참고하세요.

### grafana.ini로 데이터 소스 설정하기

Grafana [설정 파일](../../../setup-grafana/configure-grafana/index.md#aws)에는 데이터 소스 옵션을 설정할 수 있는 `AWS` 섹션이 있습니다.

| 설정 옵션 | 설명 |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `allowed_auth_providers` | CloudWatch 데이터 소스에 허용되는 인증 공급자를 쉼표로 구분된 목록으로 지정합니다. 기본값은 `default,keys,credentials`이며, 각각 `default`(AWS SDK Default), `keys`(Access and secret key), `credentials`(Credentials file)입니다. `ec2_iam_role`(EC2 IAM role) 공급자도 사용할 수 있지만 기본적으로 활성화되어 있지 않습니다. |
| `assume_role_enabled` | CloudWatch 데이터 소스에서 `assume role (ARN)`을 비활성화할 수 있게 합니다. 오픈 소스 Grafana에서는 역할 수임(ARN)이 기본적으로 활성화되어 있습니다. |
| `per_datasource_http_proxy_enabled` | 각 CloudWatch 데이터 소스 인스턴스가 공유 프록시 대신 자체 HTTP 프록시 설정을 AWS 요청에 사용할 수 있게 합니다. 기본적으로 비활성화되어 있습니다. 활성화하려면 `true`로 설정합니다. |
| `list_metrics_page_limit` | List Metrics API 페이지의 제한을 설정합니다. 쿼리 편집기에서 사용자 지정 네임스페이스를 지정하면 [List Metrics API](https://docs.aws.amazon.com/AmazonCloudWatch/latest/APIReference/API_ListMetrics.html)가 _Metrics_ 필드와 _Dimension_ 필드를 채웁니다. 이 API는 페이지로 나뉘어 페이지당 최대 500개의 결과를 반환하며, 데이터 소스도 기본적으로 페이지 수를 500개로 제한합니다. 이 설정으로 해당 제한을 사용자 지정합니다. |

### 데이터 소스 프로비저닝하기

Grafana 프로비저닝 시스템의 일부로 YAML 파일에서 데이터 소스를 정의하고 설정할 수 있습니다.
프로비저닝과 사용 가능한 설정 옵션에 대한 자세한 내용은 [Grafana 프로비저닝](../../../administration/provisioning/index.md#data-sources)을 참고하세요.

**AWS SDK 사용(기본값)**:

```yaml
apiVersion: 1
datasources:
  - name: CloudWatch
    type: CloudWatch
    jsonData:
      authType: default
      defaultRegion: eu-west-2
```

**자격 증명의 프로파일 이름 사용(기본값 아님)**:

```yaml
apiVersion: 1

datasources:
  - name: CloudWatch
    type: CloudWatch
    jsonData:
      authType: credentials
      defaultRegion: eu-west-2
      customMetricsNamespaces: 'CWAgent,CustomNameSpace'
      profile: secondary
```

**`accessKey`와 `secretKey` 사용**:

```yaml
apiVersion: 1

datasources:
  - name: CloudWatch
    type: CloudWatch
    jsonData:
      authType: keys
      defaultRegion: eu-west-2
    secureJsonData:
      accessKey: '<your access key>'
      secretKey: '<your secret key>'
```

**AWS SDK Default와 수임할 IAM 역할의 ARN 사용:**

```yaml
apiVersion: 1
datasources:
  - name: CloudWatch
    type: CloudWatch
    jsonData:
      authType: default
      assumeRoleArn: arn:aws:iam::123456789012:root
      defaultRegion: eu-west-2
```

### Terraform으로 설정하기

[Grafana Terraform 공급자](https://registry.terraform.io/providers/grafana/grafana/latest/docs)와 함께 [Terraform](https://www.terraform.io/)을 사용하여 CloudWatch 데이터 소스를 설정할 수 있습니다.

Terraform으로 리소스를 프로비저닝하는 방법에 대한 자세한 내용은 [Terraform을 사용한 코드형 Grafana](https://grafana.com/docs/grafana-cloud/developer-resources/infrastructure-as-code/terraform/)를 참고하세요.

다음 예제는 **Access and secret key** 인증 방법을 사용합니다.

```hcl
resource "grafana_data_source" "cloudwatch" {
  name = "CloudWatch"
  type = "cloudwatch"

  json_data_encoded = jsonencode({
    authType      = "keys"
    defaultRegion = "eu-west-2"
  })

  secure_json_data_encoded = jsonencode({
    accessKey = "<YOUR_ACCESS_KEY>"
    secretKey = "<YOUR_SECRET_KEY>"
  })
}
```

다음 예제는 역할을 수임하는 **AWS SDK Default** 인증 방법을 사용합니다.

```hcl
resource "grafana_data_source" "cloudwatch" {
  name = "CloudWatch"
  type = "cloudwatch"

  json_data_encoded = jsonencode({
    authType      = "default"
    assumeRoleArn = "arn:aws:iam::123456789012:role/<ROLE_NAME>"
    defaultRegion = "eu-west-2"
  })
}
```

자리 표시자를 사용자의 값으로 바꾸세요.

- `<YOUR_ACCESS_KEY>` 및 `<YOUR_SECRET_KEY>`: **Access and secret key** 방법에 사용할 AWS 액세스 키 ID와 시크릿 액세스 키입니다.
- `<ROLE_NAME>`: 수임할 IAM 역할의 이름입니다.

사용 가능한 모든 설정 옵션은 [Grafana 프로바이더 데이터 소스 리소스 문서](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/data_source)를 참고하세요.
