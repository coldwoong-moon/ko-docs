<!-- 원문: https://grafana.com/docs/grafana/latest/whatsnew/whats-new-in-v7-2/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana v7.2의 새로운 기능

이 주제에는 Grafana v7.2의 릴리스 노트가 포함되어 있습니다. 모든 세부 정보는 전체 [CHANGELOG.md](https://github.com/grafana/grafana/blob/main/CHANGELOG.md)를 읽어 보세요.

주요 내용은 다음과 같습니다.

- [**새로운 날짜 서식 옵션 추가**](#new=date-formatting-options-added)
- [**필드 옵션의 베타 종료**](#field-options-are-out-of-beta)
    - [**테이블 열 필터 추가**](#added-table-column-filters)
    - [**새로운 필드 재정의 선택 옵션**](#new-field-override-selection-options)
- [**새로운 변환과 개선 사항**](#new-transformations-and-enhancements)
- [**드래그하여 쿼리 순서 변경하기**](#drag-to-reorder-queries)
- [**Explore에서 쿼리 검사하기**](#inspect-queries-in-explore)
- [**Prometheus용 $\_\_rate_interval**](#__rate_interval-for-prometheus)
- [**파싱된 로그 필드 전환하기**](#toggle-parsed-log-fields)
- [**민감한 경보 채널 설정 암호화**](#sensitive-alert-channel-settings-are-now-encrypted)
- [**Grafana Enterprise 기능**](#grafana-enterprise-features)
    - [**보고서 시간 범위**](#report-time-range)
    - [**조직 전체 보고서 설정**](#organization-wide-report-settings)
    - [**보고서 그리드 레이아웃**](#report-grid-layout)
- [**Grafana 생태계의 다른 부분에서 새로운 기능**](#whats-new-in-other-parts-of-the-grafana-ecosystem)
    - [**ADX(Azure Data Explorer) 플러그인**](#adx-azure-data-explorer-plugin)
    - [**X-Ray 데이터 소스 플러그인**](#x-ray-data-source-plugin)

## 새로운 날짜 서식 옵션 추가

이제 Grafana에서 날짜 서식을 사용자 지정할 수 있습니다. 사용자 지정 날짜 형식은 시간 범위 선택기, 그래프, 기타 패널 시각화에 적용됩니다.

이 스크린샷은 12시간제와 am/pm 접미사를 사용하는 사용자 지정 전체 날짜 형식을 보여 줍니다. 그래프에도 같은 12시간제 형식과, Grafana 기본값인 `MM/DD` 형식과 달리 사용자 지정한 월과 일 형식이 표시됩니다.

[그림: 사용자 지정 날짜 및 시간 형식](https://grafana.com/static/img/docs/v72/date_formats.png)

날짜 형식은 Grafana 설정 파일의 [서버 전체 설정](../setup-grafana/configure-grafana/index.md#date_formats)을 조정하여 Grafana 인스턴스에 설정합니다. 향후 조직 및 사용자 수준 설정을 추가하고자 합니다.

```
[date_formats]
full_date = MMM Do, YYYY @ hh:mm:ss a
interval_second = hh:mm:ss a
interval_minute = hh:mm a
interval_hour = MMM DD hh:mm a
interval_day = MMM DD
interval_month = YYYY-MM
interval_year = YYYY
```

브라우저의 위치와 언어를 사용하여 각 사용자의 현재 날짜 형식을 동적으로 변경하는 실험적 지원도 있습니다. 이 기능은 기본적으로 비활성화되어 있습니다.

이 변경에 따라 [설정](../setup-grafana/configure-grafana/index.md#date_formats) 주제가 업데이트되었습니다.

## 필드 옵션의 베타 종료!

많은 테스트와 사용자 피드백을 거쳐 Field 및 Override 탭의 설정 옵션에서 베타 레이블을 제거했습니다. 이번 릴리스에는 다음과 같은 기능 개선도 포함되어 있습니다.

### 테이블 열 필터 추가

이제 모든 테이블 열에 값 필터를 동적으로 적용할 수 있습니다. 이 옵션은 모든 열에 활성화하거나 재정의 규칙을 사용하여 특정 열 하나에 활성화할 수 있습니다.

[그림: 테이블 열 필터](https://grafana.com/static/img/docs/v72/table_column_filters.png)

이 기능에 따라 [테이블 열 필터링하기](../visualizations/panels-visualizations/visualizations/table/index.md#filter-table-columns)가 추가되었습니다.

### 새로운 필드 재정의 선택 옵션

이제 정규식 매처를 사용하여 규칙을 적용할 필드를 선택하는 재정의 규칙을 추가할 수 있습니다.

## 새로운 변환과 개선 사항

Grafana 7.2에는 다음과 같은 변환 개선 사항이 포함되어 있습니다.

- 여러 필드로 그룹화하고 다른 필드에 집계를 원하는 수만큼 추가할 수 있는 새로운 [Group By](../visualizations/panels-visualizations/query-transform-data/transform-data/index.md#group-by) 변환이 추가되었습니다.
- 이제 [Labels to fields](../visualizations/panels-visualizations/query-transform-data/transform-data/index.md#labels-to-fields) 변환에서 레이블 하나를 골라 값 필드의 이름으로 사용할 수 있습니다.
- 변환을 드래그하여 순서를 변경할 수 있습니다. 변환은 UI에 나열된 순서대로 처리되므로 옮기기 전에 잘 생각하세요!

[그림: 그룹화와 변환 순서 변경](https://grafana.com/static/img/docs/v72/transformations.gif)

## 드래그하여 쿼리 순서 변경하기

이전에 쿼리 순서를 변경하는 유일한 방법이었던 위쪽 및 아래쪽 화살표가 제거되었습니다. 그 대신 이제 목록에서 쿼리를 끌어다 놓아 순서를 변경할 수 있는 잡기 아이콘이 있습니다.

[그림: 드래그하여 쿼리 순서 변경하기](https://grafana.com/static/img/docs/v72/drag-queries.gif)

이 변경에 따라 [쿼리](../visualizations/panels-visualizations/index.md#add-a-query) 주제가 업데이트되었습니다.

## Explore에서 쿼리 검사하기

이제 대시보드에서 쿼리 검사기가 제공하던 모든 세부 정보를 Explore에서도 활용할 수 있습니다. 쿼리 기록 옆의 버튼으로 쿼리 검사기 탭을 열 수 있습니다. 자세한 내용은 [Explore의 쿼리 검사기](../visualizations/explore/index.md#query-inspector)를 참고하세요.

## Prometheus용 \$\_\_rate_interval

이제 Prometheus에서 주로 rate 함수에 새로운 변수 `$__rate_interval`을 사용할 수 있습니다. `$__rate_interval`은 일반적으로 `$__interval`보다 스크레이프 간격 하나만큼 크지만, 스크레이프 간격(기본값 15초)의 네 배보다 작아지지는 않습니다. 자세한 내용은 [Prometheus 데이터 소스](../datasources/prometheus/index.md#using-__rate_interval-variable)를 참고하세요.

## 파싱된 로그 필드 전환하기

커뮤니티 구성원 한 분의 멋진 기여 덕분에, 이제 로그가 `json` 또는 `logfmt`로 구조화되어 있으면 Explore에서 파싱된 필드를 켜고 끌 수 있습니다.

[그림: Explore에서 파싱된 필드 전환하기](https://grafana.com/static/img/docs/v72/explore-toggle-parsed-fields.gif)

이 기능에 따라 [Explore](../visualizations/explore/index.md)에 [파싱된 필드 전환하기](../visualizations/explore/index.md#toggle-detected-fields) 섹션이 추가되었습니다.

## 민감한 경보 채널 설정 암호화

이제 경보 알림 채널은 API 토큰과 비밀번호 같은 민감한 설정과 시크릿을 데이터베이스에 암호화하여 저장합니다.

## Grafana Enterprise 기능

다음 기능은 Grafana Enterprise 에디션 소프트웨어에 포함되어 있습니다.

### 그리드 레이아웃으로 대시보드 보고 및 내보내기

보고서를 렌더링할 때 새로운 레이아웃 옵션인 그리드 레이아웃을 사용할 수 있습니다. 이 옵션을 사용하면 보고서가 대시보드의 패널 레이아웃을 사용하므로 보이는 그대로 결과를 얻습니다. [그리드 레이아웃](../visualizations/dashboards/create-reports/index.md#5-attachments)에 대한 자세한 내용은 문서에서 알아보세요.

그리드 레이아웃은 [대시보드를 PDF로 내보내기](../visualizations/dashboards/share-dashboards-panels/index.md#export-a-dashboard-as-pdf) 기능에서도 사용할 수 있습니다.

[그림: 그리드 레이아웃의 보고서](https://grafana.com/static/img/docs/enterprise/reports_grid_landscape_preview.png)

### 보고서 시간 범위

이제 기반이 되는 대시보드와 다른 시간 범위로 보고서를 생성할 수 있습니다. 즉, 원하는 기간을 다루는 보고서를 생성하기 위해 대시보드를 복사하거나 보고서 생성 시점을 월말에 신중하게 맞추는 등의 우회 방법을 더 이상 사용할 필요가 없습니다.

자세한 내용은 [보고서 시간 범위](../visualizations/dashboards/share-dashboards-panels/index.md#report-time-range)를 참고하세요.

### 조직 전체 보고서 설정

이제 Reporting 페이지의 Settings 탭에서 보고서 브랜딩 같은 조직 전체 보고서 설정을 구성할 수 있습니다. 설정은 현재 조직의 모든 보고서에 적용됩니다.

[그림: 보고서 설정](https://grafana.com/static/img/docs/enterprise/reports_settings.png)

자세한 내용은 [보고서 설정](../visualizations/dashboards/share-dashboards-panels/index.md#report-settings)을 참고하세요.

## 변경 로그

새로운 기능, 변경 사항, 버그 수정의 전체 목록은 [CHANGELOG.md](https://github.com/grafana/grafana/blob/main/CHANGELOG.md)를 확인하세요.

## Grafana 생태계의 다른 부분에서 새로운 기능

### ADX(Azure Data Explorer) 플러그인

Microsoft와 협력하여 시각적 쿼리 빌더를 추가함으로써 ADX 데이터 소스 플러그인의 사용성을 개선했습니다. 목표는 KQL(Kusto Query Language) 쿼리 작성에 대한 사전 지식과 관계없이 사용자가 데이터를 더 쉽게 쿼리하고 시각화할 수 있게 하는 것입니다.

[그림: ADX 시각적 쿼리 빌더](https://grafana.com/static/img/docs/v72/adx-ds.png)

### X-Ray 데이터 소스 플러그인

AWS X-Ray용 데이터 소스 플러그인의 첫 번째 버전을 발표하게 되어 기쁩니다. 이 플러그인을 사용하여 트레이스를 시각화하고, 분석 테이블을 살펴보고, 인사이트 요약을 볼 수 있습니다. 자세한 내용은 [X-Ray 데이터 소스](https://grafana.com/grafana/plugins/grafana-x-ray-datasource) 플러그인 페이지를 참고하세요.
