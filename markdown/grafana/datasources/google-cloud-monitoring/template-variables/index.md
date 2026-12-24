<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/google-cloud-monitoring/template-variables/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Google Cloud Monitoring 템플릿 변수

메트릭 쿼리에 서버, 애플리케이션, 센서 이름 같은 세부 정보를 하드코딩하는 대신 변수를 사용할 수 있습니다.
Grafana는 이러한 변수를 대시보드 상단의 드롭다운 선택 상자에 나열하여 대시보드에 표시되는 데이터를 쉽게 변경할 수 있게 합니다.
Grafana는 이러한 변수를 템플릿 변수라고 합니다.

템플릿과 템플릿 변수에 대한 소개는 [템플릿](../../../visualizations/dashboards/variables/index.md) 및 [변수 추가 및 관리하기](../../../visualizations/dashboards/variables/add-template-variables.md) 문서를 참고하세요.

## 쿼리 변수 사용하기

*Query* 유형의 변수를 사용하면 Google Cloud Monitoring에서 다양한 유형의 데이터를 쿼리할 수 있습니다.
Google Cloud Monitoring 데이터 소스는 다음 **Query Types**를 제공합니다.

| 이름 | 반환되는 목록 |
| ---------------------------------- | --------------------------------------------------------------------- |
| **Metric Types** | 지정한 서비스에서 사용할 수 있는 메트릭 유형 이름입니다. |
| **Labels Keys** | 지정한 메트릭의 `metric label`과 `resource label`에 대한 키입니다. |
| **Labels Values** | 지정한 메트릭의 레이블 값입니다. |
| **Resource Types** | 지정한 메트릭의 리소스 유형입니다. |
| **Aggregations** | 지정한 메트릭의 집계(시리즈 간 리듀서)입니다. |
| **Aligners** | 지정한 메트릭의 정렬 함수(시리즈별 정렬 함수)입니다. |
| **Alignment periods** | Grafana 쿼리 편집기에서 사용할 수 있는 모든 정렬 기간입니다. |
| **Selectors** | SLO(Service Level Objectives) 쿼리용 선택기입니다. |
| **SLO Services** | SLO 쿼리용 Service Monitoring 서비스입니다. |
| **Service Level Objectives (SLO)** | 지정한 SLO 서비스의 SLO입니다. |

## 쿼리에서 변수 사용하기

쿼리에 변수를 포함하려면 Grafana의 변수 구문을 사용합니다.
자세한 내용은 [변수 구문 문서](../../../visualizations/dashboards/variables/variable-syntax.md)를 참고하세요.
