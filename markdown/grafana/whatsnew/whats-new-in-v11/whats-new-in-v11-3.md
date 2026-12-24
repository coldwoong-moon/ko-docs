<!-- 원문: https://grafana.com/docs/grafana/latest/whatsnew/whats-new-in-v11/whats-new-in-v11-3/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana v11.3의 새로운 기능

Grafana 11.3에 오신 것을 환영합니다! 이제 Scenes 기반 대시보드가 정식 출시되었고 Explore Logs 플러그인이 기본으로 설치됩니다. 대시보드 환경도 여러 면에서 개선되어, 새로운 **Actions** 옵션으로 모든 캔버스 요소에서 API 호출을 트리거할 수 있고, 변환이 업데이트되어 동적 필드에 계산을 적용할 수 있습니다. 또한 경보 설정 환경을 간소화하고, 관리자가 모든 사용자에게 보낼 수 있는 사용자 지정 가능한 공지 배너를 추가했으며, 일부 기본 권한을 개선했습니다.

[동영상](https://www.youtube.com/watch?v=a0rdRbYPCls)

이번 릴리스의 모든 변경 사항에 대한 더 자세한 내용은 [변경 로그](https://github.com/grafana/grafana/blob/main/CHANGELOG.md)를 참고하세요. v11.3으로 업그레이드할 때 권장하는 구체적인 단계는 [업그레이드 가이드](../../upgrade-guide/upgrade-v11/upgrade-v11.3/index.md)를 확인하세요.

## Scenes 기반 대시보드 정식 출시

_모든 Grafana 에디션에서 정식 출시_

지난 몇 달 동안 **Dashboards** 아키텍처를 대대적으로 업데이트하고 Scenes 라이브러리로 마이그레이션했습니다. 이 마이그레이션은 더 안정적이고 동적이며 유연한 대시보드를 제공할 뿐 아니라, 우리가 그리는 Grafana 대시보드의 미래를 위한 토대를 마련합니다. 이 작업의 일부로 도입되는 개선 사항 네 가지는 다음과 같습니다.

**보기 모드와 편집 모드**

대시보드를 편집하는 동안 시각적으로 복잡한 옵션 사이를 효율적으로 탐색하기는 어려울 수 있습니다. 보기 모드에서는 대시보드 화면이 덜 복잡합니다. 편집 모드에서는 패널 추가와 설정 변경 같은 옵션에 더 쉽게 접근할 수 있습니다.

**스크롤해도 계속 표시되는 템플릿 변수와 시간 범위 선택기**

시간 선택기는 이제 도구 모음이 아니라 대시보드 캔버스에 있으며, 대시보드를 스크롤할 때 템플릿 변수와 함께 상단에 고정됩니다. 이는 [요청이 매우 많았던 기능](https://github.com/grafana/grafana/issues/11166)으로, 선보일 수 있게 되어 매우 기쁩니다!

**Grafana URL의 시간대 매개변수**

새로운 시간대 URL 매개변수 `tz`를 추가했습니다. 이를 통해 선택한 시간대로 대시보드를 공유할 수 있으므로, 받는 사람은 로컬 설정과 관계없이 의도한 시간대로 대시보드를 보게 됩니다.

**키오스크 모드에서 대시보드 컨트롤 표시**

재생 목록을 재생하거나 대시보드를 전체 화면으로 표시할 때 기본적으로 컨트롤을 볼 수 있습니다. 이러한 컨트롤에는 시간 범위 선택기, 새로 고침 버튼, 변수, 어노테이션, 링크가 포함됩니다.

재생 목록을 재생하는 동안 이러한 컨트롤을 숨기고 싶다면 재생 목록을 시작할 때 새로운 설정 옵션을 사용할 수 있습니다. 재생 목록이 실행되는 동안 표시할 컨트롤을 선택할 수 있습니다.

재생 목록 재생 이외의 상황에서 컨트롤을 설정하려면 다음 URL 매개변수를 사용할 수 있습니다.

- `_dash.hideTimePicker`: 시간 및 새로 고침 선택기를 숨깁니다
- `_dash.hideVariables`: 변수 및 어노테이션 컨트롤을 숨깁니다
- `_dash.hideLinks`: 대시보드 링크를 숨깁니다

### 알려진 제한 사항

- [변수 사용 확인](../../visualizations/dashboards/variables/inspect-variable.md)은 아직 사용할 수 없습니다.
- 패널 편집:
    - **Library panels** 탭은 더 이상 사용할 수 없습니다. 패널 메뉴에서 라이브러리 패널을 교체할 수 있습니다.
    - **Overrides** 탭이 패널 옵션에 없습니다(Grafana v11.3.0에서 제공 예정). 재정의는 옵션 목록의 맨 아래에 표시됩니다.
    - 시각화 선택기를 접는 드롭다운 메뉴가 없습니다(Grafana v11.3.0에서 제공 예정).

- 편집 모드가 활성화되어 있으면 Share 버튼이 보이지 않습니다(Grafana v11.3.0에서 제공 예정).

모든 개선 사항을 더 자세히 알아보고 싶다면 블로그 게시물을 놓치지 마세요.

[동영상](https://www.youtube.com/watch?v=kcKwBhvrsHc)

[문서](../../visualizations/dashboards/index.md)

## 추가적인 대시보드 및 시각화 개선

### Cell Inspect에서 테이블 셀 값의 자동 서식 지정

_모든 Grafana 에디션에서 정식 출시_

**Inspect value** 서랍에 **Plain text**와 **Code editor** 탭을 추가하여 테이블 시각화의 값 검사 환경을 개선했습니다.

**Cell inspect value** 스위치가 켜져 있을 때 셀의 검사 아이콘을 클릭하면 서랍이 열립니다. Grafana는 셀의 데이터 유형을 자동으로 감지하려고 시도하고 해당하는 탭이 표시된 상태로 서랍을 엽니다. 물론 탭 사이를 오가며 전환할 수 있습니다.

[그림: Plain text 탭으로 열린 Inspect value 서랍](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-cell-inspect-11.3.png)

[문서](../../visualizations/panels-visualizations/visualizations/table/index.md#cell-value-inspect)

### 캔버스 액션

_모든 Grafana 에디션에서 실험적 기능_

GitHub에서 이슈를 열거나 임의의 API를 호출하는 것과 같은 액션을 캔버스 요소에 추가할 수 있도록 캔버스 시각화를 업데이트했습니다. 이제 **Selected element** 설정에 요소에 액션을 추가할 수 있는 **Data links and actions** 섹션이 포함됩니다. 각 액션은 API 엔드포인트를 호출하도록 설정할 수 있습니다.

액션을 한 번의 클릭으로 트리거하도록 설정할 수도 있습니다. 이 기능을 활성화하려면 **Selected element**의 데이터 링크 및 액션 옵션에 있는 **One-click** 섹션에서 **Action**을 선택하세요. 요소에 액션이 여러 개 있으면 목록의 첫 번째 액션에 원클릭 기능이 적용됩니다.

또한 액션을 끌어다 놓아 툴팁에 표시되는 순서를 제어하는 기능도 추가했습니다.

[동영상](https://grafana.com/media/docs/grafana/panels-visualizations/canvas-actions-11.3.mp4)

이 기능을 사용해 보려면 `vizActions` 기능 토글을 활성화하세요.

### 막대 게이지 시각화의 범례 지원

_모든 Grafana 에디션에서 정식 출시_

막대 게이지 시각화에 범례 지원을 추가했습니다. 이는 범례를 표준화하고 더 많은 패널에서 사용할 수 있게 하려는 노력의 일환입니다. 패널 옵션의 **Legend** 섹션으로 이동하여 범례를 사용자 지정할 수 있습니다. 기본적으로 범례는 비활성화되어 있습니다.

이름은 범례와 중복되므로 각 막대 게이지에서 이름을 숨길 수도 있습니다. 그렇게 하려면 **Name placement** 옵션에서 **Hidden**을 선택하세요.

[그림: 막대 게이지 범례](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-bargauge-legend1-11.3.png)

[문서](../../visualizations/panels-visualizations/visualizations/bar-gauge/index.md#legend-options)

### 주어진 테이블의 모든 숫자 필드에 같은 이항 변환을 한 번에 적용하기

_모든 Grafana 에디션에서 정식 출시_

**Add field from calculation** 변환을 사용하여 이항 연산을 설정할 때(예: 각 열을 특정 값으로 나누기) 새로운 **All number fields** 옵션을 선택할 수 있습니다. 이를 사용하면 여러 숫자 필드에 수학 연산자를 동시에 적용할 수 있습니다. 이 기능은 이름이 동적으로 지정되는 여러 필드를 포함한 데이터의 배율을 조정하거나 오프셋을 적용할 때 특히 유용하며, 필드 이름을 알 수 없는 경우에도 변환을 적용할 수 있게 해 줍니다.

[그림: 모든 숫자 필드에 적용되는 이항 연산 계산](https://grafana.com/media/docs/grafana/transformations/screenshot-grafana-11-3-all-number-fields-binary-operation.png)

[문서](../../visualizations/panels-visualizations/query-transform-data/transform-data/index.md#add-field-from-calculation)

### 시각화 액션

_모든 Grafana 에디션에서 실험적 기능_

이제 여러 시각화에 액션을 추가할 수 있도록 업데이트했습니다. 패널 설정에 **Data links and actions** 섹션이 포함되며, 여기에서 각각 API 엔드포인트를 호출하도록 설정할 수 있는 액션을 추가할 수 있습니다.

또한 액션을 끌어다 놓아 툴팁에 표시되는 순서를 제어하는 기능도 추가했습니다.

[동영상](https://grafana.com/media/docs/grafana/panels-visualizations/visualizations-actions-11.3.mp4)

이 기능은 다음 시각화에 추가되었습니다.

- 막대 차트
- 캔들스틱
- 히트맵
- 상태 타임라인
- 상태 기록
- 시계열
- 추세
- XY 차트

이 기능을 사용해 보려면 `vizActions` 기능 토글을 활성화하세요.

## Explore Logs

### Explore Logs 플러그인 기본 설치

_모든 Grafana 에디션에서 정식 출시_

**Explore Logs**를 사용하면 쿼리를 작성하지 않고도 로그를 시각화하고 탐색하여 문제를 해결할 수 있습니다. 로그 볼륨의 급증을 찾고, 로그를 필터링하고, 문제가 있는 로그 줄을 정확히 찾아내기가 쉽습니다.

**Explore Logs**는 [클라우드에서 정식 출시](https://grafana.com/blog/2024/09/24/queryless-metrics-logs-traces-profiles/#explore-logs)되어 이미 기본으로 설치되어 있으며, Grafana v11.3.0부터는 Open Source 또는 Enterprise 인스턴스에도 자동으로 설치됩니다. 이로써 Explore Logs를 수동으로 설치하지 않고도 **Explore Metrics**와 함께 사용할 수 있습니다.

이는 Grafana 설정의 [`preinstall` 설정 매개변수](https://github.com/grafana/grafana/blob/9ece88d5852dceb90f83271e66902eece24f908f/conf/defaults.ini#L1748)로 설정합니다. Explore Logs에 대한 자세한 내용은 [문서](https://grafana.com/docs/grafana/latest/explore/simplified-exploration/logs/)를 참고하세요.

## 상관관계

### Explore에서 외부 URL로 연결되는 상관관계 추가하기

_모든 Grafana 에디션에서 정식 출시_

상관관계는 Grafana 사용자가 데이터 소스 사이에 링크를 설정할 수 있게 해 주는 기능입니다. 이전에는 생성되는 링크가 한 쿼리에서 다른 쿼리로만 연결되었습니다. 즉, 쿼리 결과로는 다른 쿼리 결과가 있는 두 번째 Explore 창을 여는 링크만 생성할 수 있었습니다.

이 기능을 통해 이제 사용자는 검색 결과를 기반으로 서드파티 웹 기반 소프트웨어에 연결할 수 있습니다. 형식은 변수를 사용하는 Grafana의 표준 형식을 따릅니다.

[동영상](https://www.youtube.com/watch?v=KuVlzjaVc0Y)

[문서](../../administration/correlations/index.md)

## Alerting

### 경보 규칙 생성을 위한 간소화된 쿼리 섹션

_모든 Grafana 에디션에서 정식 출시_

쿼리 및 경보 조건 단계의 간소화된 버전을 사용하여 Grafana 관리형 경보 규칙을 만들 수 있습니다. 기본 옵션은 더 깔끔한 헤더와 단일 쿼리 및 조건으로 규칙 생성을 간소화합니다. 더 복잡한 규칙의 경우 고급 옵션으로 전환하여 여러 쿼리와 표현식을 추가할 수 있습니다.

이 기능은 앞으로 몇 주에 걸쳐 Grafana Cloud에 순차적으로 배포됩니다.

Grafana Enterprise와 OSS:

이 기능을 사용하려면 `alertingQueryAndExpressionsStepMode` 기능 토글을 활성화하세요.

[그림: 단순 모드의 경보 생성 양식을 보여 주는 이미지](https://grafana.com/media/docs/alerting/screenshot-simple-query-form-v11.3.png)

[문서](../../alerting/alerting-rules/create-grafana-managed-rule.md)

### Alerting의 알림을 위한 역할 기반 접근 제어

_Grafana Enterprise와 Grafana Cloud에서 공개 프리뷰로 사용 가능_

역할 기반 접근 제어(RBAC)를 통해 수신 지점, 음소거 시간, 알림 템플릿을 관리합니다. 권한이나 고정 역할을 사용하여 수신 지점, 음소거 시간, 알림 템플릿을 만들고 편집하고 읽을 수 있는 사람을 선택하세요.

음소거 시간과 알림 템플릿의 경우 모든 사용자에게 모든 권한을 부여하거나 아무 권한도 부여하지 않을 수 있습니다. 수신 지점의 경우 개별 수신 지점에 대한 권한을 확장하거나 제한할 수 있습니다.

### Grafana 관리형 경보의 기록 규칙

_모든 Grafana 에디션에서 정식 출시_

Grafana 관리형 경보 규칙을 위한 기록 규칙을 만들어 자주 필요한 표현식이나 계산 비용이 큰 표현식을 미리 계산하고 결과를 새로운 시계열 집합으로 저장할 수 있습니다. 이 새로운 시계열을 쿼리하는 것이 더 빠르며, 대시보드는 새로 고칠 때마다 같은 표현식을 쿼리하므로 특히 그렇습니다. 이전에는 데이터 소스 관리형 경보 규칙에서만 사용할 수 있었습니다.

Grafana OSS와 Enterprise에서는 `grafanaManagedRecordingRules` 기능 플래그를 활성화하면 Grafana 관리형 기록 규칙과 데이터 소스 관리형 기록 규칙을 모두 만들 수 있습니다.

[문서](../../alerting/alerting-rules/create-recording-rules/index.md)

## 데이터 소스

### GitHub 데이터 소스의 GitHub App 인증

_모든 Grafana 에디션에서 정식 출시_

개인 액세스 토큰(PAT)의 대안인 GitHub App을 사용하여 GitHub 데이터 소스를 인증합니다. GitHub App 인증은 더 세분화된 권한을 부여하여 보안을 강화하고 권한이 과도하게 부여될 위험을 줄여 줍니다.

GitHub App 인증 설정에 대한 자세한 방법은 [GitHub 데이터 소스 문서](https://grafana.com/docs/plugins/grafana-github-datasource/latest/setup/token/#using-github-app-authentication)를 참고하세요.

[문서](https://grafana.com/docs/plugins/grafana-github-datasource/latest/)

## 공지 배너

_Grafana Enterprise와 Grafana Cloud에서 공개 프리뷰로 사용 가능_

Grafana 관리자는 이메일이나 Slack 같은 기존 채널로 중요한 업데이트와 유지 보수 정보를 사용자에게 효과적으로 전달하는 데 어려움을 겪습니다. 이제 Grafana 인터페이스 안에 사용자 지정 가능한 배너를 표시하여 중요한 정보를 눈에 잘 띄게 적시에 제공할 수 있습니다. 이를 통해 모든 사용자가 중요한 업데이트, 유지 보수 일정, 규정 준수 정보, 기타 중요한 메시지를 즉시 전달받을 수 있으므로, 전달 누락의 가능성이 줄고 전반적인 사용자 인지도와 참여도가 높아집니다.

기본적으로 조직 관리자만 공지 배너를 만들 수 있습니다. [역할 기반 접근 제어](../../administration/roles-and-permissions/access-control/index.md)를 사용하여 공지 배너를 만들 수 있는 사람을 사용자 지정할 수 있습니다.

자체 관리형 Grafana에서 공지 배너를 사용하려면 Grafana v11.3 이상에서 `notificationBanner` [기능 토글](../../setup-grafana/configure-grafana/feature-toggles/index.md)을 켜고 Grafana 인스턴스에서 Admin > General > Announcement Banner로 이동하세요

[그림: 공지 배너 설정 페이지](https://grafana.com/media/docs/grafana/grafana-announcement-banner.png)

*공지 배너 설정 페이지.*

## 개선된 하위 폴더 생성 흐름

_모든 Grafana 에디션에서 정식 출시_

이제 Edit 또는 Admin 권한이 있는 폴더 안에 추가 권한 없이 하위 폴더를 만들 수 있습니다. 이를 통해 사용자와 팀은 자신의 폴더와 대시보드 계층 구조를 완전히 관리할 수 있으며, 사용자에게 필요한 최소한의 권한만 부여하여 인스턴스를 안전하게 유지할 수 있습니다.

[문서](../../visualizations/dashboards/manage-dashboards/index.md#create-a-dashboard-folder)

## 플러그인

### 플러그인 상세 페이지 재설계

_모든 Grafana 에디션에서 공개 프리뷰로 사용 가능_

관리자가 Grafana 플러그인을 더 쉽게 평가하고 사용할 수 있도록, 플러그인이 마지막으로 업데이트된 시점 같은 중요한 메타데이터를 강조하는 방향으로 플러그인 상세 페이지를 개편하고 있습니다.

현재 선택적으로 설정할 수 있는 사용자 지정 링크를 보완하기 위해, 모든 플러그인에 일관된 링크를 제공하도록 이 새로운 레이아웃을 더 확장할 계획입니다. 이렇게 일관성이 개선되면 플러그인 개발자가 Grafana Labs이든, 상용 파트너이든, 커뮤니티이든 관계없이 더 간단하게 소통할 수 있습니다. 이러한 링크에는 기능 요청이나 버그 보고 같은 작업이 포함되며, 커뮤니티 개발자가 자신의 작업에 의존하는 사용자에게 이용 가능한 지원 및 후원 옵션을 알릴 수도 있습니다.

## 인증과 권한 부여

### UI를 통해 LDAP 설정하기

_모든 Grafana 에디션에서 공개 프리뷰로 사용 가능_

[그림: 고급 LDAP 설정](https://grafana.com/media/docs/grafana/2024-10-04-sso_ldap_2.png)

새로운 UI를 사용하여 LDAP 서버를 ID 공급자로 설정하면 설정 과정이 매끄러워지고 제대로 작동하는지 빠르게 확인할 수 있습니다.

새로운 사용자 인터페이스는 각 옵션이 무엇을 하는지 훨씬 명확하게 보여 주며, 다양한 설정을 구성하는 과정도 더 투명해졌습니다. 또한 새 설정을 적용하기 위해 더 이상 Grafana 인스턴스를 다시 시작할 필요가 없습니다.

UI에서 LDAP를 사용하려면 기능 토글 `ssoSettingsLDAP`를 활성화하세요.

### 개발자용: 플러그인의 RBAC 지원

_모든 Grafana 에디션에서 정식 출시_

[문서](https://grafana.com/developers/plugin-tools/reference-plugin-json#roles)

이제 플러그인이 [Grafana의 역할 기반 접근 제어](../../administration/roles-and-permissions/access-control/index.md#about-rbac)를 활용하여 자체 역할과 권한을 정의하고 라우트에 대한 접근을 제어할 수 있음을 알려 드리게 되어 기쁩니다.

역할과 기본 할당을 정의하려면 플러그인 개발자는 `plugin.json` 파일에 `roles` 섹션을 추가해야 합니다. Grafana는 이러한 역할을 자동으로 등록하고 해당하는 기본 역할인 `Viewer`, `Editor`, `Admin`, `Grafana Admin`에 할당합니다.

다음은 두 개의 RBAC 플러그인 역할을 정의하고 기본적으로 Admin과 Viewer에(따라서 Editor와 Admin에도) 할당하는 예입니다.

```json
"roles": [
  {
    "role": {
      "name": "Patents Reader",
      "description": "Read patents",
      "permissions": [
        {"action": "grafana-appwithrbac-app.patents:read"}
      ]
    },
    "grants": ["Admin"]
  },
  {
    "role": {
      "name": "Research papers Reader",
      "description": "Read research papers",
      "permissions": [
        {"action": "grafana-appwithrbac-app.papers:read"}
      ]
    },
    "grants": ["Viewer"]
  }
]
```

`includes`와 `routes`를 보호하는 것도 간단하며, `plugin.json` 파일에서 이들 섹션의 새로운 `action` 및 `reqAction` 필드를 통해 할 수 있습니다.

**플러그인 예제**

이를 테스트하고 플러그인의 RBAC를 더 살펴보고 싶다면 이 [플러그인 예제](https://github.com/grafana/grafana-plugin-examples/blob/main/examples/app-with-rbac/README.md)의 안내를 참고하세요.

**알려진 제한 사항**

플러그인 권한은 현재 범위(scope)가 없는 액션으로 제한됩니다.
