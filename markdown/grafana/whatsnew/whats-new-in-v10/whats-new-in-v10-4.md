<!-- 원문: https://grafana.com/docs/grafana/latest/whatsnew/whats-new-in-v10/whats-new-in-v10-4/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana v10.4의 새로운 기능

Grafana 10.4에 오신 것을 환영합니다! 이번 마이너 릴리스에는 그 자체로 주목할 만한 개선 사항과 함께, Grafana v11에서 기본적으로 켤 예정인 기능의 초기 프리뷰가 포함되어 있습니다. 경보 알림을 더 빠르게 설정하는 방법, 싱글 사인온을 설정하는 완전히 새로운 UI, 캔버스, 지오맵, 테이블 패널의 개선 사항에 대해 계속 읽어 보세요.

이번 릴리스의 모든 변경 사항에 대한 더 자세한 내용은 [변경 이력](https://github.com/grafana/grafana/blob/main/CHANGELOG.md)을 참고하세요. v10.4로 업그레이드할 때 권장하는 구체적인 단계는 [업그레이드 가이드](https://archive.grafana.com/docs/grafana/v10.4/upgrade-guide/upgrade-v10.4/)를 확인하세요.

## 대시보드와 시각화

### 대시보드의 AngularJS 플러그인 경고

_모든 Grafana 에디션에서 정식 출시_

Grafana의 AngularJS 지원은 v9에서 사용 중단되었으며 Grafana v11에서는 기본적으로 꺼집니다. 그렇게 되면 AngularJS에 의존하는 모든 플러그인이 로드되지 않으며 대시보드 패널이 데이터를 표시할 수 없게 됩니다.

어디에 영향을 받을 수 있는지 파악할 수 있도록, 이제 Grafana는 AngularJS 플러그인에 의존하는 모든 대시보드에 경고 배너를 표시합니다. 또한 패널 플러그인이나 기반 데이터 소스 플러그인이 AngularJS에 의존하는 모든 패널에는 경고 아이콘이 표시됩니다.

이는 관리 메뉴 아래의 **Plugins** 페이지에 이미 있는 기존 경고를 보완합니다.

또한 오픈 소스 도구인 [detect-angular-dashboards](https://github.com/grafana/detect-angular-dashboards)를 사용할 수 있습니다. 이 도구는 모든 Grafana 인스턴스를 대상으로 실행할 수 있으며, AngularJS 플러그인에 의존하는 모든 대시보드와 사용 중인 플러그인을 나열하는 보고서를 생성합니다. 이 도구는 AngularJS에 의존하는 [비공개 플러그인](https://grafana.com/legal/plugins/)의 탐지도 지원하지만, 이 기능에는 Grafana v10.1.0 이상이 필요합니다.

앞서 언급한 도구와 경고를 사용하여 Grafana에 포함되어 있거나 [Grafana 플러그인 카탈로그](https://grafana.com/grafana/plugins/)에서 제공하는 React 기반 [시각화](../../visualizations/panels-visualizations/index.md)와 [데이터 소스](../../datasources/index.md)로의 마이그레이션을 계획하세요.

자세한 내용은 [권장 대체 플러그인](https://archive.grafana.com/docs/grafana/v12.2/developers/angular_deprecation/angular-plugins/)이 포함된 [Angular 지원 사용 중단](https://archive.grafana.com/docs/grafana/v12.2/developers/angular_deprecation/)을 참고하세요.

[동영상](https://www.youtube.com/watch?v=XlEVs6g8dC8)

[문서](https://archive.grafana.com/docs/grafana/v12.2/developers/angular_deprecation/)

### 데이터 시각화의 편의성 개선

_모든 Grafana 에디션에서 정식 출시_

Grafana의 데이터 시각화 경험을 여러 가지로 조금씩 개선했습니다.

#### 지오맵 geojson 레이어의 스타일 지원

이제 다각형, 포인트 색상/크기, 선 문자열 같은 geojson 스타일을 시각화할 수 있습니다. 자세한 내용은 [문서를 참고하세요](../../visualizations/panels-visualizations/visualizations/geomap/index.md#geojson-layer).

[그림: 지오맵 마커 기호 정렬](https://grafana.com/media/docs/grafana/screenshot-grafana-10-4-geomap-geojson-styling-support.png)

#### 캔버스 요소의 스냅과 정렬 지원

이제 요소가 제자리에 맞춰지고 서로 정렬되므로 캔버스에 요소를 쉽고 정밀하게 배치할 수 있습니다.

[동영상](https://grafana.com/media/docs/grafana/screen-recording-10-4-canvas-element-snapping.mp4)

#### 테이블 시각화에서 데이터 링크를 인라인으로 보기

이제 데이터 링크를 인라인으로 볼 수 있어 테이블을 시각적으로 간결하게 유지하는 데 도움이 됩니다.

[그림: 테이블 인라인 데이터 링크 지원](https://grafana.com/media/docs/grafana/gif-grafana-10-4-table-inline-datalink.gif)

### Group to nested tables로 테이블 시각화에 하위 테이블 만들기

_모든 Grafana 에디션에서 공개 프리뷰로 제공_

이제 새로운 **Group to nested tables** 변환을 사용하여 데이터로 하위 테이블을 만들 수 있습니다. 이 기능을 사용하려면 `groupToNestedTableTransformation` [기능 토글](../../setup-grafana/configure-grafana/feature-toggles/index.md#preview-feature-toggles)을 활성화하세요.

[동영상](https://grafana.com/media/docs/grafana/screen-recording-10-4-table-group-to-nested-table-transformation.mp4)

### RBAC로 라이브러리 패널 권한 설정하기

_Grafana Enterprise와 Grafana Cloud에서 정식 출시_

역할 기반 접근 제어(RBAC)를 통해 라이브러리 패널 권한을 관리하는 옵션을 추가했습니다. 이 기능을 사용하면 라이브러리 패널을 만들고 편집하고 읽을 수 있는 사람을 선택할 수 있습니다. RBAC는 대시보드, 보고서, 관리 설정 같은 Grafana 리소스를 보고 수정하는 접근 권한을 부여, 변경, 취소하는 표준화된 방법을 제공합니다.

[문서](../../visualizations/dashboards/build-dashboards/manage-library-panels/index.md)

### 툴팁 개선

_모든 Grafana 에디션에서 공개 프리뷰로 제공_

Grafana의 툴팁 작동 방식을 여러 가지로 조금씩 개선했습니다. 새로운 툴팁을 사용해 보려면 `newVizTooltips` [기능 토글](../../setup-grafana/configure-grafana/feature-toggles/index.md)을 활성화하세요.

**클릭하여 복사 지원**

이제 텍스트를 클릭하여 툴팁 안의 내용을 복사할 수 있습니다.

[그림: 툴팁](https://grafana.com/media/docs/grafana/gif-grafana-10-4-tooltip–copy.gif)

**스크롤 가능한 콘텐츠**

이제 툴팁의 내용을 스크롤하여 긴 목록을 볼 수 있습니다. 현재 시계열, 캔들스틱, 추세 시각화에서 지원됩니다. 향후 버전에서 스크롤 기능을 더 개선할 예정입니다.

[그림: 툴팁](https://grafana.com/media/docs/grafana/gif-grafana-10-4-tooltip-content-scroll.gif)

**캔들스틱 시각화에 툴팁 옵션 추가**

이제 기본 툴팁 옵션이 캔들스틱 시각화에도 표시됩니다.

**시계열의 호버 근접 옵션**

툴팁 호버 근접 한도 옵션(픽셀 단위)을 추가했습니다. 이 옵션을 사용하면 두 데이터 세트의 시간이 맞지 않을 때 커서 아래에서 호버되는 데이터 포인트의 수를 줄일 수 있습니다.

[그림: 시계열 호버 근접](https://grafana.com/media/docs/grafana/gif-grafana-10-4-hover-proximity.gif)

## 이전 위치로 돌아가기

_모든 Grafana 에디션에서 공개 프리뷰로 제공_

경보와 관련된 대시보드와 메트릭을 살펴보는 경우처럼 Grafana를 탐색하다 보면, 시작한 곳에서 멀리 벗어나 원래 위치로 돌아가기 어려워지기 쉽습니다. 'Return to previous' 버튼을 사용하면 탐색의 계기가 된 경보 규칙 같은 이전 컨텍스트로 쉽게 돌아갈 수 있습니다. 이 첫 번째 릴리스는 경보에서 작동하며, 향후 릴리스에서는 더 쉽게 이동할 수 있도록 Grafana의 다른 앱과 기능으로 확장할 계획입니다.

Return to Previous는 현재 Grafana Cloud 전체에 배포되고 있습니다. 자체 관리형 Grafana에서 Return to Previous를 사용해 보려면 Grafana v10.4 이상에서 `returnToPrevious` [기능 토글](../../setup-grafana/configure-grafana/feature-toggles/index.md)을 켜세요.

[동영상](https://www.youtube.com/watch?v=-Y3qPfD2wrA)

!!! note

    **컨텍스트**라는 용어는 Incident와 OnCall 같은 Grafana의 애플리케이션과 Explore, Dashboards 같은 핵심 기능을 가리킵니다.

    컨텍스트의 변화를 확인하려면 Grafana의 이동 경로(breadcrumb)를 살펴보세요. _Home > **Dashboards**_ 화면에서 _Home > **Explore**_ 화면으로 이동하면 컨텍스트가 바뀐 것입니다. _Home > **Dashboards** > Playlist > Edit playlist_ 화면에서 _Home > **Dashboards** > Reporting > Settings_ 화면으로 이동하면 같은 컨텍스트에 있는 것입니다.

## 경보

### 간소화된 경보 알림 라우팅

_모든 Grafana 에디션에서 정식 출시_

이 기능은 경보 규칙이 발생할 때 알림을 보낼 위치를 설정하는 옵션을 간소화합니다. 레이블을 알림 정책과 일치시킬 필요 없이 경보 규칙 생성 양식에서 바로 기존 수신 지점을 선택하세요. 경보 규칙에서 직접 선택 사항인 음소거, 그룹화, 타이밍 설정을 지정할 수도 있습니다.

간소화된 라우팅은 경보 규칙의 RBAC를 상속하므로, 알림 라우팅에 대한 제어를 강화하는 동시에 알림 정책이 실수로 업데이트되는 일을 방지하여 중요한 알림이 의도한 수신 지점 대상에 도달하도록 보장합니다.

간소화된 경보 알림 라우팅을 사용해 보려면 `alertingSimplifiedRouting` 기능 토글을 활성화하세요.

[동영상](https://www.youtube.com/watch?v=uBBQ-_pWSNs)

### 규칙 미리 보기를 제공하는 Grafana 경보 업그레이드

_모든 Grafana 에디션에서 정식 출시_

새로운 Grafana 경보 제품으로 마이그레이션하려는 사용자는 Grafana 경보 마이그레이션 미리 보기 도구를 사용하여 안심하고 마이그레이션할 수 있습니다. 마이그레이션 미리 보기 도구를 사용하면 전환하기 전에 마이그레이션된 규칙을 보고 편집하고 삭제할 수 있으며, 레거시 경보로 롤백하는 옵션도 있습니다.

[문서](https://grafana.com/docs/grafana/latest/alerting/set-up/migrating-alerts/#upgrade-with-preview-recommended)

### 전체 평가 간격에 걸쳐 분산되는 규칙 평가

_모든 Grafana 에디션에서 정식 출시_

이전에는 Grafana 경보가 평가 간격이 시작될 때 규칙을 평가했습니다. 이로 인해 리소스 사용량이 갑자기 급증하여 데이터 소스에 영향을 주었습니다. 이제 규칙 평가가 전체 간격에 걸쳐 분산되어 데이터 소스의 성능을 더 고르게 활용합니다.

### Prometheus와 Mimir Alertmanager의 UTF-8 지원

_모든 Grafana 에디션에서 정식 출시_

이제 Grafana를 사용하여 UTF-8 설정이 있는 Prometheus 및 Mimir Alertmanager를 모두 관리할 수 있습니다. 자세한 내용은 [Alertmanager 0.27.0 릴리스 노트](https://github.com/prometheus/alertmanager/releases)를 참고하세요.

## 인증과 권한 부여

### OAuth 공급자 설정을 위한 SSO 설정 UI와 Terraform 리소스

_모든 Grafana 에디션에서 공개 프리뷰로 제공_

Grafana에서 OAuth 공급자를 설정하는 일은 다소 번거로웠습니다. Grafana Cloud 사용자는 Grafana 지원팀에 문의해야 했고, 자체 호스팅 사용자는 설정 파일을 직접 편집하고 환경 변수를 설정한 다음 Grafana를 재시작해야 했습니다. Cloud에는 일부 공급자를 설정할 수 있는 Advanced Auth 페이지가 있지만, Generic OAuth 설정은 지금까지 제공되지 않았고 Grafana UI로 설정을 관리할 방법도, Terraform이나 Grafana API로 설정을 관리할 방법도 없었습니다.

저희의 목표는 Grafana 인스턴스의 SSO를 간단하고 빠르게 설정할 수 있게 하는 것입니다.

이를 위해 Grafana에 더 쉬운 셀프서비스 OAuth 설정 옵션을 도입합니다. 이제 현재 지원되는 모든 OAuth 공급자를 Grafana UI, Terraform, API로 설정할 수 있습니다. 또한 UI에서 Generic OAuth 공급자의 모든 설정을 관리할 수도 있습니다.

GitHub, GitLab, Google, Microsoft Azure AD, Okta 등 지원되는 다른 모든 OAuth 공급자의 설정도 완전히 지원하기 위해 작업하고 있습니다. 새로운 셀프서비스 설정 옵션을 통해 이러한 설정 중 일부를 이미 관리할 수 있으며, 현재 더 많은 설정을 추가하고 있습니다.

[그림: 인증 공급자 목록 페이지의 스크린샷](https://grafana.com/media/docs/grafana-cloud/screenshot-sso-settings-ui-public-prev-v10.4.png)

[동영상](https://www.youtube.com/watch?v=xXW2eRTbjDY)

[문서](../../setup-grafana/configure-access/configure-authentication/index.md)

## 데이터 소스

!!! note

    다음 데이터 소스는 Grafana 자체와 별도로 출시됩니다. 더 잘 알리기 위해 여기에 포함했습니다.

### Grafana용 PagerDuty 엔터프라이즈 데이터 소스

_Grafana Enterprise와 Grafana Cloud에서 정식 출시_

Grafana용 PagerDuty 엔터프라이즈 데이터 소스 플러그인을 사용하면 인시던트 데이터를 쿼리하거나 어노테이션을 사용하여 인시던트를 시각화할 수 있습니다.

!!! note

    이 플러그인은 현재 프리뷰 단계입니다.

자세한 정보와 플러그인을 설정하는 방법은 [문서](https://grafana.com/docs/plugins/grafana-pagerduty-datasource/latest/)에서 확인할 수 있습니다.

스크린샷은 다음과 같습니다.

[그림: PagerDuty 데이터 소스 어노테이션 편집기](https://grafana.com/media/docs/plugins/PagerDuty-incidents-annotation.png)

[그림: 대시보드 패널에 표시된 PagerDuty 데이터 소스의 인시던트 어노테이션](https://grafana.com/media/docs/plugins/PagerDuty-incidents-real-life-example.png)

[동영상](https://www.youtube.com/watch?v=dCklm2DaVqQ)

### SurrealDB 데이터 소스

_모든 Grafana 에디션에서 실험적 기능으로 제공_

SurrealDB 데이터 소스가 [플러그인 카탈로그에 추가](https://grafana.com/grafana/plugins/grafana-surrealdb-datasource/)되어, 실시간 다중 모델 데이터베이스인 [SurrealDB](https://surrealdb.com/)를 Grafana의 시각화 기능과 통합할 수 있습니다. 이 데이터 소스를 사용하면 Grafana 안에서 SurrealDB의 쿼리 언어로 SurrealDB의 데이터를 직접 쿼리하고 시각화할 수 있습니다.

SurrealDB 데이터 소스는 현재 기본적인 기능만 갖추고 출시됩니다. 내장 쿼리 편집기를 사용하여 SurrealQL로 쿼리를 작성할 수 있지만, 매크로 같은 많은 Grafana 기능은 아직 지원되지 않습니다.

자세한 정보와 플러그인을 설정하는 방법은 [Github](https://github.com/grafana/surrealdb-datasource)에서 확인할 수 있습니다.

[그림: SurrealDB 데이터 소스를 사용하는 Grafana 대시보드](https://grafana.com/media/images/dashboards/surrealdb-dashboard-example.png)

[문서](https://grafana.com/grafana/plugins/grafana-surrealdb-datasource/)

## 로그용 테이블 시각화

_모든 Grafana 에디션에서 정식 출시_

Grafana 10.3에서 공개 프리뷰로 발표된 로그용 테이블 시각화가 Cloud(모든 에디션)와 Grafana 10.4에서 정식 출시되었습니다.

10.4의 테이블 시각화에 새로 추가된 기능은 다음과 같습니다.

- 열 정렬 기능
- 필드의 데이터 유형 자동 감지
- json 필드의 자동 감지와 깔끔한 서식 지정

지금 바로 사용해 보세요!
