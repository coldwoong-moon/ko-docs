<!-- 원문: https://grafana.com/docs/grafana/latest/whatsnew/whats-new-in-v11/whats-new-in-v11-0/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana v11.0의 새로운 기능

Grafana 11.0에 오신 것을 환영합니다! 이번 릴리스에는 몇 가지 주요 개선 사항이 포함되어 있습니다. 가장 주목할 만한 것은 Explore Metrics와 Explore Logs를 사용하여 PromQL이나 LogQL을 전혀 작성하지 않고도 Prometheus 메트릭과 Loki 로그를 탐색할 수 있다는 점입니다. 대시보드의 편집 모드, AI가 생성하는 대시보드 이름과 설명, 하위 폴더의 정식 출시로 대시보드 환경이 그 어느 때보다 좋아졌습니다. 캔버스 및 테이블 시각화의 개선, 새로운 변환, 개편된 경보 규칙 페이지 등도 활용할 수 있습니다.

[동영상](https://www.youtube.com/watch?v=96ZXShRyMB8)

이번 릴리스의 모든 변경 사항에 대한 더 자세한 내용은 [변경 로그](https://github.com/grafana/grafana/blob/main/CHANGELOG.md)를 참고하세요. v11.0으로 업그레이드할 때 권장하는 구체적인 단계는 [업그레이드 가이드](../../upgrade-guide/upgrade-v11/upgrade-v11.0/index.md)를 확인하세요.

## 호환성을 깨는 변경 사항

Grafana v11.0에서는 더 확신을 가지고 업그레이드할 수 있도록 [호환성을 깨는 변경 사항](https://archive.grafana.com/docs/grafana/v11.0/breaking-changes/breaking-changes-v11-0/) 목록도 제공합니다. 이에 대한 정보와 진행 방법에 대한 안내는 [Grafana v11.0의 호환성을 깨는 변경 사항](https://archive.grafana.com/docs/grafana/v11.0/breaking-changes/breaking-changes-v11-0/)을 참고하세요.

## Explore Metrics와 Explore Logs

### Explore Metrics

_모든 Grafana 에디션에서 공개 프리뷰_

Explore Metrics는 Prometheus 호환 메트릭을 쿼리 없이 탐색하는 환경입니다. 검색하거나 필터링하여 메트릭을 찾으세요. 몇 번의 클릭만으로 관련 메트릭을 빠르게 찾을 수 있습니다. PromQL을 배울 필요가 없습니다! Explore Metrics를 사용하면 다음을 수행할 수 있습니다.

- 레이블을 기준으로 메트릭을 쉽게 여러 각도로 나누어 보고 이상 징후를 바로 확인할 수 있습니다
- 시각화를 직접 만들지 않고도 메트릭 유형(예: 게이지와 카운터)에 따라 메트릭에 알맞은 시각화를 볼 수 있습니다
- 현재 메트릭과 관련된 다른 메트릭을 드러냅니다
- “서랍에서 탐색” - 대시보드 위에 더 많은 콘텐츠가 담긴 서랍을 펼치므로 보던 위치를 잃지 않습니다
- 메트릭과 필터를 탐색할 때 사용자가 거친 단계의 기록을 봅니다
- 로그나 트레이스 같은 다른 관련 텔레메트리로 쉽게 전환합니다

… 이 모든 것을 쿼리를 전혀 작성하지 않고 할 수 있습니다!

자세히 알아보려면 [Explore Metrics](https://grafana.com/docs/grafana/latest/explore/explore-metrics/)와 다음 데모 동영상을 참고하세요.

[동영상](https://www.youtube.com/watch?v=JbaPufQs5LY)

### Explore Logs

_Grafana Open Source와 Enterprise에서 실험적 기능_

Explore Logs는 Loki 로그를 쿼리 없이 탐색하는 환경입니다. LogQL이 필요 없습니다! 기본 상호 작용 방식은 Explore Metrics와 비슷하게 로그 볼륨을 기반으로 가리키고 클릭하는 것입니다.

주요 내용은 다음과 같습니다.

- Explore Logs에 처음 들어왔을 때 로그 볼륨과 로그 줄 샘플을 봅니다(더 이상 "빈 화면"이 없습니다!)
- 볼륨과 분포에 초점을 맞추어 추가 레이블과 감지된 필드를 비슷한 방식으로 탐색합니다. 이를 "쿼리"에 추가하면 LogQL 없이도 로그 검색을 구체화할 수 있습니다
    – 로그 줄의 공통 패턴을 확인하여 노이즈를 쉽게 걸러 내거나 이상 징후에 집중합니다
- 고급 사용자는 컨텍스트를 유지하면서 익숙한 Explore로 쉽게 이동할 수 있습니다

Explore Logs는 오픈 소스이며 실험적 기능이므로 사소한 불편이 있을 수 있습니다. 사용해 보고 의견을 알려 주세요!

## 대시보드와 시각화

### Scenes 기반 대시보드

_모든 Grafana 에디션에서 공개 프리뷰로 사용 가능_

지난 몇 달 동안 **Dashboards** 아키텍처를 대대적으로 업데이트하고 Scenes 라이브러리로 마이그레이션했습니다. 이 마이그레이션은 더 안정적이고 동적이며 유연한 대시보드를 제공할 뿐 아니라, 우리가 그리는 Grafana 대시보드의 미래를 위한 토대를 마련합니다. 이 작업의 일부로 도입되는 개선 사항 두 가지는 다음과 같습니다.

#### 편집 모드

대시보드를 편집하는 동안 시각적으로 복잡한 옵션 사이를 효율적으로 탐색하기는 어려울 수 있습니다. 편집 모드의 도입으로 대시보드 편집 환경을 더 쉽게 발견하고 사용할 수 있는 방법을 제공하고자 합니다.

#### 템플릿 변수와 시간 선택기의 위치 고정

시간 선택기를 대시보드 캔버스 안으로 옮겼으며, 이제 대시보드를 스크롤할 때 템플릿 변수와 함께 상단에 고정됩니다. 이는 예전부터 [요청이 많았던 기능](https://github.com/grafana/grafana/issues/11166)으로, 드디어 선보일 수 있게 되어 매우 기쁩니다!

#### 알려진 제한 사항

- [변수 의존성 그래프](../../visualizations/dashboards/variables/inspect-variable.md)는 아직 사용할 수 없습니다.
- 편집 뷰에서 일반 패널을 라이브러리 패널로 전환하는 것은 더 이상 가능하지 않습니다.

모든 개선 사항을 더 자세히 알아보고 싶다면 블로그 게시물을 놓치지 마세요.

[동영상](https://www.youtube.com/watch?v=kcKwBhvrsHc)

### 뷰어를 위한 Scenes

_모든 Grafana 에디션에서 정식 출시_

이제 Viewer 역할의 사용자가 대시보드에 접근하면 Scenes 라이브러리가 사용됩니다. 사용자 인터페이스(UI)의 두 가지 작은 변경, 즉 변수 UI가 약간 바뀐 것과 시간 선택기가 대시보드 컨테이너의 일부가 된 것을 제외하면 이러한 사용자는 대시보드에서 차이를 느끼지 못할 것입니다.

다른 역할의 사용자에게는 대시보드가 영향을 받지 않습니다.

이는 앞으로 몇 달에 걸쳐 출시할 더 견고하고 동적인 대시보드 시스템을 향한 첫걸음입니다.

### 하위 폴더

_모든 Grafana 에디션에서 정식 출시_

드디어 하위 폴더가 나왔습니다!

어떤 분들은 더 깔끔하게 정리하기 위해 하위 폴더를 원합니다. 대시보드는 걷잡을 수 없이 늘어나기 쉬운데, 폴더를 중첩된 계층 구조로 구성하면 도움이 됩니다.

또 어떤 분들은 조직의 계층 구조를 반영하여 팀마다 서로 다른 수준의 접근 권한을 갖는 중첩된 권한 계층을 만들기 위해 하위 폴더를 원합니다.

오랫동안 기다려 온 이 기능을 사용자 커뮤니티에 제공하게 되어 매우 기쁩니다! 하위 폴더는 현재 Grafana Cloud 인스턴스에 순차적으로 배포되고 있으며, Grafana 11 릴리스에서 모든 Grafana 사용자에게 정식 출시됩니다.

**간단한 참고 사항**: 하위 폴더를 활성화하는 업그레이드는 특정한 경우 경보에 문제를 일으킬 수 있습니다. 이런 경우는 상당히 드물다고 생각하지만, 만일을 위해 다음을 확인하는 것이 좋습니다.

이전에 이름에 슬래시를 사용하는 폴더를 설정했고, 그 폴더에 경보 규칙이 있으며, 알림 정책이 그 폴더의 이름과 일치하도록 설정되어 있다면 알림이 설정된 수신자 대신 기본 수신자로 전송됩니다.

이를 바로잡으려면 다음 단계를 따르세요.

- 영향을 받는 라우트의 사본을 만듭니다
- 새 사본의 매처를 다시 작성합니다. 예를 들어 원래 매처가 `grafanafolder=folder_with/in_title`이었다면 새 라우트 매처는 `grafana_folder=folder_with/_in_title`이 됩니다
- 매처를 다시 작성한 후에는 이전 라우트를 삭제할 수 있습니다.

파일 프로비저닝을 사용한다면 업그레이드와 라우트 업데이트를 동시에 할 수 있습니다.

[동영상](https://www.youtube.com/watch?v=R9mehA0EssU)

### AI를 사용하여 패널과 대시보드의 제목 및 설명 생성하기

_모든 Grafana 에디션에서 정식 출시_

이제 Grafana 대시보드에서 생성형 AI의 도움을 받을 수 있습니다. 현재 생성형 AI는 **패널 및 대시보드의 제목과 설명**을 생성하는 데 도움을 줄 수 있습니다. 즉, 패널이나 대시보드에 추가한 데이터를 기반으로 제목과 설명을 생성할 수 있습니다. 이는 데이터를 빠르게 시각화하고 싶고 제목이나 설명을 생각해 내는 데 시간을 들이고 싶지 않을 때 유용합니다.

Grafana의 LLM 앱 플러그인을 활성화하고 설정해야 합니다. 자세한 내용은 [Grafana LLM 앱 플러그인 문서](https://grafana.com/docs/grafana-cloud/alerting-and-irm/machine-learning/llm-plugin/)를 참고하세요.

활성화한 후에는 패널과 대시보드의 **Title** 및 **Description** 필드 옆에서, 또는 **Save** 버튼을 누를 때 **✨ Auto generate** 옵션을 찾으세요.

[그림: AI를 사용하여 패널 설명 자동 생성하기](https://grafana.com/media/docs/grafana/dashboards/auto-generate-description-10-2.gif)

[동영상](https://www.youtube.com/watch?v=s61WHREHuYE)

### 캔버스 시각화 개선

_모든 Grafana 에디션에서 정식 출시_

캔버스 시각화를 여러 가지로 개선했습니다.

#### 향상된 순서도 기능

이번 릴리스에서는 요청이 많았던 순서도 기능을 포함하도록 캔버스 시각화를 업데이트했습니다. 개선 사항은 다음과 같습니다.

- 널리 사용되는 요소인 구름, 평행사변형, 삼각형을 추가했습니다.
- 연결선이 더 이상 직선일 필요가 없도록 중간점 컨트롤을 추가했습니다.
- 점선은 물론 모서리 반경과 방향 제어를 포함한 더 많은 연결선 스타일을 추가했습니다.
- 연결선의 가로 및 세로 맞춤을 지원합니다.
- 요소의 둥근 모서리 스타일을 추가했습니다.
- 캔버스에서 요소를 회전할 수 있습니다.

#### 범용 데이터 링크 지원

데이터와 연결된 거의 모든 요소 또는 요소 속성에 데이터 링크를 추가할 수 있도록 업데이트했습니다. 이전에는 텍스트 요소나 `TextConfig` 객체를 사용하는 요소에만 데이터 링크를 추가할 수 있었습니다. 이번 업데이트로 그 제한이 사라졌습니다.

!!! note

    이 업데이트는 드론 요소와 버튼 요소에는 적용되지 않습니다.

[동영상](https://www.youtube.com/watch?v=0iO2gqv0XNA)

[문서](../../visualizations/panels-visualizations/visualizations/canvas/index.md)

### 캔버스 시각화의 무한 이동

_모든 Grafana 에디션에서 공개 프리뷰로 사용 가능_

새로 추가된 **Infinite panning** 편집기 옵션을 사용하면 이제 매우 큰 캔버스를 보고 탐색할 수 있습니다. 이 옵션은 **Pan and zoom** 스위치가 활성화되어 있을 때 표시됩니다.

이 기능을 사용해 보려면 먼저 `canvasPanelPanZoom` 기능 토글을 활성화해야 합니다.

[문서](../../visualizations/panels-visualizations/visualizations/canvas/index.md)

### 조건부 서식을 사용한 테이블 행 색상 지정

_모든 Grafana 에디션에서 정식 출시_

Grafana 11에서는 테이블 시각화의 **Colored background** 셀 유형을 사용하여 테이블의 행 전체에 색을 지정하는 기능이 추가되었습니다. 테이블의 필드가 이 셀 유형을 사용하도록 설정하면 셀의 색을 행 전체에 적용하는 옵션을 사용할 수 있게 됩니다.

[그림: 색이 지정된 행 배경](https://grafana.com/static/img/docs/tables/colored-rows.png)

이 기능은 상태 필드를 색에 매핑하거나(예: `info`, `debug`, `warning`) 임계값에 따라 행에 색을 지정하는 등 매우 다양한 사용 사례에 유용합니다. 이는 테이블 서식 지정을 더 매끄럽게 만들기 위한 첫 단계 중 하나이며, 테이블 시각화를 사용하여 데이터를 빠르게 훑어볼 수 있게 해 줍니다.

자세히 알아보려면 [Colored background 셀 유형 문서](../../visualizations/panels-visualizations/visualizations/table/index.md#color-background-gradient-or-solid)를 참고하세요.

[동영상](https://www.youtube.com/watch?v=PLfADTtCnmg)

### Config from query 변환에서 임계값 색 설정하기

_모든 Grafana 에디션에서 정식 출시_

이제 **Config from query results** 변환기를 사용할 때 개별 임계값에 특정한 색을 지정할 수 있습니다. 이전에는 임계값을 여러 개 추가하면 모두 기본값인 같은 색, 즉 빨간색으로 설정되었습니다. 이 기능이 추가되어 각 임계값에 서로 다른 색을 유연하게 할당할 수 있습니다.

이 기능은 사용자가 흔히 지적한 불편을 해결합니다. 임계값 색을 사용자 지정할 수 있게 되면서 데이터 표현을 더 세밀하게 제어할 수 있으며, 다양한 데이터 세트에서 더 통찰력 있고 효과적인 분석을 할 수 있습니다.

### Filter by value 변환에 부분 문자열 매처 추가

_Grafana Cloud와 Open Source에서 정식 출시_

**Filter data by values** 변환의 이번 업데이트는 두 가지 새로운 매처인 **Contains substring**과 **Does not contain substring**을 통해 필드 값의 부분 문자열 일치를 지원하여 데이터 필터링을 간소화합니다. **Filter data by values** 변환에 내장된 부분 문자열 매처를 사용하면 대규모 데이터 세트를 효율적으로 필터링하여 관련 정보를 빠르고 정확하게 표시할 수 있습니다. 키워드, 제품 이름, 사용자 ID 중 무엇을 검색하든 이 기능은 과정을 간소화하여 정확한 데이터 출력을 보장하면서 시간과 노력을 절약해 줍니다.

**Filter data by values** 변환에서 조건을 추가하고, 필드를 선택하고, 매처를 선택한 다음, 일치시킬 문자열을 입력하기만 하면 됩니다.

이 업데이트는 앞으로 몇 주에 걸쳐 고객에게 순차적으로 배포됩니다.

[동영상](https://grafana.com/media/docs/grafana/substring-matcher.mp4)

## 보고

### PDF 내보내기 개선

_Grafana Cloud와 Enterprise에서 공개 프리뷰로 사용 가능_

PDF 내보내기 기능의 성능이 크게 개선되었습니다.

PDF가 생성되거나 보고서가 전송되기를 기다리는 데 지치셨나요? 대규모 대시보드에서 더 빠르게 동작하도록 대시보드를 PDF로 변환하는 기능을 대대적으로 업데이트하고 있습니다. 생성 시간은 더 이상 대시보드의 패널 수에 비례하지 않습니다. 예를 들어 약 200개의 패널이 있는 SLO 대시보드는 생성하는 데 7분 넘게 걸리던 것이 단 11초로 줄었습니다.

이 업데이트는 접힌 행 안에서 반복되는 패널을 렌더링하는 것과 같이, 변수에 따라 반복되도록 설정된 패널이나 행이 있는 보고서를 렌더링하는 것과 관련된 모든 [주의 사항](../../visualizations/dashboards/create-reports/index.md#caveats)도 해결합니다.

이 업데이트를 사용해 보려면 `newPDFRendering` [기능 토글](../../setup-grafana/configure-grafana/feature-toggles/index.md)을 활성화하세요.

[동영상](https://www.youtube.com/watch?v=ypk1usnE7D8)

## Alerting

### Grafana 관리형 경보의 Keep Last State

_모든 Grafana 에디션에서 정식 출시_

Grafana 관리형 경보 규칙에 "Keep Last State"를 (다시) 도입합니다.

이제 경보 규칙이 "No Data" 또는 "Error" 결과를 생성할 때 그 규칙의 마지막 평가 상태를 유지하도록 선택할 수 있습니다. 규칙을 편집할 때 데이터 없음 또는 오류 처리에서 "Keep Last State" 옵션을 선택하기만 하면 됩니다. 자세한 내용은 경보 규칙의 상태(state)와 건강 상태(health)에 대한 Alerting 문서를 참고하세요.[](../../alerting/fundamentals/alert-rule-evaluation/nodata-and-error-states.md#state-and-health-of-alert-rules)

### 경보 상세 뷰 재설계

_모든 Grafana 에디션에서 정식 출시_

새로운 경보 규칙 상세 뷰는 상단에 유용한 메타데이터가 있는 새로운 모습을 갖추었습니다. 네임스페이스와 그룹은 이동 경로 탐색에 표시됩니다. 이는 대화형이며 네임스페이스나 그룹으로 규칙을 필터링하는 데 사용할 수 있습니다. 경보 상세 내용의 나머지는 다음과 같은 탭으로 나뉩니다.

**Query and conditions**

경보 규칙에 사용되는 쿼리의 세부 정보를 표현식과 표현식 파이프라인 각 단계의 중간 값까지 포함하여 봅니다. 범위 쿼리와 시계열 형태의 데이터 프레임을 반환하는 데이터 소스에는 그래프 뷰가 포함됩니다.

**Instances**

다차원 경보 규칙의 각 경보 인스턴스와 그 상태, 레이블, 기타 다양한 메타데이터를 탐색합니다.

**History**

경보 규칙의 기록된 이력을 탐색합니다.

**Details**

경보 규칙 메타데이터를 사용하여 디버깅하거나 감사하고 경보 규칙 어노테이션을 봅니다.

[그림: 경보 규칙의 세부 정보를 보여 주는 이미지](https://grafana.com/media/docs/alerting/alert-detail-view.png)

### 경보 규칙 프로비저닝 API의 RBAC

_모든 Grafana 에디션에서 정식 출시_

Alerting 프로비저닝 HTTP API가 역할 기반 접근 제어(RBAC)를 적용하도록 업데이트되었습니다.

- Grafana OSS에서는 이제 **Editor** 역할의 사용자가 API를 사용할 수 있습니다.
- Grafana Enterprise와 Grafana Cloud에서는 **Rules Writer** 및 **Set Provisioning status** 역할의 사용자가 API에 접근할 수 있으며, 특정 데이터 소스를 사용하는 경보 규칙으로 접근을 제한할 수 있습니다.
- 프로비저닝과 관련된 다른 역할, 예를 들어 **Access to alert rules** 프로비저닝 API는 여전히 작동합니다.

## 데이터 소스

### 이전 Tempo Search와 Tempo의 Loki Search 제거

_모든 Grafana 에디션에서 정식 출시_

#### 이전 Tempo Search 탭 제거

Grafana v10.1에서 TraceQL 기반의 Tempo 검색 편집기(검색 탭)를 추가했습니다. 또한 TraceQL 기반이 아닌 이전 편집기 대신 이 새로운 편집기를 사용할 것을 권장했습니다.

TraceQL 기반이 아닌 이전 편집기는 제거되었습니다. 이전 편집기를 사용하는 기존 쿼리는 모두 새로운 TraceQL 기반 편집기로 자동 마이그레이션됩니다.

새로운 TraceQL 기반 편집기는 정적 필터, 더 나은 입력/선택 유효성 검사, TraceQL 탭으로 쿼리 복사, 쿼리 미리보기, 전용 상태 필터, aggregate by(메트릭 요약) 쿼리 실행 기능을 통해 쿼리를 훨씬 쉽게 만들 수 있게 해 줍니다.

자세히 알아보려면 [트레이싱 데이터 쿼리하기](../../datasources/tempo/query-editor/index.md)를 참고하세요.

#### Tempo의 Loki Search 탭 제거

Loki Search 탭은 Tempo에서 트레이스를 네이티브로 쿼리할 수 있기 전부터 있었습니다.
이 검색은 TraceQL 기반 편집기(Search 탭)나 TraceQL 탭 자체에 비해 적은 수의 사용자가 사용합니다.

특정 트레이스나 서비스에 어떤 로그가 연결되어 있는지 보고 싶다면 [Trace to logs 기능](../../datasources/tempo/configure-tempo-data-source/index.md#trace-to-logs)을 사용할 수 있습니다. 이 기능은 사용자 지정 링크를 만들고 필요한 경우 적절한 시간 범위를 설정하는 쉬운 방법을 제공합니다.

### MSSQL: Windows Active Directory(Kerberos) 인증

_Grafana Open Source와 Enterprise에서 정식 출시_

이제 Windows Active Directory(또는 Kerberos)를 사용하여 Grafana에서 MSSQL 서버에 인증할 수 있습니다.

Windows Active Directory를 사용하여 Grafana에서 MSSQL 인스턴스에 인증하는 주요 방법은 네 가지입니다.

1. Windows Active Directory 사용자 이름과 비밀번호를 사용합니다
1. 유효한 [keytab 파일](https://web.mit.edu/kerberos/krb5-1.12/doc/basic/keytab_def.html)의 경로를 지정합니다.
1. 최신 [자격 증명 캐시](https://web.mit.edu/kerberos/krb5-1.12/doc/basic/ccache_def.html)의 경로를 지정합니다.
1. 여러 자격 증명 캐시와 각각의 사용자 및 데이터베이스에 대한 정보가 담긴 JSON 문서의 경로를 지정합니다.

시작하려면 [MSSQL 시작하기 문서](../../fundamentals/getting-started/first-dashboards/get-started-grafana-ms-sql-server.md#windows-active-directory-kerberos)를 참고하세요.

## 인증과 권한 부여

### 새로운 강력한 비밀번호 정책

_Grafana Open Source와 Enterprise에서 공개 프리뷰로 사용 가능_

Grafana에 내장된 기본 권한 부여를 ID 공급자로 사용하여 사용자를 관리한다면 새로운 강력한 비밀번호 정책 기능을 활성화하는 것을 고려하세요.

Grafana v11.0부터 기준이 정해져 있는 강력한 비밀번호 정책 기능을 활성화할 수 있습니다. 이 설정 옵션은 모든 비밀번호 변경이 강력한 비밀번호 정책을 준수하는지 검증합니다.

Grafana의 강력한 비밀번호 정책에 대해 자세히 알아보려면 [문서](../../setup-grafana/configure-access/configure-authentication/grafana/index.md#strong-password-policy)를 참고하세요.

### Grafana Enterprise에서 익명 사용자에게 요금 부과

_Grafana Enterprise에서 정식 출시_

Grafana 11에서 익명 접근 기능의 라이선스가 변경됨을 알려 드립니다. 이미 알고 계시겠지만 익명 접근은 사용자가 로그인 자격 증명 없이 Grafana에 접근할 수 있게 해 줍니다. 익명 접근은 대시보드를 공유하기 위한 Grafana의 초기 기능이었습니다. 그러나 최근에는 더 안전한 방식으로 대시보드를 공유할 수 있는 [공개 대시보드](../../visualizations/dashboards/share-dashboards-panels/shared-dashboards.md)를 도입했습니다. 또한 익명 접근이 의도치 않게 사용자 라이선스 문제로 이어진다는 점도 확인했습니다. 신중히 검토한 끝에 Grafana 11부터 익명 접근을 계속 사용하는 경우 요금을 부과하기로 결정했습니다.

**영향을 받는 Grafana 버전**

[익명 인증](../../setup-grafana/configure-access/configure-authentication/grafana/index.md#anonymous-authentication)은 Grafana Cloud에서 기본적으로 비활성화되어 있습니다. 이 라이선스 변경은 Grafana Enterprise(자체 관리형) 에디션에만 영향을 줍니다. Grafana Enterprise에서는 익명 사용자가 활성 사용자로 과금됩니다.

[문서](../../setup-grafana/configure-access/configure-authentication/grafana/index.md#anonymous-devices)
