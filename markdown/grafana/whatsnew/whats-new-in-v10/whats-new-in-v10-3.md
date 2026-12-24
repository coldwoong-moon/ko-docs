<!-- 원문: https://grafana.com/docs/grafana/latest/whatsnew/whats-new-in-v10/whats-new-in-v10-3/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana v10.3의 새로운 기능

Grafana 10.3에 오신 것을 환영합니다! 탐색, 시각화와 변환, 경보, 프로파일링, 로그의 변경 사항을 계속해서 알아보세요.

여기에는 Grafana 10.2.3에서 릴리스된 기능과 해당 릴리스의 호환성을 깨는 변경 사항도 포함되어 있습니다. 10.2.3 릴리스에 포함된 기능은 별표로 표시되어 있습니다.

이번 릴리스의 모든 변경 사항에 대한 더 자세한 내용은 [변경 로그](https://github.com/grafana/grafana/blob/main/CHANGELOG.md)를 참고하세요. v10.3으로 업그레이드할 때 권장하는 구체적인 단계는 [업그레이드 가이드](https://archive.grafana.com/docs/grafana/v10.3/upgrade-guide/upgrade-v10.3/)를 확인하세요.

## 호환성을 깨는 변경 사항

Grafana v10.3에서는 더 확신을 가지고 업그레이드할 수 있도록 [호환성을 깨는 변경 사항](https://archive.grafana.com/docs/grafana/v10.3/breaking-changes/breaking-changes-v10-3/) 목록도 제공합니다. 이러한 변경 사항에 대한 정보와 진행 방법에 대한 안내는 [Grafana v10.3의 호환성을 깨는 변경 사항](https://archive.grafana.com/docs/grafana/v10.3/breaking-changes/breaking-changes-v10-3/)을 참고하세요.

## 탐색 업데이트\*

_Grafana Open Source와 Enterprise에서 공개 프리뷰로 제공_

개선된 탐색 메뉴는 모든 수준의 탐색 항목을 더 간결한 디자인으로 표시하여 전체를 더 잘 파악할 수 있게 합니다. 더 나은 도킹 기능을 구현하고 스크롤 동작도 개선했습니다. 또한 탐색 메뉴의 구조를 개선하고 여러 새 항목을 추가했습니다.

[동영상](https://www.youtube.com/watch?v=IhpghtVykLc)

## PDF 보고서의 테이블 데이터

_Grafana Enterprise와 Grafana Cloud에서 공개 프리뷰로 제공_

모든 테이블 데이터를 PDF에서 볼 수 있게 하는 옵션을 추가하여 보고서 사용 경험을 개선했습니다. 이전에는 대시보드에 큰 테이블 시각화가 포함되어 있으면 PDF 보고서에서 모든 테이블 데이터를 볼 수 없었습니다. Grafana에서와 달리 PDF의 테이블 시각화에서는 스크롤하거나 페이지 번호를 클릭할 수 없었습니다. 이 새 기능을 사용하면 이제 대시보드 레이아웃을 잃지 않고 PDF에서 모든 데이터를 직접 볼 수 있습니다.

보고서 생성 양식에 다음 두 가지 형식 옵션을 추가했습니다.

- **Include table data as PDF appendix** - 대시보드 PDF에 부록을 추가합니다.
- **Attach a separate PDF of table data** - 테이블 패널 데이터에 대한 별도의 PDF 파일을 생성합니다.

이 기능을 사용해 보려면 `pdfTables` [기능 토글](../../setup-grafana/configure-grafana/feature-toggles/index.md)을 활성화하거나 Grafana 지원팀에 문의하여 Grafana Cloud 스택에서 활성화하세요.

[동영상](https://www.youtube.com/watch?v=1fzQQI8O838)

## 대시보드와 시각화

### 변환을 사용한 이동 평균과 추세선

_Grafana의 모든 에디션에서 공개 프리뷰로 제공_

#### 이동 평균\*

데이터에 노이즈가 너무 많아 무슨 일이 일어나고 있는지 빠르게 파악하기 어려울 때가 있습니다. 이 문제를 해결하는 일반적인 방법은 이동 평균(moving mean 또는 moving average)을 계산하여 노이즈의 일부를 걸러 내는 것입니다. 다행히 많은 데이터 소스가 이미 이동 평균 계산을 지원하지만, 지원이 부족하거나 쿼리 언어에 익숙하지 않은 경우에는 지금까지 노이즈를 그대로 감수해야 했습니다.

[그림: 노이즈가 많은 센서 데이터를 표시하는 그래프](https://grafana.com/media/docs/grafana/transformations/noisy-sensor-data.png)

*노이즈가 많은 데이터는 데이터의 전반적인 추세를 가릴 수 있습니다.*

**Add field from calculation** 변환에서 **Window functions** 모드를 선택하고 계산으로 **Mean**을 사용하면, Grafana가 선택한 필드의 이동 평균이 담긴 필드를 추가합니다.

[그림: 노이즈가 많은 데이터의 이동 평균을 표시하는 그래프](https://grafana.com/media/docs/grafana/transformations/noisy-sensor-data-moving-average.png)

*데이터의 이동 평균을 계산하면 무슨 일이 일어나고 있는지 더 쉽게 파악할 수 있습니다.*

메트릭의 변동성을 분석해야 하는 경우 **Window functions** 모드는 이동 분산과 이동 표준 편차 계산도 지원합니다.

[문서](../../visualizations/panels-visualizations/query-transform-data/transform-data/index.md#add-field-from-calculation)

#### 추세선\*

데이터의 추세를 시각화하는 데 도움이 되도록 몇 가지 기본적인 통계 분석 기능도 추가합니다. **Regression analysis** 변환은 데이터에 수학 함수를 적합시키고 이를 별도의 데이터 프레임에 예측 데이터 포인트로 표시합니다.

[그림: 추세선이 있는 그래프](https://grafana.com/media/docs/grafana/transformations/trendlines.png)

*선형 및 다항 회귀 추세선*

이 변환은 현재 선형 회귀와 5차까지의 다항 회귀를 지원합니다.

### 캔버스 시각화의 이동 및 확대/축소 지원

_Grafana의 모든 에디션에서 공개 프리뷰로 제공_

이제 캔버스 시각화에서 화면 이동과 확대/축소를 지원합니다. 이를 통해 더 복잡한 디자인을 만들고 탐색할 수 있습니다.

이 기능을 활성화하려면 먼저 `canvasPanelPanZoom` [기능 토글](../../setup-grafana/configure-grafana/feature-toggles/index.md)을 활성화해야 합니다.

[동영상](https://www.youtube.com/watch?v=CF-HFkcytRA)

[문서](../../visualizations/panels-visualizations/visualizations/canvas/index.md)

### 시각화의 개선된 툴팁\*

_Grafana의 모든 에디션에서 공개 프리뷰로 제공_

표준화 이니셔티브의 일환으로 향상된 툴팁을 도입하여, 패널 전반에서 일관된 사용자 경험을 제공하도록 툴팁 아키텍처를 통합했습니다. 색상 표시기, 시간 표시의 통일성, 긴 레이블에 대한 지원 개선 같은 기능을 갖춘 이 툴팁은 겉모습만 바꾼 재디자인을 넘어, 데이터 시각화 경험을 높이는 근본적인 변화를 제공합니다. 앞으로의 업데이트도 기대해 주세요!

새 툴팁을 사용해 보려면 `newVizTooltips` [기능 토글](../../setup-grafana/configure-grafana/feature-toggles/index.md)을 활성화하세요. 향상된 툴팁은 다음 시각화에 구현되었습니다.

- 시계열
- 트렌드
- 히트맵
- 상태 기록
- 캔들스틱
- 상태 타임라인
- XY 차트
- 그 밖의 시각화도 곧 제공됩니다!

!!! note

    이 프로젝트는 진행 중이므로 대시보드 공유 커서와 어노테이션 기능은 아직 완전히 지원되지 않습니다.

[동영상](https://www.youtube.com/watch?v=0Rp6FYfHu6Q)

### 시계열 및 상태 타임라인 시각화에 열거형 값 표시하기\*

_Grafana의 모든 에디션에서 정식 출시_

이제 시계열 및 상태 타임라인 시각화에 열거형(enum) 값을 표시할 수 있습니다. 이 기능은 서비스의 상태나 장치의 상태 같은 시스템의 상태를 시각화하려는 경우에 유용합니다. 예를 들어 이 기능을 사용하여 서비스의 상태를 `ON`, `STANDBY`, `OFF`로 시각화할 수 있습니다. 열거형 값을 표시하려면 [필드 변환(convert field) 변환을 사용](../../visualizations/panels-visualizations/query-transform-data/transform-data/index.md#convert-field-type)하면 됩니다.

[동영상](https://www.youtube.com/watch?v=FG0hBFfgpps)

### 통계 시각화에서 백분율 변화 보기

_Grafana의 모든 에디션에서 정식 출시_

이제 통계 시각화에서 백분율 변화를 볼 수 있습니다. 시간에 따라 메트릭이 어떻게 변하는지 보여 주므로 데이터를 더 쉽게 이해할 수 있습니다.

[동영상](https://www.youtube.com/watch?v=mB9FU0myZo8)

[문서](../../visualizations/panels-visualizations/visualizations/stat/index.md#show-percent-change)

#### 어노테이션에 데이터 변환 적용하기

_Grafana의 모든 에디션에서 정식 출시_

이제 어노테이션 데이터에 데이터 변환을 적용할 수 있습니다. 예를 들어 이제 이그젬플러 데이터가 툴팁에 표시되는 방식을 설정할 수 있습니다.

[동영상](https://grafana.com/media/docs/grafana/screen-recording-10-3-data-transformations-annotation-support.mp4)

### 새로운 변환 UI 경험과 문서 개선

_Grafana의 모든 에디션에서 정식 출시_

변환 사용자 인터페이스를 개편하여 더 깔끔하고 사용하기 쉬우며, 데이터의 변환 옵션을 시각화하고 선택하고 이해하기에 전반적으로 더 좋게 만들었습니다.

#### 개선된 UI\*

이전에는 Merge, Sort, JoinByLabels 등과 같은 텍스트 이름으로만 표시되는 드롭다운 메뉴를 통해 변환을 적용했습니다. 이제 훨씬 더 사용하기 쉬운 인터페이스를 도입했습니다. 편리한 드로어를 통해 모든 변환 옵션에 원활하게 접근할 수 있으며, 각 옵션에는 시각적/그래픽 표현과 간단한 설명이 함께 제공됩니다. 이러한 개선은 사용자가 데이터 변환 선택지를 더 잘 이해할 수 있도록 설계되었습니다.

[그림: 변환 UI 드로어](https://grafana.com/media/docs/grafana/transformations/transformations_ui_drawer_selector.png)

*새로운 변환 UI 드로어*

#### 앱 내 문서

문서를 핵심 Grafana 애플리케이션에 직접 통합하여 사용자 경험도 간소화했습니다. 변환 문서를 보기 위해 별도의 브라우저 페이지로 이동하던 시절은 지났습니다. 이제 사용자는 앱 인터페이스 안에서 편리하게 문서를 볼 수 있어, 다양한 기능을 더 매끄럽고 효율적으로 이해하고 활용할 수 있습니다. 이 개선은 시간을 절약하고 사용자 편의성을 높여 유용한 정보를 언제든 손쉽게 이용할 수 있게 하는 것을 목표로 합니다.

[그림: 내부에서 볼 수 있는 변환 문서](https://grafana.com/media/docs/grafana/transformations/transformations_internal_documentation.png)

*이제 변환 문서를 Grafana 앱 자체 안에서 볼 수 있습니다.*

### 시간 범위 복사 및 붙여넣기

_Grafana의 모든 에디션에서 정식 출시_

이제 시간 범위 선택기에서 시간 범위를 복사하고 붙여넣을 수 있습니다. 예를 들어 **Explore**에서 시간 범위를 복사하여 **Dashboards**에 붙여넣거나 그 반대로 할 수 있습니다. 새로운 키보드 단축키 `t+c`와 `t+v`를 사용하여 시간 범위를 각각 복사하고 붙여넣을 수도 있습니다.

## 프로파일

### 트레이스에서 프로파일로\*

_Grafana의 모든 에디션에서 실험적 기능으로 제공_

Trace to profiles를 사용하면 트레이스와 프로파일을 연결하는 기능이 추가되어, 서로 다른 신호의 상관관계를 파악하는 Grafana의 기능을 활용할 수 있습니다.

**Trace to profiles**를 사용하면 Grafana Pyroscope 데이터 소스를 트레이싱 데이터에 연결할 수 있습니다. 이 연결을 설정하면 트레이스 스팬에서 프로파일 데이터로 쿼리를 실행할 수 있습니다.

Trace to profiles 기능을 설정하는 방법은 두 가지입니다.

- 기본 쿼리가 있는 간소화된 설정을 사용합니다. 또는
- 템플릿 언어를 사용하여 트레이스나 스팬의 변수를 보간할 수 있는 사용자 지정 쿼리를 설정합니다.

[그림: Trace to profiles 스크린샷](https://grafana.com/static/img/docs/tempo/profiles/tempo-trace-to-profile.png)

**Trace to profiles**를 사용해 보려면 'traceToProfiles' 기능 토글을 활성화하세요.

**Embedded Flame Graph** 기능도 사용해 보려면 'tracesEmbeddedFlameGraph' 기능 토글을 활성화하세요.

참고: 특정 스팬에 대한 프로파일이 있는지 판단하고 스팬 세부 정보에 'Profiles for this span' 버튼이나 내장된 플레임 그래프를 렌더링하려면, 스팬 태그에 'pyroscope.profile.id' 키-값 쌍이 있어야 합니다.

[동영상](https://www.youtube.com/watch?v=AG8VzfFMLxo)

[문서](../../datasources/tempo/configure-tempo-data-source/index.md#trace-to-profiles)

### FlameGraph: 그래프에서 유사한 항목 접기\*

_Grafana의 모든 에디션에서 실험적 기능으로 제공_

프로파일 스택에는 유사한 항목이 반복되는 수준이 많이 포함될 때가 있습니다. 예를 들어 보통은 관심 대상이 아니지만 화면 공간을 많이 차지하는 프레임워크 코드의 긴 스택이 그렇습니다. 이 기능을 사용하면 유사한 항목을 모두 렌더링하는 대신 하나만 렌더링하고, 접힌 항목을 필요할 때 펼칠 수 있습니다.

사용해 보려면 ‘traceToProfiles’ 기능 토글을 활성화하세요. Grafana Cloud 스택에서 활성화하려면 Grafana 지원팀에 문의하세요.

[동영상](https://www.youtube.com/watch?v=Y1c32Cf5nSE)

## 경보

### 경보 인사이트\*

_Grafana의 모든 에디션에서 정식 출시_

경보 인사이트를 사용하여 경보 데이터를 모니터링하고, 조직의 경보 관리 성과에 대한 주요 추세를 발견하고, 문제가 발생하는 이유의 패턴을 찾으세요.

### 경보 리소스를 Terraform으로 내보내기

_Grafana의 모든 에디션에서 정식 출시_

경보 규칙, 수신 지점, 알림 정책 같은 경보 리소스를 Terraform 리소스로 내보냅니다. 경보 규칙의 새로운 “Modify export” 모드를 사용하면 프로비저닝된 경보 규칙을 편집하고 수정된 버전을 내보낼 수 있습니다.

### 수신 지점 목록 보기 재디자인

_Grafana의 모든 에디션에서 정식 출시_

수신 지점 목록 보기를 재디자인하고 Contact Points와 Notification Templates의 두 탭으로 나누어, 모든 수신 지점 정보를 한눈에 더 쉽게 볼 수 있게 했습니다. 이제 수신 지점과 통합의 이름과 유형을 검색하고, 각 수신 지점이 몇 개의 알림 정책에서 사용되고 있는지 확인하고, 연결된 알림 정책으로 바로 이동할 수 있습니다.

[동영상](https://www.youtube.com/watch?v=_eOhSmbYK8Q)

### 패널에서 경보 만들기\*

_Grafana의 모든 에디션에서 정식 출시_

대시보드 패널에서 경보를 만듭니다. 패널 쿼리를 재사용하고 이를 기반으로 경보를 만들 수 있습니다.

### Opsgenie 경보 수신 지점에 응답자 추가 지원\*

_Grafana의 모든 에디션에서 정식 출시_

Opsgenie 수신 지점이 확장되어 사용자가 통합의 응답자 정보를 선택적으로 입력할 수 있습니다. 응답자는 에스컬레이션 정책과 라우팅 규칙에 따라 경보를 누구에게 알려야 하는지 Opsgenie에 알려 줍니다.

### 경보의 복구 임계값

_Grafana의 모든 에디션에서 정식 출시_

플래핑 경보의 노이즈를 줄이기 위해 경보 임계값과 다른 복구 임계값을 설정할 수 있습니다.

플래핑 경보는 메트릭이 경보 임계값 조건 부근에서 오르내릴 때 발생하며, 상태가 자주 변경되어 너무 많은 알림이 생성될 수 있습니다.

## 로그

### 로그 테이블 UI

_Grafana의 모든 에디션에서 공개 프리뷰로 제공_

테이블 뷰는 loki의 line_format 같은 데이터 소스별 쿼리 언어 형식 지정 옵션 대신, 가리키고 클릭하는 UI로 쉽게 사용할 수 있도록 만들어졌습니다.

테이블을 설정하고 Explore URL을 통해, 또는 대시보드 패널에 테이블을 추가하여 팀 구성원과 공유할 수 있습니다.

[동영상](https://www.youtube.com/watch?v=OAZeqqNpEjc)

## 데이터 소스

### 데이터 소스 Admin 권한\*

_Grafana Enterprise와 Grafana Cloud에서 정식 출시_

이제 `Query` 및 `Edit` 접근 권한 외에도 사용자, 팀 또는 기본 역할에 데이터 소스에 대한 `Admin` 접근 권한을 부여할 수 있습니다. 데이터 소스에 대한 `Admin` 접근 권한이 있는 사용자는 데이터 소스에 대한 권한을 부여하고 취소할 수 있으며, 데이터 소스의 쿼리 캐싱 설정도 관리할 수 있습니다. 사용자는 자신이 만든 데이터 소스에 대한 `Admin` 접근 권한을 자동으로 부여받습니다.

### Redshift와 Athena: 비동기 쿼리 캐싱

_Grafana Enterprise, Grafana Cloud Advanced 및 Cloud Pro에서 정식 출시_

Athena 및 Redshift 데이터 소스 플러그인의 비동기 쿼리에 대한 쿼리 캐싱을 소개합니다. 이전에 Athena 및 Redshift 플러그인에 비동기 쿼리를 도입했으며, 이 기능은 이러한 쿼리의 캐싱 지원을 추가합니다. 이를 사용하려면 캐싱하려는 Athena 또는 Redshift 데이터 소스에 쿼리 캐싱이 활성화되어 있어야 합니다. 이 기능은 이전에는 기능 토글을 통해 제공되었으며, 이제 정식 출시되고 기본적으로 활성화됩니다.

!!! note

    이 기능을 사용하려면 `useCachingService` 기능 토글도 활성화해야 합니다.

### Loki 데이터 소스 개선: "or" 필터 구문, 레이블 유형별 필터링, 레이블별 파생 필드

_Grafana의 모든 에디션에서 정식 출시_

Loki 데이터 소스의 여러 개선 사항을 소개합니다.

[동영상](https://www.youtube.com/watch?v=ievPSzmCrAk)

#### 줄 필터 "or" 구문\*

Loki의 줄 필터 구문은 로그 줄에서 특정 부분 문자열을 찾는 데 매우 유용합니다. 하지만 서로 다른 여러 부분 문자열을 찾으려는 경우 정규식 `=~` 연산자를 사용하는 것은 번거로웠습니다. 이번 변경으로 기존 필터 연산자에 여러 문자열을 연결할 수 있습니다.

예:

```
{app="foo"} |= "foo" or "bar" != "baz" or "qux"
```

#### 레이블 유형에 따른 필터링\*

Grafana 사용자는 로그 세부 정보의 작업 버튼을 사용하여 특정 레이블을 필터링할 수 있습니다. 이전에는 레이블의 유형과 관계없이 항상 LabelFilter 표현식으로 추가되었습니다. 이제 필터링된 레이블은 인덱싱된 레이블이면 스트림 선택자에 추가되고, 파싱된 레이블이거나 구조화된 메타데이터의 일부이면 LabelFilter 표현식으로 추가됩니다.

#### 레이블 기반 파생 필드\*

파생 필드 또는 데이터 링크는 로그 줄을 기반으로 상관관계를 추가하는 개념입니다. 이전에는 로그 줄의 정규식을 기반으로만 파생 필드를 추가할 수 있었고 레이블을 기반으로 추가할 수는 없었습니다. 이번 변경으로 로그 줄의 정규식을 기반으로 하거나 레이블, 파싱된 레이블 또는 구조화된 메타데이터를 기반으로 파생 필드를 추가할 수 있습니다.

다음 예는 정규식을 기반으로 파생 필드 `traceID regex`를 추가하고, `app` 레이블을 기반으로 또 다른 필드 `app label`을 추가합니다.

[그림: 정규식과 app 레이블을 기반으로 추가된 파생 필드](https://grafana.com/media/docs/grafana/2024-01-05_loki-derived-fields.png)

### InfluxDB 네이티브 SQL 지원

_Grafana의 모든 에디션에서 정식 출시_

InfluxDB는 4월에 [새 버전 3.0](https://www.influxdata.com/blog/introducing-influxdb-3-0/)을 도입했습니다. 이 새 버전에서 InfluxDB는 [Flux를 유지 관리 모드](https://www.influxdata.com/blog/the-plan-for-influxdb-3-0-open-source/#heading4)로 전환했습니다. 대신 새 버전에는 새로운 쿼리 언어인 [네이티브 SQL](https://www.influxdata.com/products/sql/)이 있습니다. v10.3.0부터 Grafana는 InfluxDB의 SQL 쿼리 언어를 기본적으로 지원합니다.

InfluxDB Cloud 계정을 설정하고 쿼리 언어로 "SQL"을 선택하여 Grafana에서 InfluxDB 데이터 소스를 만들기만 하면 됩니다.

[동영상](https://www.youtube.com/watch?v=jGclGsv5PBA)

## 인증과 권한 부여

### Grafana 익명 접근\*

_Grafana Open Source와 Enterprise에서 정식 출시_

익명 인증을 활성화한 사용자가 Grafana 인스턴스에 연결된 익명 장치를 모니터링해야 할 필요가 있음을 확인했습니다. 이 기능은 익명 사용에 대한 제어와 투명성을 강화하기 위한 지속적인 노력의 일환입니다.

이제 익명 접근을 통해 오픈 소스 및 Enterprise 자체 관리 환경의 사용자를 포함한 사용자가 자신의 익명 접근을 보고 모니터링할 수 있습니다. 또한 장치 제한을 설정하여 인스턴스에 연결할 수 있는 익명 장치 수를 특정 값으로 지정할 수 있습니다.

이 제한에 도달하면 기존 장치의 연결이 끊어질 때까지 연결을 시도하는 새 장치의 접근이 거부됩니다.

익명 장치 기능은 Grafana 인스턴스 안의 익명 접근에 대한 관리와 모니터링을 개선합니다.

**익명 장치:**

익명 접근이 활성화된 경우 지난 30일 동안 (로그인하지 않고) Grafana에 접근한 모든 장치는 활성 익명 장치로 간주됩니다. 이제 사용자는 사용자 페이지에서 익명 장치를 볼 수 있으며, 이 기간의 장치 및 사용자 수를 포함한 익명 사용 통계도 볼 수 있습니다.

**Grafana UI:**

- Administration -> Users로 이동하여 익명 장치 탭에 접근합니다.

- Usage & Stats 페이지에 지난 30일 동안의 활성 익명 장치를 표시하는 새 통계가 추가되었습니다.

[동영상](https://www.youtube.com/watch?v=B72X3_9e-ds)

[문서](../../setup-grafana/configure-access/configure-authentication/grafana/index.md)
