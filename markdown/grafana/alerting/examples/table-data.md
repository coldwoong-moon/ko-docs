<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/examples/table-data/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 표 형식 데이터에 대한 경보 예제

모든 데이터 소스가 시계열 데이터를 반환하는 것은 아닙니다. SQL 데이터베이스, CSV 파일, 일부 API는 흔히 결과를 행으로 반환하거나 열 또는 필드의 배열로 반환하며, 이를 일반적으로 표 형식 데이터라고 합니다.

이 예제에서는 테이블 형식의 데이터를 사용하여 경보 규칙을 만드는 방법을 보여 줍니다. 데이터가 예상 형식을 충족하는 한 Grafana는 각 행을 별도의 경보 인스턴스로 취급합니다.

## Grafana 경보가 표 형식 데이터를 평가하는 방법

쿼리가 테이블 형식의 데이터를 반환하면 Grafana는 각 행을 별도의 경보 인스턴스로 변환합니다.

각 행(경보 인스턴스)을 평가하려면 다음이 필요합니다.

1. **숫자 열 하나만.** 경보 조건을 평가하는 데 사용되는 값입니다.
1. **숫자가 아닌 열.** 이 열들은 레이블 집합을 정의합니다. 열 이름은 레이블 이름이 되고 셀 값은 레이블 값이 됩니다.
1. **행마다 고유한 레이블 집합.** 각 행은 레이블로 고유하게 식별할 수 있어야 합니다. 이렇게 하면 각 행이 서로 다른 경보 인스턴스를 나타냅니다.

!!! caution

    이 세 가지 조건을 충족해야 합니다. 그렇지 않으면 Grafana가 테이블 데이터를 평가할 수 없으며 규칙이 실패합니다.

## 예제 개요

디스크 사용량을 `DiskSpace` 테이블에 저장하고, 사용 가능한 공간이 5% 아래로 떨어지면 경보를 트리거하려 한다고 가정해 보겠습니다.

| Time | Host | Disk | PercentFree |
| ---------- | ---- | ---- | ----------- |
| 2021-06-07 | web1 | /etc | 3 |
| 2021-06-07 | web2 | /var | 4 |
| 2021-06-07 | web3 | /var | 8 |

이 경우 Host와 Disk별 여유 공간을 계산하려면 `$__timeFilter`를 사용하여 시간별로 필터링하되 날짜를 Grafana에 반환하지 않을 수 있습니다.

```sql
SELECT
  Host,
  Disk,
  AVG(PercentFree) AS PercentFree
FROM DiskSpace
WHERE $__timeFilter(Time)
GROUP BY Host, Disk
```

이 쿼리는 다음 테이블 응답을 반환합니다.

| Host | Disk | PercentFree |
| ---- | ---- | ----------- |
| web1 | /etc | 3 |
| web2 | /var | 4 |
| web3 | /var | 8 |

경보가 쿼리 응답을 평가할 때 데이터는 앞에서 설명한 대로 세 개의 경보 인스턴스로 변환됩니다.

- 숫자 열은 경보 조건의 값이 됩니다.
- 추가 열은 각 경보 인스턴스의 레이블 집합을 정의합니다.

| 경보 인스턴스 | 값 |
| ---------------------------- | ----- |
| `{Host="web1", Disk="/etc"}` | 3 |
| `{Host="web2", Disk="/var"}` | 4 |
| `{Host="web3", Disk="/var"}` | 8 |

마지막으로, 여유 공간이 5% 미만인지 확인하는 경보 조건(`$A < 5`)을 사용하면 두 개의 경보 인스턴스가 발생합니다.

| 경보 인스턴스 | 값 | 상태 |
| ---------------------------- | ----- | ------ |
| `{Host="web1", Disk="/etc"}` | 3 | Firing |
| `{Host="web2", Disk="/var"}` | 4 | Firing |
| `{Host="web3", Disk="/var"}` | 8 | Normal |

## TestData로 사용해 보기

이를 빠르게 테스트하려면 [**TestData** 데이터 소스](../../datasources/testdata/index.md)를 사용하여 테이블을 시뮬레이션할 수 있습니다.

1. **Connections** 메뉴를 통해 **TestData** 데이터 소스를 추가합니다.
1. **Alerting**으로 이동하여 경보 규칙을 만듭니다.
1. 데이터 소스로 **TestData**를 선택합니다.
1. **Scenario**에서 **CSV Content**를 선택하고 다음 CSV를 붙여 넣습니다.

    ```bash
    host, disk, percentFree
    web1, /etc, 3
    web2, /var, 4
    web3, /var, 8
    ```

1. `$A < 5` 같은 조건을 설정하고 경보를 **Preview**합니다.

    Grafana가 테이블 데이터를 평가하여 처음 두 경보 인스턴스를 발생시킵니다.

    [그림: TestData 데이터 소스를 사용한 표 형식 데이터의 경보 미리보기](https://grafana.com/media/docs/alerting/example-table-data-preview.png)

    !!! tip

        이 **[Grafana Play의 경보 예제](https://play.grafana.org/alerting/grafana/tabular-data/view?tech=docs&pg=alerting-examples&plcmt=callout-tip&cta=alert-tabular-data)**를 살펴볼 수 있습니다.

        예제를 열어 경보 평가 결과, 생성된 경보 인스턴스, 경보 이력 타임라인, 경보 규칙 세부 정보를 확인하세요.

## Infinity를 사용한 CSV 데이터

[Infinity 플러그인이 CSV 데이터를 가져올 때](https://grafana.com/docs/plugins/yesoreyeram-infinity-datasource/latest/csv/) 모든 열이 문자열로 파싱되어 반환된다는 점에 유의하세요. 기본적으로 이 때문에 경보에서 쿼리 표현식이 실패합니다.

동작하게 하려면 [Grafana 경보가 예상하는 형식](#how-grafana-alerting-evaluates-tabular-data)으로 CSV 데이터를 지정해야 합니다.

쿼리 편집기에서 열 이름과 유형을 지정하여 하나의 열만 숫자로 취급되도록 합니다.

[그림: Infinity 데이터 소스 플러그인을 사용하여 경보에서 CSV 데이터 가져오기](https://grafana.com/media/docs/alerting/example-table-data-infinity-csv-data.png)

## 시계열 데이터와의 차이점

시계열을 다루는 것도 비슷합니다. 각 시계열은 레이블 집합에 따라 별도의 경보 인스턴스로 취급됩니다.

핵심 차이점은 데이터 형식입니다.

- **시계열 데이터**에는 시간에 따른 여러 값이 포함되며 각 값에는 자체 타임스탬프가 있습니다.
    경보 조건을 평가하려면 경보 규칙이 `last()`, `avg()` 또는 `max()` 같은 함수를 사용하여 **각 시계열을 단일 숫자로 축소해야 합니다**.
- **표 형식 데이터**는 각 행에 경보 조건을 평가하는 데 사용되는 숫자 값이 하나만 있으므로 축소가 필요하지 않습니다.

비교하려면 [다차원 시계열 데이터 예제](multi-dimensional-alerts.md)를 참고하세요.
