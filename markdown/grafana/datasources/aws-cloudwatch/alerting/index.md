<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/aws-cloudwatch/alerting/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Amazon CloudWatch 경보

Amazon CloudWatch 데이터 소스는 [Grafana 경보](../../../alerting/index.md)를 지원합니다. CloudWatch 메트릭과 CloudWatch Logs에 대한 경보 규칙을 만들 수 있으므로 메트릭이 임계값을 넘거나 로그 쿼리가 경보 조건을 충족하는 값을 반환하면 Grafana가 알림을 보냅니다.

이는 CloudWatch 경보가 아니라 Grafana가 평가하는 Grafana 경보입니다. 대신 기존 CloudWatch 경보의 기록을 시각화하려면 [Amazon CloudWatch 어노테이션](../annotations/index.md)을 참고하세요.

## 시작하기 전에

CloudWatch 데이터로 경보 규칙을 만들기 전에 다음이 준비되어 있는지 확인합니다.

- [설정된 Amazon CloudWatch 데이터 소스](../configure/index.md)
- Grafana에서 경보 규칙을 만들 수 있는 권한.
- [Grafana 경보 개념](../../../alerting/fundamentals/index.md)에 대한 이해.

## 경보에 지원되는 쿼리 유형

경보 규칙에는 Grafana가 임계값에 대해 평가할 수 있는 숫자 데이터를 반환하는 쿼리가 필요합니다. CloudWatch는 다음 쿼리 유형에 대해 경보를 지원합니다.

| 쿼리 유형 | 사용 사례 | 참고 |
| ---------- | -------------------------------------------------- | -------------------------------------------------------------- |
| Metrics | CloudWatch 메트릭에 대한 임계값 기반 경보 | 시계열 데이터를 반환하며 경보에 가장 적합합니다. |
| Logs | 로그 패턴, 오류 수, 임계값에 대한 경보 | `stats` 명령을 사용하여 로그를 숫자 값으로 집계합니다. |

!!! note

    `queryA * 2`처럼 다른 쿼리를 참조하는 메트릭 수학 표현식으로는 경보 규칙을 만들 수 없습니다. 대신 경보 쿼리에서 메트릭을 직접 정의하세요.

## 경보 규칙 만들기

CloudWatch 데이터를 사용하는 경보 규칙을 만들려면 다음을 수행합니다.

1. **Alerting** > **Alert rules**로 이동합니다.
1. **New alert rule**을 클릭합니다.
1. 경보 규칙의 이름을 입력합니다.
1. **Define query and alert condition** 섹션에서 다음을 수행합니다.
    - Amazon CloudWatch 데이터 소스를 선택합니다.
    - 쿼리를 설정합니다. 예를 들어 `CPUUtilization`에 대한 Metrics 쿼리나 `stats` 명령을 사용하는 Logs 쿼리를 설정합니다.
    - 쿼리가 여러 시리즈를 반환하면 **Reduce** 표현식을 추가합니다.
    - 경보 조건을 정의하는 **Threshold** 표현식을 추가합니다.
1. **Set evaluation behavior** 섹션을 설정합니다.
    - 폴더와 평가 그룹을 선택하거나 만듭니다.
    - 평가 간격을 설정합니다.
    - 대기 기간을 설정합니다.
1. 알림에 맥락을 제공하는 레이블과 어노테이션을 추가합니다.
1. **Save rule**을 클릭합니다.

자세한 지침은 [Grafana 관리형 경보 규칙 만들기](../../../alerting/alerting-rules/create-grafana-managed-rule.md)를 참고하세요.

## 예: 메트릭 임계값 경보

이 예제는 평균 EC2 CPU 사용률이 80%를 초과하면 발생합니다.

1. 새 경보 규칙을 만듭니다.
1. 쿼리를 설정합니다.
    - **Namespace**: `AWS/EC2`
    - **Metric name**: `CPUUtilization`
    - **Statistic**: `Average`
    - **Dimensions**: `InstanceId`
1. 표현식을 추가합니다.
    - **Reduce**: Last. 가장 최근 데이터 포인트를 가져옵니다.
    - **Threshold**: Is above 80.
1. 5분의 보류 기간을 두고 1분마다 평가가 실행되도록 설정합니다.
1. 규칙을 저장합니다.

## 예: 로그 오류 수 경보

이 예제는 `Exception`이 포함된 로그 항목 수가 임계값을 초과하면 경보를 보냅니다. CloudWatch Logs 경보에는 숫자 데이터를 반환하는 쿼리가 필요하며, `stats` 명령으로 이를 생성할 수 있습니다.

1. 새 경보 규칙을 만듭니다.
1. 쿼리를 설정합니다.
    - 쿼리 모드로 **CloudWatch Logs**를 선택합니다.
    - 쿼리할 리전과 로그 그룹을 선택합니다.
    - 다음 쿼리를 입력합니다.

        ```
        filter @message like /Exception/
            | stats count(*) as exceptionCount by bin(5m)
        ```

1. 표현식을 추가합니다.
    - **Reduce**: Max. 해당 기간에서 가장 높은 개수를 가져옵니다.
    - **Threshold**: Is above 10.
1. 평가가 5분마다 실행되도록 설정합니다.
1. 규칙을 저장합니다.

!!! note

    `input data must be a wide series but got ...` 같은 오류가 발생하면 쿼리가 시계열 패널에 렌더링할 수 있는 숫자 데이터를 반환하는지 확인합니다.

## 경보 평가 중 CloudWatch Logs 타임아웃

CloudWatch Logs 쿼리의 경우 Grafana는 쿼리가 완료되거나 타임아웃에 도달할 때까지 AWS를 폴링합니다. 경보 평가 중에는 [Grafana 설정 파일](../../../setup-grafana/configure-grafana/index.md)에 정의된 타임아웃이 데이터 소스의 **Query Result Timeout** 설정보다 우선합니다. 로그 쿼리가 완료될 수 있도록 설정 파일의 타임아웃을 충분히 크게 지정하세요.

## 모범 사례

CloudWatch 데이터로 신뢰할 수 있는 경보를 만들려면 다음 권장 사항을 따르세요.

### 경보를 만들기 전에 쿼리 테스트하기

경보를 만들기 전에 쿼리가 숫자 데이터를 반환하는지 확인합니다.

1. **Explore**로 이동합니다.
1. Amazon CloudWatch 데이터 소스를 선택합니다.
1. 경보에 사용할 쿼리를 실행합니다.
1. 결과가 숫자이고 임계값 평가에 적합한지 확인합니다.

### 여러 시리즈 축소하기

쿼리가 여러 시계열을 반환하면 **Reduce** 표현식을 사용하여 **Last**, **Mean**, **Max**, **Min**, **Sum** 중 하나로 단일 값으로 집계합니다.

### 데이터 없음 조건 처리하기

데이터가 반환되지 않을 때 규칙이 어떻게 동작할지 **Configure no data and error handling**에서 설정합니다. 누락된 데이터를 문제로 취급해야 하는지에 따라 **No Data**, **Alerting**, **OK** 중에서 선택합니다.

## 경보 문제 해결하기

CloudWatch 경보가 예상대로 작동하지 않으면 다음 섹션을 사용하여 일반적인 문제를 진단합니다.

### 경보가 발생하지 않음

- Explore에서 쿼리가 숫자 데이터를 반환하는지 확인합니다.
- 평가 간격이 데이터를 사용할 수 있게 될 만큼 충분한 시간을 주는지 확인합니다.
- 경보 UI에서 경보 규칙의 상태(health)와 오류 메시지를 검토합니다.

### 로그 쿼리 경보가 타임아웃됨

- Grafana 설정 파일의 타임아웃을 늘립니다. 경보 평가 중에는 이 값이 우선합니다.
- 쿼리가 스캔하는 데이터양을 줄이도록 시간 범위를 좁히거나 필터를 추가합니다.

추가 도움말은 [Amazon CloudWatch 문제 해결](../troubleshooting/index.md)을 참고하세요.

## 관련 자료

- [Grafana 경보](../../../alerting/index.md)
- [Grafana 관리형 경보 규칙 만들기](../../../alerting/alerting-rules/create-grafana-managed-rule.md)
- [Amazon CloudWatch 쿼리 편집기](../query-editor/index.md)
