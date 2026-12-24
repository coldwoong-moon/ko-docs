<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/fundamentals/alert-rule-evaluation/stale-alert-instances/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 오래된 경보 인스턴스

경보 규칙 쿼리가 데이터를 반환하지만 해당 차원(또는 시리즈)이 여러 연속 평가 간격(기본값 2) 동안 사라진 경우 경보 인스턴스는 **오래된**(stale) 것으로 간주됩니다.

이는 경보 규칙 쿼리가 성공적으로 실행되지만 차원(또는 시리즈)을 전혀 반환하지 않을 때 발생하는 [**No Data** 상태](nodata-and-error-states.md#no-data-state)와 다릅니다.

오래된 경보 인스턴스는 **Resolved**로 **Normal (MissingSeries)** 상태로 전환된 다음 제거됩니다.

| 평가 간격   | 1   | 2               | 3                                       | 4   |
| :--------------- | :-- | :-------------- | :-------------------------------------- | :-- |
| 경보 인스턴스 A | ✔   | ✔               | ✔                                       | ✔   |
| 경보 인스턴스 B | ✔   | `MissingSeries` | ️`Normal(MissingSeries)` 📩<sup>\*</sup> |     |

!!! note

    오래된 경보 인스턴스는 Grafana 관리형 경보 규칙에서만 지원됩니다.

## Grafana가 오래된 경보 인스턴스를 처리하는 방법

오래된 경보 인스턴스를 처리하는 과정은 다음과 같습니다.

1. 경보 규칙이 실행되어 일부 레이블 집합의 데이터를 반환합니다.

1. 이전에 존재하던 경보 인스턴스가 이제 누락됩니다.

1. Grafana는 [Missing series evaluations to resolve](#configure-missing-series-evaluations-to-resolve)에 지정된 평가 간격 수 동안 경보 인스턴스의 이전 상태를 유지합니다.

1. 지정된 평가 간격 수(기본값 2) 후에도 계속 누락되어 있으면 **Normal** 상태로 전환되고 [`grafana_state_reason` 어노테이션](nodata-and-error-states.md#grafana_state_reason-for-troubleshooting)에 **MissingSeries**가 설정됩니다.

    **Alerting**, **No Data** 또는 **Error** 상태의 오래된 경보 인스턴스는 **Resolved**로 **Normal** 상태로 전환되고 다른 해결된 경보처럼 알림으로 라우팅됩니다.

1. 경보 인스턴스가 UI에서 제거됩니다.

!!! tip

    **No Data** 및 **오래된** 경보 시나리오를 처리하는 일반적인 예제와 실용적인 지침은 [누락된 데이터 처리하기](https://grafana.com/docs/grafana/latest/alerting/guides/missing-data/)를 참고하세요.

## Missing series evaluations to resolve 설정하기 {#configure-missing-series-evaluations-to-resolve}

[데이터 없음 및 오류 처리 설정하기 > Missing series evaluations to resolve](../../alerting-rules/create-grafana-managed-rule.md#configure-no-data-and-error-handling)에서 경보 인스턴스가 오래된 것으로 표시되고 해결되기 전에 특정 차원의 데이터 없이 지나야 하는 연속 평가 간격 수를 설정할 수 있습니다.

값을 지정하지 않으면 Grafana는 **기본값인 평가 간격 2회**를 사용합니다.
