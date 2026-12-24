<!-- 원문: https://grafana.com/docs/grafana/latest/whatsnew/whats-new-in-v11/whats-new-in-v11-1/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana v11.1의 새로운 기능

Grafana 11.1에 오신 것을 환영합니다! 이번 릴리스에는 Grafana 11.0의 큰 발표에 이은 몇 가지 소규모 개선 사항이 포함되어 있습니다. 요청이 많았던 기능인 셀 텍스트 줄바꿈을 테이블 시각화에 추가했습니다. 또한 Alerting 설정 페이지를 재설계하고 역할 기반 접근 제어(RBAC)를 사용하여 사일런스에 대한 접근을 관리할 수 있게 했습니다. 이번 릴리스에는 여러 접근성 개선 사항이 포함되어 있어 누구나 Grafana를 더 쉽게 사용할 수 있습니다. 마지막으로 XY 차트가 정식 출시되었습니다.

[동영상](https://www.youtube.com/watch?v=gjQX9-7Hsfs)

이번 릴리스의 모든 변경 사항에 대한 더 자세한 내용은 [변경 로그](https://github.com/grafana/grafana/blob/main/CHANGELOG.md)를 참고하세요. v11.1로 업그레이드할 때 권장하는 구체적인 단계는 [업그레이드 가이드](../../upgrade-guide/upgrade-v11/upgrade-v11.1/index.md)를 확인하세요.

## 대시보드와 시각화

### 시각화 사용 편의성 개선

Grafana의 데이터 시각화 환경을 여러 가지로 조금씩 개선했습니다.

#### 테이블 셀 텍스트 줄바꿈

_모든 Grafana 에디션에서 공개 프리뷰로 사용 가능_

테이블 시각화에 대한 오랜 기능 요청은 셀 안의 텍스트를 줄바꿈할 수 있게 해 달라는 것이었습니다. Grafana 11.1에서 이 기능을 추가했습니다! 기본적으로 텍스트가 가장 긴 열이 줄바꿈 대상으로 선택됩니다. 필드 재정의를 사용하여 줄바꿈을 수동으로 설정할 수도 있습니다.

테이블 패널에 대한 자세한 내용은 [테이블 패널 문서](../../visualizations/panels-visualizations/visualizations/table/index.md)에서 알아보세요.

[동영상](https://www.youtube.com/watch?v=wBLxYp2BLAU)

!!! note

    텍스트 줄바꿈은 [공개 프리뷰](https://grafana.com/docs/release-life-cycle/#public-preview) 단계이지만 기본적으로 사용할 수 있습니다. 이 새로운 기능이 어떻게 작동하는지 의견을 들려주시면 좋겠습니다. 피드백을 제공하려면 [Grafana GitHub 저장소](https://github.com/grafana/grafana)에서 이슈를 열 수 있습니다.

#### Stat 시각화의 백분율 변화 색상 모드 옵션

_모든 Grafana 에디션에서 정식 출시_

때로는 적은 것이 더 좋습니다! [Stat 시각화](../../visualizations/panels-visualizations/visualizations/stat/index.md#show-percent-change)에서 백분율 변화의 **Standard** 동작은 양의 백분율 변화를 녹색으로, 음의 백분율 변화를 빨간색으로 표시하는 것입니다. 하지만 사용 사례에 따라 백분율 변화의 색을 설정하는 방식을 사용자 지정하고 싶을 수 있습니다. 백분율 변화 색상 모드를 **Inverted**(양수는 빨간색, 음수는 녹색)로 하거나 **Same as value**로 맞추는 옵션을 추가했습니다.

[동영상](https://www.youtube.com/watch?v=LrkR6_hcqPc)

### XY 차트 정식 출시

_모든 Grafana 에디션에서 정식 출시_

XY 차트를 공개 프리뷰에서 정식 출시로 승격합니다.

XY 차트는 임의의 x 및 y 값을 그래프로 시각화하여 두 변수 사이의 관계를 쉽게 보여 줄 수 있는 방법을 제공합니다. XY 차트는 일반적으로 산점도를 만드는 데 사용됩니다. 필드 값이 각 버블의 크기를 결정하는 버블 차트를 만드는 데 사용할 수도 있습니다.

[그림: 키와 몸무게 분포를 보여 주는 XY 차트](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-xy-charts-v11.0.png)

지난 몇 달 동안 자동 모드 같은 여러 개선 사항을 이 시각화에 도입했으며, 이제 자동 모드는 이전에 수동 설정이 필요했던 대부분의 시나리오를 처리합니다. 또한 점 스타일을 더 잘 제어할 수 있게 하고 성능을 더욱 개선했습니다. XY 차트를 Grafana 핵심 시각화 라이브러리의 일급 구성원으로 포함하게 되어 기쁩니다. 이 패널에 대해 자세히 알아보려면 [문서](../../visualizations/panels-visualizations/visualizations/xy-chart/index.md)를 참고하세요.

새로운 XY 차트 시각화를 사용하려면 먼저 `autoMigrateXYChartPanel` [기능 토글](../../setup-grafana/configure-grafana/feature-toggles/index.md)을 활성화해야 합니다.

[동영상](https://www.youtube.com/watch?v=3d3Lx-Jz_kM)

## Alerting

### 재설계된 Alerting 설정 페이지

_모든 Grafana 에디션에서 정식 출시_

새로운 설정 페이지는 Grafana 관리형 경보 인스턴스가 어디로 전달되는지 전체적으로 보여 줍니다.

- 데이터 소스로 이동하여 편집하지 않고도 어떤 Alertmanager가 Grafana 관리형 규칙의 경보 인스턴스를 받을지 관리합니다.
- 내장 Alertmanager의 버전 스냅샷을 관리합니다. 이를 통해 관리자는 Alertmanager 설정의 의도하지 않은 변경이나 실수를 롤백할 수 있습니다.
- 과거 스냅샷과 최신 설정을 비교하여 어떤 변경이 있었는지 보여 주는 시각적 diff도 있습니다.

[그림: 경보 설정 페이지](https://grafana.com/media/docs/alerting/alert-settings.png)

자세한 내용은 [Alertmanager 설정 문서](../../alerting/set-up/configure-alertmanager/index.md)에서 알아보세요.

### Alerting 템플릿 선택기

_모든 Grafana 에디션에서 정식 출시_

Contact Points 양식에 템플릿 선택기를 추가하여 경보 알림 메시지에 사용할 템플릿을 쉽게 선택할 수 있게 해 줍니다.

기존 템플릿 중에서 선택하거나 특정 요구에 맞는 사용자 지정 템플릿을 입력하세요. 두 탭 사이를 전환하여 사용 가능한 템플릿 목록에 접근하고 이를 사용자 지정 버전으로 복사할 수 있습니다.

자세한 내용은 [문서](../../alerting/configure-notifications/manage-contact-points/index.md)에서 알아보세요.

### 바닐라 Alertmanager / Mimir의 HTTP 설정에 OAuth2 추가

_모든 Grafana 에디션에서 정식 출시_

사용자 인터페이스를 통해 모든 Alertmanager 또는 Mimir 수신자(Grafana에서는 수신 지점이라고 함)의 OAuth2 인증을 설정합니다. 경보 수신 지점에 대한 자세한 내용은 [지원되는 수신 지점 통합](https://grafana.com/docs/grafana-cloud/alerting-and-irm/alerting/configure-notifications/manage-contact-points/#list-of-supported-integrations)에서 알아보고, OAuth2 필드에 대한 레퍼런스는 [OAuth2에 대한 Prometheus Alertmanager 문서](https://prometheus.io/docs/alerting/latest/configuration/#oauth2)에서 찾아보세요.

Grafana 내장 Alertmanager에는 아직 OAuth2가 구현되지 않았습니다.

### 일시 중지된 경보의 가시성 개선

_모든 Grafana 에디션에서 정식 출시_

경보 규칙 목록과 상세 뷰에서 직접 경보 규칙 평가를 일시 중지하고 재개합니다. 경보 규칙 상태로 “Paused”를 표시하므로 경보 규칙이 일시 중지된 시점을 더 잘 파악할 수 있습니다.

자세한 내용은 [경보 규칙 문서](../../alerting/monitor-status/view-alert-rules.md)에서 알아보세요.

### 규칙을 읽기 위한 datasources:query 권한 요구 사항 제거

_Grafana Enterprise와 Cloud에서 정식 출시_

규칙 그룹을 가져올 때 더 이상 그 그룹의 규칙이 사용하는 모든 데이터 소스에 대한 **datasources:query** 권한이 필요하지 않습니다. 이제 그룹이 들어 있는 폴더에 대한 **alert.rules:read**와 **folders:read**만 필요합니다.

참고: 경보 규칙을 미리 보려면 경보 규칙 및 폴더 권한과 관계없이 여전히 **datasources:query**가 필요합니다.

자세한 내용은 [RBAC 설정 문서](https://grafana.com/docs/grafana-cloud/alerting-and-irm/alerting/set-up/configure-rbac/)에서 알아보세요.

### 권한이 적용되는 규칙별 사일런스

_모든 Grafana 에디션에서 정식 출시_

경보 규칙 목록 뷰나 상세 페이지에서 직접 더 쉽게 사일런스를 만들 수 있습니다.

이러한 규칙별 사일런스는 단일 규칙에만 적용되는 것이 보장되며, 사일런스를 읽고 만들고 업데이트하고 삭제하는 권한은 해당 규칙에 대한 사용자의 권한과 연결됩니다.

### RBAC를 사용하는 규칙별 사일런스

_Grafana Enterprise와 Cloud에서 정식 출시_

역할 기반 접근 제어(RBAC)를 통해 사일런스를 관리합니다. **권한이 적용되는 규칙별 사일런스**의 Grafana 오픈 소스 기능에 더해, 다음 권한을 사용하여 사일런스를 만들고 편집하고 읽을 수 있는 사람을 선택할 수 있습니다.

- 폴더 범위로 지정된 **alert.silences:create 권한**이 있는 사용자는 해당 폴더와 그 하위 폴더에 포함된 규칙의 사일런스를 만들 수 있습니다
- 폴더 범위로 지정된 **alert.silences:read 권한**이 있는 사용자는 해당 폴더와 그 하위 폴더에 포함된 규칙의 사일런스와 일반 사일런스를 읽을 수 있습니다
- 폴더 범위로 지정된 **alert.silences:write 권한**이 있는 사용자는 해당 폴더와 그 하위 폴더에 포함된 규칙의 사일런스를 만료시키고 다시 만들 수 있습니다

[역할을 사용하여 접근 관리하기](https://grafana.com/docs/grafana-cloud/alerting-and-irm/alerting/set-up/configure-rbac/access-roles/)에 대해 자세히 알아보세요.

### Grafana 관리형 경보의 AWS SNS 통합 지원

_모든 Grafana 에디션에서 정식 출시_

경보 알림을 AWS Simple Notification Service로 보냅니다.

## 최근 접근성 개선

_모든 Grafana 에디션에서 정식 출시_

### GeoMap 키보드 지원

이제 GeoMap 패널을 키보드로 사용할 수 있습니다! 지도 영역에 포커스를 두고, 화살표 키로 이동하고, +와 -를 사용하여 확대하고 축소하세요.

### 패널 단축키의 키보드 지원

[패널 단축키](../../visualizations/dashboards/use-dashboards/index.md#keyboard-shortcuts)는 이전에는 마우스 포인터를 올려놓은 패널에서만 작동했습니다. 이제는 키보드 포커스도 고려합니다.

[동영상](https://www.youtube.com/watch?v=Tc0pTXtCsKQ)

### 제목 개선

대다수의 화면 읽기 프로그램 사용자는 [제목을 사용하여 웹 페이지에서 원하는 것을 찾습니다](https://webaim.org/projects/screenreadersurvey10/#finding). 최근 누락된 제목을 추가하고 일부 위치, 특히 패널 제목에서 제목 수준을 바로잡았습니다.

### 동작 줄이기 지원

웹 사이트의 많은 애니메이션에 영향을 받는 사용자는 [동작 줄이기 설정](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion)을 구성할 수 있습니다. 이제 Grafana는 애니메이션을 더 단순하게 만들거나 완전히 제거하여 이를 지원합니다. 처리되지 않은 전환과 애니메이션을 금지하는 [규칙을 구현](https://github.com/grafana/grafana/tree/main/packages/grafana-eslint-rules#no-unreduced-motion)하여 동작 줄이기를 지속적으로 지원할 수 있도록 했습니다.
