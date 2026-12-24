<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/aws-cloudwatch/annotations/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Amazon CloudWatch 어노테이션

[어노테이션](../../../visualizations/dashboards/build-dashboards/annotate-visualizations/index.md)은 그래프 위에 풍부한 이벤트 정보를 겹쳐 표시합니다. Amazon CloudWatch 데이터 소스에서 어노테이션은 [CloudWatch 경보 기록](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/AlarmThatSendsEmail.html)을 기반으로 합니다. 상태 변경, 설정 업데이트, 작업처럼 대시보드 시간 범위 내에 있는 각 경보 기록 항목이 어노테이션이 되므로 경보 활동과 대시보드의 나머지 데이터의 상관관계를 파악할 수 있습니다.

## 시작하기 전에

CloudWatch 어노테이션을 만들기 전에 다음이 준비되어 있는지 확인합니다.

- [설정된 Amazon CloudWatch 데이터 소스](../configure/index.md)
- 쿼리하려는 AWS 계정과 리전에 있는 하나 이상의 CloudWatch 경보
- 경보와 경보 기록을 조회할 수 있는 IAM 권한. [필요한 권한](#required-permissions)을 참고하세요.

## CloudWatch 어노테이션의 작동 방식

자유 형식 쿼리로 어노테이션을 만드는 데이터 소스와 달리 CloudWatch 어노테이션은 기존 CloudWatch 경보를 쿼리하여 상태 변경 기록을 반환합니다. Grafana는 다음 두 방법 중 하나로 일치하는 경보를 찾고, `cloudwatch:DescribeAlarmHistory`로 각 경보의 기록을 가져와 모든 기록 항목을 어노테이션으로 렌더링합니다.

- **메트릭으로 경보 일치시키기:** Grafana는 `cloudwatch:DescribeAlarmsForMetric`을 호출하여 특정 메트릭에 연결된 경보를 찾습니다.
- **접두사로 경보 일치시키기:** Grafana는 경보 이름과 작업 접두사로 `cloudwatch:DescribeAlarms`를 호출하므로 AWS는 이름과 작업이 해당 접두사로 시작하는 경보만 반환합니다. 그런 다음 Grafana는 반환된 경보를 지정한 네임스페이스, 메트릭 이름, 차원, 통계, 기간으로 필터링합니다.

각 어노테이션에는 경보 이름이 제목으로, 경보 기록 항목 유형(예: `StateUpdate`, `ConfigurationUpdate`, `Action`)이 태그로, 기록 요약이 텍스트로 포함됩니다.

## 어노테이션 쿼리 만들기

대시보드에 CloudWatch 어노테이션을 추가하려면 다음을 수행합니다.

1. 어노테이션을 추가하려는 대시보드를 엽니다.
1. 대시보드 모드 드롭다운 목록에서 **Editing**을 선택합니다.
1. **Add new element** 아이콘(더하기 기호)을 클릭합니다.
1. **Annotation query**를 클릭합니다.
1. 어노테이션의 **Name**을 입력합니다(예: `CloudWatch alarms`).
1. **Amazon CloudWatch** 데이터 소스를 선택합니다.
1. 다음 섹션에서 설명하는 쿼리 필드를 설정합니다.
1. **Save dashboard**를 클릭합니다.

어노테이션 쿼리 편집기는 다음 필드를 제공합니다.

| 필드 | 설명 |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| **Region** | 경보를 쿼리할 AWS 리전입니다. |
| **Namespace** | 메트릭 네임스페이스입니다(예: `AWS/EC2`). |
| **Metric name** | 경보가 감시하는 메트릭의 이름입니다(예: `CPUUtilization`). |
| **Statistic** | 경보가 사용하는 통계입니다(예: `Average`). |
| **Dimensions** | 리소스를 식별하는 차원입니다(예: `InstanceId`). |
| **Period** | *선택 사항입니다.* 데이터 포인트 사이의 최소 간격(초)입니다. 접두사 일치가 비활성화된 경우 기본값은 `300`입니다. |
| **Enable Prefix Matching** | *선택 사항입니다.* 메트릭 대신 이름과 작업 접두사로 경보를 일치시킵니다. |
| **Action** | 작업이 이 접두사로 시작하는 경보만 일치시킵니다. 접두사 일치가 활성화된 경우 사용할 수 있으며 쿼리를 실행하려면 필수입니다. |
| **Alarm Name** | 이름이 이 접두사로 시작하는 경보만 일치시킵니다. 접두사 일치가 활성화된 경우 사용할 수 있으며 쿼리를 실행하려면 필수입니다. |

### 메트릭으로 경보 일치시키기

이는 **Enable Prefix Matching**이 꺼져 있을 때 사용되는 기본 동작입니다. Grafana는 지정한 메트릭에 연결된 모든 경보에 대한 어노테이션을 반환합니다.

메트릭으로 일치시킬 때는 **Region**, **Namespace**, **Metric name**, **Statistic**이 모두 필수입니다. 하나라도 빠지면 쿼리가 `invalid annotations query` 오류를 반환합니다. 차원은 선택 사항이지만 추가하면 결과가 특정 리소스의 경보로 좁혀집니다.

예를 들어 단일 EC2 인스턴스의 CPU 사용률 경보 기록을 어노테이션으로 표시하려면 다음과 같이 설정합니다.

- **Region:** `us-east-1`
- **Namespace:** `AWS/EC2`
- **Metric name:** `CPUUtilization`
- **Statistic:** `Average`
- **Dimensions:** `InstanceId = i-0123456789abcdef0`

### 접두사로 경보 일치시키기

특정 메트릭이 아니라 이름과 작업 접두사로 경보를 찾으려면 **Enable Prefix Matching**을 활성화합니다. Grafana는 **Alarm Name**과 **Action** 접두사를 사용하여 `cloudwatch:DescribeAlarms`에서 최대 100개의 경보를 요청한 다음, 반환된 경보를 지정한 네임스페이스, 메트릭 이름, 차원, 통계, 기간으로 필터링합니다. 쿼리를 실행하려면 **Alarm Name** 접두사와 **Action** 접두사를 모두 제공해야 합니다.

관련된 경보 그룹을 표시하려는 경우, 예를 들어 특정 SNS 작업을 트리거하는 모든 프로덕션 경보를 표시하려는 경우 접두사 일치를 사용합니다. 이렇게 하려면 **Enable Prefix Matching**을 켜고 **Alarm Name**을 `prod-`로, **Action**을 `arn:aws:sns:us-east-1:123456789012:prod-` 같은 SNS 토픽의 ARN 접두사로 설정합니다.

## 필요한 권한

어노테이션 쿼리를 사용하려면 데이터 소스를 실행하는 역할이나 사용자에 연결된 IAM 정책에 다음 CloudWatch API 작업이 필요합니다.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "AllowReadingAlarmsFromCloudWatch",
      "Effect": "Allow",
      "Action": ["cloudwatch:DescribeAlarms", "cloudwatch:DescribeAlarmsForMetric", "cloudwatch:DescribeAlarmHistory"],
      "Resource": "*"
    }
  ]
}
```

[설정 페이지](../configure/index.md#iam-policy-examples)의 메트릭 IAM 정책에는 이미 이러한 작업이 포함되어 있습니다.

## 어노테이션 문제 해결하기

어노테이션이 예상대로 나타나지 않으면 다음 해결 방법을 시도해 보세요.

### 어노테이션이 나타나지 않음

- 대시보드 시간 범위 내에 경보의 상태 변경이 있는지 확인합니다. 어노테이션은 경보 기록에서 가져오므로 상태가 변경된 적이 없는 경보는 어노테이션을 생성하지 않습니다.
- **Region**, **Namespace**, **Metric name**, **Statistic**, **Dimensions**가 기존 경보와 정확히 일치하는지 확인합니다.
- IAM 역할이나 사용자에게 `cloudwatch:DescribeAlarms`, `cloudwatch:DescribeAlarmsForMetric`, `cloudwatch:DescribeAlarmHistory` 권한이 있는지 확인합니다.

### `invalid annotations query` 오류

- 이 오류는 접두사 일치가 비활성화되어 있고 **Region**, **Namespace**, **Metric name**, **Statistic** 중 비어 있는 것이 있는 상태로 쿼리가 백엔드에 도달하면 나타납니다. 네 필드를 모두 제공하거나 **Enable Prefix Matching**을 활성화하세요.
- 대시보드 어노테이션 편집기에서는 불완전한 메트릭 쿼리가 이 오류를 반환하지 않고 조용히 건너뛰어져 어노테이션을 생성하지 않는 경우가 많습니다. 어노테이션이 보이지 않으면 필수 필드가 모두 설정되어 있는지 확인합니다.

## 관련 자료

- [시각화에 어노테이션 달기](../../../visualizations/dashboards/build-dashboards/annotate-visualizations/index.md)
- [Amazon CloudWatch 쿼리 편집기](../query-editor/index.md)
- [Amazon CloudWatch 데이터 소스 설정하기](../configure/index.md)
