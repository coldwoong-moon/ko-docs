<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/loki/alerting/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Loki 경보

Loki 데이터 소스는 [Grafana 경보](../../../alerting/index.md)를 지원합니다. 로그에 대한 경보를 설정하여, 오류 로그 비율이 급증하는 경우처럼 LogQL 메트릭 쿼리가 임계값을 넘을 때 Grafana가 알리도록 할 수 있습니다.

Loki는 두 종류의 경보 규칙에서 작동합니다.

- **Grafana 관리형 경보 규칙:** Grafana가 LogQL 메트릭 쿼리에 대해 규칙을 평가합니다. 가장 일반적인 방식이며 모든 Loki 데이터 소스에서 작동합니다.
- **데이터 소스 관리형 경보 규칙:** Loki 룰러가 규칙을 저장하고 평가합니다. 경보 규칙을 Loki 배포와 함께 두려는 경우에 사용합니다. Grafana에서 규칙을 만들고 편집하려면 데이터 소스에서 **Manage alert rules in Alerting UI**를 활성화합니다.

## 시작하기 전에

Loki 데이터로 경보 규칙을 만들기 전에 다음이 있는지 확인합니다.

- [설정된 Loki 데이터 소스](../configure/index.md).
- Grafana에서 경보 규칙을 만들 수 있는 권한.
- [Grafana 경보 개념](../../../alerting/fundamentals/index.md)에 대한 이해.
- 데이터 소스 관리형 규칙의 경우, 룰러가 활성화된 Loki 배포와 데이터 소스 설정에서 켜진 **Manage alert rules in Alerting UI** 설정. 결과 경보를 라우팅하려면 별도의 [Alertmanager 데이터 소스](https://grafana.com/docs/grafana/latest/datasources/alertmanager/)를 추가합니다.

## 경보에 지원되는 쿼리

경보 규칙에는 Grafana가 임계값과 비교하여 평가할 수 있는 숫자 데이터를 반환하는 쿼리가 필요합니다. 숫자 시계열을 생성하려면 Loki 로그 쿼리를 `rate`나 `count_over_time` 같은 LogQL 메트릭 함수로 감쌉니다.

!!! note

    경보에는 일반 로그 쿼리가 아니라 메트릭 쿼리를 사용하세요. 로그 쿼리는 Grafana가 임계값과 비교하여 평가할 수 없는 로그 줄을 반환합니다.

다음 쿼리는 경보를 위한 일반적인 시작점입니다. 레이블 매처를 사용하는 로그의 값으로 바꾸세요.

초당 오류 줄 비율은 다음과 같습니다.

```logql
sum(rate({app="my-app"} |= `error` [5m]))
```

엔드포인트나 서비스별로 경보를 발생시키기 위해 상태 코드별로 나눈 오류율은 다음과 같습니다.

```logql
sum by (status) (rate({app="nginx"} | logfmt | status=~`5..` [5m]))
```

지연 시간 경보를 위한 느린 요청의 수는 다음과 같습니다.

```logql
sum(count_over_time({app="my-app"} | logfmt | duration > 1s [5m]))
```

개수가 0으로 떨어질 때 경보를 발생시켜 로깅을 중단한 서비스를 감지합니다.

```logql
sum(count_over_time({app="my-app"} [10m]))
```

## Grafana 관리형 경보 규칙 만들기

Loki 데이터를 사용하여 Grafana 관리형 경보 규칙을 만들려면 다음을 수행합니다.

1. **Alerting** > **Alert rules**로 이동합니다.
1. **New alert rule**을 클릭합니다.
1. 경보 규칙의 이름을 입력합니다.
1. **Define query and alert condition** 섹션에서 다음을 수행합니다.
    - Loki 데이터 소스를 선택합니다.
    - LogQL 메트릭 쿼리를 입력합니다.
    - 쿼리가 여러 시리즈를 반환하면 **Reduce** 표현식을 추가합니다.
    - 경보 조건을 정의하는 **Threshold** 표현식을 추가합니다.
1. **Set evaluation behavior** 섹션을 설정합니다.
    - 폴더와 평가 그룹을 선택하거나 만듭니다.
    - 평가 간격과 보류 기간을 설정합니다.
1. 알림에 맥락을 제공하는 레이블과 어노테이션을 추가합니다.
1. **Save rule**을 클릭합니다.

자세한 지침은 [Grafana 관리형 경보 규칙 만들기](../../../alerting/alerting-rules/create-grafana-managed-rule.md)를 참고하세요.

## 예제: 오류 로그 비율에 대한 경보

이 예제는 `error`가 포함된 로그 줄의 비율이 임계값을 초과하면 발생합니다.

1. 새 경보 규칙을 만듭니다.
1. 레이블 매처를 사용하는 값으로 바꾸어 쿼리를 설정합니다.

    ```logql
    sum(rate({app="my-app"} |= `error` [5m]))
    ```

1. 표현식을 추가합니다.
    - **Reduce**: 가장 최근 값을 가져오는 Last.
    - **Threshold**: Is above `10`.
1. 5분의 보류 기간을 두고 1분마다 평가가 실행되도록 설정합니다.
1. 규칙을 저장합니다.

## 데이터 소스 관리형 경보 규칙 관리하기

Loki 데이터 소스에서 **Manage alert rules in Alerting UI**를 켜면 Loki 룰러가 저장하고 평가하는 경보 규칙과 기록 규칙을 만들고 편집할 수 있습니다. 이러한 규칙은 Grafana 경보 UI에서 Grafana 관리형 규칙과 함께 Loki 데이터 소스 아래에 그룹화되어 나타납니다.

Loki 데이터 소스 설정에는 Alertmanager 라우팅이 포함되지 않습니다. 결과 경보를 라우팅하려면 별도의 [Alertmanager 데이터 소스](https://grafana.com/docs/grafana/latest/datasources/alertmanager/)를 추가합니다. 자세한 내용은 [Loki 데이터 소스 설정하기](../configure/index.md#alerting)와 [데이터 소스 관리형 경보 규칙](../../../alerting/alerting-rules/create-data-source-managed-rule.md)을 참고하세요.

## 모범 사례

Loki 데이터로 신뢰할 수 있는 경보를 만들려면 다음 권장 사항을 따르세요.

### 경보를 만들기 전에 쿼리 테스트하기

경보를 만들기 전에 쿼리가 숫자 데이터를 반환하는지 확인합니다.

1. **Explore**로 이동합니다.
1. Loki 데이터 소스를 선택합니다.
1. 경보에 사용하려는 LogQL 메트릭 쿼리를 실행합니다.
1. 결과가 숫자이고 임계값 평가에 적합한지 확인합니다.

### 시계열을 단일 값으로 축소하기

Grafana 관리형 규칙은 단일 숫자를 임계값과 비교하여 평가합니다. `range` 쿼리는 포인트가 많은 시계열을 반환하므로 규칙이 이를 직접 평가할 수 없습니다. 쿼리 **Type**을 `instant`로 설정하거나, 쿼리와 **Threshold** 표현식 사이에 **Last**나 **Mean** 같은 **Reduce** 표현식을 추가합니다. 둘 중 하나가 없으면 규칙이 잘못 평가될 수 있습니다.

### 거짓 양성을 피하도록 보류 기간 설정하기

짧은 네트워크 장애나 순간적인 오류 급증 같은 일시적인 조건이 한 번의 평가에서 임계값을 넘을 수 있습니다. 조건이 일정 기간 지속된 후에만 규칙이 발생하도록 보류 기간을 설정하세요. 평가 간격 몇 번에 해당하는 보류 기간은 짧은 조건으로 인한 거짓 양성을 줄여 줍니다.

### 데이터 없음과 0인 결과 처리하기

LogQL 메트릭 쿼리는 일치하는 로그 줄이 없으면 `0` 값을 반환하는 것이 아니라 *시리즈를 반환하지 않습니다*. Grafana는 시리즈를 받지 못한 규칙을 **Normal**이 아니라 **No Data**로 평가하므로, 경보가 해소되지 않고 No Data 상태가 될 수 있습니다.

예기치 않은 No Data 상태를 피하려면 다음을 수행합니다.

- 아무것도 반환하지 않을 만큼 제한적인 쿼리를 작성하지 말고 경보 조건에 임계값을 적용합니다. 예를 들어 임계값을 넘는 줄만 반환하는 쿼리를 작성하는 대신 오류율을 쿼리하고 **Threshold** 표현식에서 비교합니다.
- **Configure no data and error handling**에서 No Data 동작을 원하는 상태로 설정합니다. 옵션은 **No Data**, **Alerting**, **Normal**, **Keep Last State**입니다. 일치하는 로그가 없는 것이 문제가 아니라면 **Normal**을 선택합니다.

!!! note

    경보 규칙을 편집하고 저장하면 상태가 **Normal**로 초기화됩니다. 조건이 여전히 충족되면 규칙은 다음 평가에서 다시 **Pending** 또는 **Alerting**이 됩니다. 이것은 표준 [Grafana 경보](../../../alerting/index.md) 동작이며 Loki 데이터 소스에만 해당하는 것은 아닙니다.

## 경보 문제 해결하기

Loki 경보가 예상대로 작동하지 않으면 다음 섹션을 사용하여 일반적인 문제를 진단하세요.

### 경보가 발생하지 않음

- 쿼리가 Explore에서 숫자 데이터를 반환하는 LogQL 메트릭 쿼리인지 확인합니다.
- 평가 간격이 데이터를 사용할 수 있게 될 만큼 충분한 시간을 주는지 확인합니다.
- 경보 UI에서 경보 규칙의 상태(health)와 오류 메시지를 검토합니다.

### 경보가 예기치 않게 No Data 상태가 됨

- 일치하는 로그 줄이 없어 쿼리가 시리즈를 반환하지 않았습니다. LogQL 메트릭 쿼리는 일치하는 것이 없으면 `0`이 아니라 시리즈를 반환하지 않습니다. **Configure no data and error handling**에서 No Data 동작을 설정하거나, 임계값과 비교할 값을 반환하도록 쿼리를 재구성합니다.
- Explore에서 해당 쿼리와 시간 범위에 로그가 존재하는지 확인합니다.

### 짧은 급증에 경보가 발생함

- 조건이 여러 번의 평가에 걸쳐 유지될 때만 규칙이 발생하도록 보류 기간을 추가하거나 늘립니다.
- 짧은 급증의 영향이 줄어들도록 메트릭 쿼리의 범위를 넓힙니다(예: `[1m]`에서 `[5m]`으로).

### 데이터 소스 관리형 규칙이 나타나지 않음

- Loki 데이터 소스 설정에서 **Manage alert rules in Alerting UI**가 활성화되어 있는지 확인합니다.
- Loki 룰러가 활성화되어 있고 Grafana에서 도달할 수 있는지 확인합니다.

추가 도움말은 [Loki 문제 해결하기](../troubleshooting/index.md)를 참고하세요.

## 관련 자료

- [Grafana 경보](../../../alerting/index.md)
- [Grafana 관리형 경보 규칙 만들기](../../../alerting/alerting-rules/create-grafana-managed-rule.md)
- [Loki 쿼리 편집기](../query-editor/index.md)
