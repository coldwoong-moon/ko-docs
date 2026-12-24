<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/google-cloud-monitoring/alerting/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Google Cloud Monitoring 경보

Google Cloud Monitoring 데이터 소스는 [Grafana 경보](../../../alerting/index.md)를 지원하므로 GCP 메트릭과 서비스 수준 목표(SLO)를 기반으로 경보 규칙을 만들 수 있습니다. Google Cloud 환경을 모니터링하고 특정 조건이 충족되면 알림을 받을 수 있습니다.

## 시작하기 전에

경보 규칙을 만들기 전에 다음을 확인합니다.

- Grafana에서 경보 규칙을 만들 수 있는 적절한 권한이 있어야 합니다.
- Google Cloud Monitoring 데이터 소스가 설정되어 올바르게 작동해야 합니다. [데이터 소스 설정하기](../configure/index.md)를 참고하세요.
- [Grafana 경보 개념](../../../alerting/fundamentals/index.md)을 숙지하고 있어야 합니다.

## 경보에 지원되는 쿼리 유형

다음 쿼리 유형은 경보를 지원합니다.

| 쿼리 유형 | 사용 사례 | 참고 |
| ---------------------------------- | ------------------------------------------------------ | -------------------------------------------------- |
| **Builder** | GCP 리소스 메트릭에 대한 임계값 기반 경보 | 경보에 가장 적합하며 시계열 데이터를 반환함 |
| **MQL** | Monitoring Query Language를 사용하는 복잡한 메트릭 쿼리 | 고급 필터링과 집계에 사용 |
| **Service Level Objectives (SLO)** | SLO 준수, 오류 예산, 소진율에 대한 경보 | 서비스 신뢰성 모니터링 |
| **PromQL** | GCP 메트릭에 대한 Prometheus 스타일 쿼리 | Prometheus 사용자에게 익숙한 구문 |

!!! note

    경보 쿼리는 Grafana가 임계값에 대해 평가할 수 있는 숫자 데이터를 반환해야 합니다. 텍스트나 숫자가 아닌 데이터만 반환하는 쿼리는 경보에 직접 사용할 수 없습니다.

## 인증 요구 사항

경보 규칙은 사용자 컨텍스트 없이 백그라운드 프로세스로 실행됩니다. 지원되는 두 인증 방법 모두 경보와 함께 작동합니다.

| 인증 방법 | 지원됨 |
| --------------------------- | --------- |
| Google JWT File | ✓ |
| GCE Default Service Account | ✓ |

## 경보 규칙 만들기

Google Cloud Monitoring 데이터를 사용하는 경보 규칙을 만들려면 다음을 수행합니다.

1. **Alerting** > **Alert rules**로 이동합니다.
1. **New alert rule**을 클릭합니다.
1. 경보 규칙의 이름을 입력합니다.
1. **Define query and alert condition** 섹션에서 다음을 수행합니다.
    - Google Cloud Monitoring 데이터 소스를 선택합니다.
    - 쿼리를 설정합니다(예: CPU 사용량에 대한 Builder 쿼리 또는 오류 예산에 대한 SLO 쿼리).
    - 쿼리가 여러 시리즈를 반환하면 **Reduce** 표현식을 추가합니다.
    - 경보 조건을 정의하는 **Threshold** 표현식을 추가합니다.
1. **Set evaluation behavior**를 설정합니다.
    - 폴더와 평가 그룹을 선택하거나 만듭니다.
    - 평가 간격(경보를 확인하는 빈도)을 설정합니다.
    - 대기 기간(경보가 발생하기 전에 조건이 참이어야 하는 시간)을 설정합니다.
1. 알림에 맥락을 제공하는 레이블과 어노테이션을 추가합니다.
1. **Save rule**을 클릭합니다.

자세한 지침은 [Grafana 관리형 경보 규칙 만들기](../../../alerting/alerting-rules/create-grafana-managed-rule.md)를 참고하세요.

## 예: VM CPU 사용량 경보

이 예제는 Compute Engine VM CPU 사용률이 80%를 초과하면 발생하는 경보를 만듭니다.

1. 새 경보 규칙을 만듭니다.
1. 쿼리를 설정합니다.
    - **Query type**: Builder
    - **Project**: GCP 프로젝트 선택
    - **Service**: Compute Engine
    - **Metric**: `instance/cpu/utilization`
    - **Group by function**: mean
1. 표현식을 추가합니다.
    - **Reduce**: Last(가장 최근 데이터 포인트를 가져옴)
    - **Threshold**: Is above 0.8(CPU 사용률은 소수로 반환됨)
1. 5분의 보류 기간을 두고 1분마다 평가가 실행되도록 설정합니다.
1. 규칙을 저장합니다.

## 예: SLO 오류 예산 경보

이 예제는 SLO의 남은 오류 예산이 20% 미만으로 떨어지면 경보를 보냅니다.

1. 새 경보 규칙을 만듭니다.
1. 쿼리를 설정합니다.
    - **Query type**: Service Level Objectives (SLO)
    - **Project**: GCP 프로젝트 선택
    - **Service**: SLO 서비스 선택
    - **SLO**: SLO 선택
    - **Selector**: SLO Error Budget Remaining
1. 표현식을 추가합니다.
    - **Reduce**: Last
    - **Threshold**: Is below 0.2(20% 남음)
1. 평가가 5분마다 실행되도록 설정합니다.
1. 규칙을 저장합니다.

## 예: Cloud SQL 메모리 경보

이 예제는 Cloud SQL 인스턴스 메모리 사용량이 90%를 초과하면 경보를 보냅니다.

1. 새 경보 규칙을 만듭니다.
1. 쿼리를 설정합니다.
    - **Query type**: Builder
    - **Project**: GCP 프로젝트 선택
    - **Service**: Cloud SQL
    - **Metric**: `database/memory/utilization`
    - **Filter**: 필요하면 특정 데이터베이스 인스턴스에 대한 필터 추가
1. 표현식을 추가합니다.
    - **Reduce**: Last
    - **Threshold**: Is above 0.9
1. 평가가 1분마다 실행되도록 설정합니다.
1. 규칙을 저장합니다.

## 모범 사례

Google Cloud Monitoring 데이터로 신뢰할 수 있고 효율적인 경보를 만들려면 다음 권장 사항을 따르세요.

### 적절한 쿼리 간격 사용하기

- 경보 평가 간격을 Google Cloud Monitoring의 최소 데이터 해상도보다 크거나 같게 설정합니다.
- 대부분의 GCP 메트릭은 최소 1분 단위입니다.
- 매우 짧은 간격(1분 미만)은 평가 타임아웃을 일으키거나 데이터 포인트를 놓칠 수 있으므로 피합니다.

### 여러 시리즈 축소하기

쿼리가 여러 시계열을 반환하면(예: 여러 VM의 CPU 사용량) **Reduce** 표현식을 사용하여 집계합니다.

- **Last**: 가장 최근 값 사용
- **Mean**: 모든 시리즈의 평균
- **Max/Min**: 가장 높거나 낮은 값 사용
- **Sum**: 모든 시리즈의 합계

### 적절한 정렬 기간 사용하기

경보 쿼리의 경우 정렬 기간이 충분한 데이터 포인트를 제공하는지 확인합니다.

- 대부분의 경우 "cloud monitoring auto" 또는 "grafana auto"를 사용합니다.
- 더 정밀하게 제어하려면 평가 간격과 일치하는 고정 정렬 기간을 설정합니다.

### 데이터 없음 조건 처리하기

데이터가 반환되지 않을 때 어떻게 할지 설정합니다.

1. 경보 규칙에서 **Configure no data and error handling**을 찾습니다.
1. 적절한 동작을 선택합니다.
    - **No Data**: 경보를 현재 상태로 유지
    - **Alerting**: 데이터 없음을 경보 조건으로 취급
    - **OK**: 데이터 없음을 정상 상태로 취급

### 경보를 만들기 전에 쿼리 테스트하기

경보를 만들기 전에 항상 쿼리가 예상한 데이터를 반환하는지 확인하세요.

1. **Explore**로 이동합니다.
1. Google Cloud Monitoring 데이터 소스를 선택합니다.
1. 경보에 사용할 쿼리를 실행합니다.
1. 데이터 형식과 값이 올바른지 확인합니다.
1. 쿼리가 임계값 평가에 적합한 숫자 데이터를 반환하는지 확인합니다.

## 기록 규칙

Google Cloud Monitoring 데이터 소스는 [Grafana 관리형 기록 규칙](../../../alerting/alerting-rules/create-recording-rules/index.md)을 지원합니다. 기록 규칙은 자주 사용되거나 계산 비용이 큰 쿼리를 주기적으로 미리 계산하여 결과를 새 시계열 메트릭으로 저장합니다.

다음 용도로 기록 규칙을 사용합니다.

- 복잡한 집계를 미리 계산하여 Google Cloud Monitoring의 쿼리 부하를 줄입니다.
- 경보와 대시보드에서 사용할 파생 메트릭을 GCP 데이터에서 만듭니다.
- Google Cloud Monitoring 데이터를 Prometheus 호환 데이터베이스로 가져옵니다.

!!! note

    Grafana 관리형 기록 규칙은 결과를 Prometheus 호환 데이터베이스(예: Grafana Mimir 또는 Grafana Cloud 관리형 Prometheus)에 기록합니다. 기록된 메트릭을 저장할 대상 데이터 소스를 설정해야 합니다.

기록 규칙을 만드는 방법은 [기록 규칙 만들기](../../../alerting/alerting-rules/create-recording-rules/index.md)를 참고하세요.

## 문제 해결

Google Cloud Monitoring 경보가 예상대로 작동하지 않으면 다음 섹션을 사용하여 일반적인 문제를 진단하고 해결합니다.

### 경보가 발생하지 않음

- Explore에서 쿼리가 숫자 데이터를 반환하는지 확인합니다.
- 평가 간격이 데이터를 사용할 수 있게 될 만큼 충분한 시간을 주는지 확인합니다.
- 임계값이 올바르게 설정되어 있는지 확인합니다(많은 GCP 메트릭이 백분율이 아니라 소수를 반환한다는 점을 기억하세요).
- 경보 UI에서 경보 규칙의 상태(health)와 오류 메시지를 검토합니다.

### 경보 평가의 인증 오류

경보를 평가할 때 인증 오류가 보이면 다음을 수행합니다.

- 서비스 계정에 **Monitoring Viewer** 역할이 있는지 확인합니다.
- JWT 키 파일을 사용하는 경우 파일이 삭제되거나 취소되지 않았는지 확인합니다.
- 필요한 API(Monitoring API, Cloud Resource Manager API)가 활성화되어 있는지 확인합니다.

### 쿼리 타임아웃 오류

- 데이터 포인트 수를 줄이도록 정렬 기간을 늘립니다.
- 쿼리의 시간 범위를 줄입니다.
- 복잡한 MQL 쿼리를 단순화합니다.
- 필터를 추가하여 결과 집합을 좁힙니다.

추가 문제 해결 도움말은 [Google Cloud Monitoring 문제 해결](../troubleshooting/index.md)을 참고하세요.

## 추가 자료

- [Grafana 경보 문서](../../../alerting/index.md)
- [경보 규칙 만들기](../../../alerting/alerting-rules/create-grafana-managed-rule.md)
- [기록 규칙 만들기](../../../alerting/alerting-rules/create-recording-rules/index.md)
- [Google Cloud Monitoring 쿼리 편집기](../query-editor/index.md)
