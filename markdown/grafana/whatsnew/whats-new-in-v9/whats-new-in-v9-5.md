<!-- 원문: https://grafana.com/docs/grafana/latest/whatsnew/whats-new-in-v9/whats-new-in-v9-5/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana v9.5의 새로운 기능

Grafana 9.5에 오신 것을 환영합니다! Grafana 탐색 기능의 주요 업데이트, Alerting의 수많은 사용성 개선 사항, Prometheus 메트릭 쿼리를 돕는 유망한 실험적 기능을 공유하게 되어 기쁩니다. 또한 API 키에서 서비스 계정으로 계속 진행 중인 마이그레이션과, Angular를 사용하는 플러그인 및 InfluxDB 데이터 소스의 필드 사용 중단에 대해서도 알아보세요.

이 릴리스의 모든 변경 사항에 대한 자세한 내용은 [변경 로그](https://github.com/grafana/grafana/blob/main/CHANGELOG.md)를 참고하세요. v9.5로 업그레이드할 때 권장하는 구체적인 단계는 [업그레이드 가이드](https://archive.grafana.com/docs/grafana/v9.5/upgrade-guide/upgrade-v9.5/)를 확인하세요.

## Grafana의 새로운 탐색 기능 정식 출시

_모든 Grafana 에디션에서 정식 출시됩니다._

필요한 데이터에 더 쉽게 접근할 수 있도록 Grafana의 탐색 기능이 새로운 디자인과 개선된 구조로 업데이트되었습니다. 이번 업데이트로 페이지 사이를 빠르게 이동하며 시스템 상태를 완전히 파악할 수 있습니다.

Grafana가 시각화 플랫폼에서 포괄적인 관측 가능성 솔루션으로 발전하면서 소프트웨어 개발 수명 주기 전반에서 사용자를 지원하는 수많은 도구를 추가했습니다. 이러한 도구는 인시던트 예방, 애플리케이션이나 인프라 모니터링, 인시던트 대응 지원에 중점을 둡니다. 하지만 추가된 기능이 진정으로 도움이 되려면 쉽게 발견하고 탐색할 수 있어야 합니다. Grafana 탐색 경험의 다음 주요 업데이트가 이 문제를 해결하는 데 도움이 됩니다.

- 관련 도구를 한데 묶어 쉽게 접근할 수 있도록 다시 디자인한 탐색 메뉴
- 대시보드를 만들거나 앱 또는 페이지로 이동하는 등 Grafana에서 작업을 수행하는 데 사용할 수 있는 명령 팔레트
- 페이지 사이를 빠르게 이동할 수 있는 이동 경로와 사이드바를 갖춘 업데이트된 레이아웃
- 검색 기능을 포함하며 Grafana의 모든 페이지에 나타나는 새로운 헤더

[GitHub 토론](https://github.com/grafana/grafana/discussions/58910)에 참여하여 피드백을 공유해 주세요.

[그림: Grafana의 새로운 탐색 기능](https://grafana.com/media/docs/grafana/navigation-9-4.png)

## 대시보드와 시각화

### 다시 디자인한 빈 대시보드 상태

_모든 Grafana 에디션에서 정식 출시됩니다._

처음부터 만들기를 더 쉽게 시작할 수 있도록 대시보드가 업데이트되었습니다. 새 대시보드를 추가할 때 표시되는 옵션인 시각화 추가, 행 추가, 패널 가져오기에는 각각 해당 단계의 역할에 대한 간단한 설명이 포함되어 있으므로 자신 있게 만들기를 시작할 수 있습니다.

또한 대시보드 상단에 있던 이전의 "+" 아이콘이 이러한 옵션을 포함한 텍스트 **Add** 드롭다운으로 바뀌었습니다. 이로써 이 요소로 새 패널을 추가할 뿐 아니라 새 대시보드를 만드는 데 관련된 모든 작업을 수행할 수 있다는 점이 더 분명해졌습니다.

[그림: 시각화를 추가하지 않은 대시보드](https://grafana.com/media/docs/grafana/screenshot-empty-dashboard-whats-new-9-5.png)

### 다시 디자인한 대시보드 패널 정식 출시

_모든 Grafana 에디션에서 정식 출시됩니다._

대시보드 패널에는 많은 정보가 있으며, 그중 일부는 대시보드에서 발견하거나 접근하기 어렵습니다. 다시 디자인한 패널에서는 주요 요소를 추가하고 옮겨 접근성을 개선하고 패널의 상태를 더 쉽게 이해할 수 있게 했습니다.

제목이 없는 패널을 개선하고, 패널 설명과 오류를 더 간결하게 만들었으며, 패널 헤더에서 주요 작업으로 연결되도록 했습니다. 이 모든 요소가 왼쪽에서 오른쪽으로 한 줄에 배치되므로 서로 겹쳐서 사용할 수 없는 구성 요소가 없습니다.

Grafana의 새로운 패널 디자인은 React 기반 패널에서만 사용할 수 있습니다. 레거시 Graph 및 Worldmap 패널 같은 Angular 기반 패널은 다시 디자인되지 않습니다. 다시 알려 드리면, Angular는 Grafana에서 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다. 자세한 내용은 [사용 중단 문서](https://archive.grafana.com/docs/grafana/v12.2/developers/angular_deprecation/)를 참고하세요.

[그림: 메뉴가 열린 패널 헤더](https://grafana.com/media/docs/grafana/panel-redesign-whats-new-9.5.png)

## Prometheus 성능 및 사용성 개선

### Prometheus 메트릭 백과사전

_모든 Grafana 에디션에서 실험적 기능입니다._

Prometheus 메트릭이 수천 개(또는 수백만 개) 있으면 찾고 있는 정확한 메트릭을 찾기 어려울 수 있습니다. 기능 토글 `prometheusMetricEncyclopedia`를 활성화하면 Prometheus 쿼리 빌더의 기본 메트릭 선택 드롭다운이 페이지로 나뉘고 검색 가능한 메트릭 *백과사전*으로 바뀝니다.

메트릭 백과사전으로 할 수 있는 작업은 다음과 같습니다.

- 이름, 유형, 설명으로 메트릭 퍼지 검색
- Prometheus 유형(게이지, 카운터, 히스토그램, 요약)으로 메트릭 필터링
- 검색 결과를 오래 기다리지 않도록 메트릭을 페이지로 나뉜 목록에 표시하고, 결과를 정렬하고, 페이지당 결과 수를 선택
- 유형과 설명 같은 메트릭 세부 정보 보기
- [전문가 기능] 백엔드만 사용하여 정규식으로 메트릭 이름 검색

### Prometheus 브라우저 캐시

_모든 Grafana 에디션에서 실험적 기능입니다._

새로운 기능 토글 `prometheusResourceBrowserCache`는 Prometheus 데이터 소스 설정에서 Prometheus 편집기의 API 호출을 캐시하는 기능을 제공합니다.
이는 Prometheus 쿼리 편집기의 성능을 개선하며, 카디널리티가 높은 Prometheus 인스턴스를 사용하는 사용자에게서 가장 큰 성능 향상이 나타납니다.

## UI에서 API 키 생성 기능 제거

이번 업데이트로 API 키를 사용 중단하고 [서비스 계정](../../administration/service-accounts/index.md)으로 대체하는 과정에서 한 걸음 더 나아갑니다. Grafana 사용자 인터페이스에서 새 API 키를 만드는 버튼을 제거했으며, 이제 HTTP API를 사용해서만 API 키를 만들 수 있습니다. 기존 API 키를 서비스 계정으로 마이그레이션하고, 새 API 키 대신 새 서비스 계정을 선택할 것을 권장합니다. 이 변경은 API 키를 단계적으로 종료하는 장기 전략의 일부입니다.

API 키의 사용 중단 전략과 관리 방법에 대한 자세한 내용은 [Sunsetting API keys](https://github.com/grafana/grafana/issues/53567) GitHub 이슈에서 알아보세요.

## 지원 번들로 Grafana 문제를 더 빠르게 해결하기

_모든 Grafana 에디션에서 정식 출시됩니다._

지원 번들은 Grafana 사용자 인터페이스를 통해 Grafana 인스턴스에 대한 정보를 수집하는 간단한 방법을 제공합니다. 몇 번의 클릭으로 마이그레이션, 플러그인, 설정 등에 대한 데이터를 담은 지원 번들을 만들 수 있습니다. 지원 번들을 만든 뒤에는 직접 살펴보거나, Grafana 인스턴스의 문제 해결에 도움이 되도록 동료나 Grafana 엔지니어와 공유할 수 있습니다.

지원 번들과 그 설정 방법에 대한 자세한 내용은 [지원 번들 문서](https://archive.grafana.com/docs/grafana/v12.4/troubleshooting/support-bundles/)에서 알아보세요.

[그림: 문제를 더 빠르게 해결하기 위한 지원 번들 만들기](https://grafana.com/static/img/docs/troubleshooting/support-bundle.png)

## Alerting

_모든 Alerting 개선 사항은 모든 Grafana 에디션에서 정식 출시됩니다._

### 여러 데이터 소스의 경보 규칙 검색하기

여러 데이터 소스의 경보 규칙을 동시에 검색하고 표시합니다.

### 경보 규칙 목록 보기의 퍼지 검색

경보 규칙 목록 보기에서 네임스페이스나 폴더, 평가 그룹, 경보 규칙 이름을 검색하면 오타가 있더라도 결과가 즉시 나타납니다.

### 대시보드나 패널에서 경보 규칙에 접근하기

대시보드나 패널에서 경보 규칙으로 바로 이동하여 경보 규칙 세부 정보에 쉽게 접근합니다.

[그림: 대시보드나 패널에서 경보 규칙에 접근하기](https://grafana.com/media/docs/alerting/alert-rule-dashboard.png)

### 경보 규칙에서 대시보드나 패널에 접근하기

경보 규칙에서 연결된 대시보드나 패널로 바로 이동하여 경보 데이터를 시각화합니다.

[그림: 경보 규칙에서 대시보드나 패널에 접근하기](https://grafana.com/media/docs/alerting/dashboard-alert-rule-2.png)

### 기록 규칙의 쿼리 미리 보기

기록 규칙을 만들거나 편집할 때 쿼리를 시각화하여 기록 규칙을 저장하기 전에 쿼리 결과를 확인할 수 있습니다.

[그림: 기록 규칙의 쿼리 미리 보기](https://grafana.com/media/docs/alerting/preview-queries-recording-rule.png)

### 평가에서 데이터가 반환되지 않을 때의 경보 동작 업데이트

평가에서 데이터가 반환되지 않을 때 발생하도록 설정된 경보 규칙은 이제 평가 기간 전체가 끝났을 때만 발생합니다. 즉, 경보 규칙은 조건이 위반되는 즉시 발생하지 않고 **For** 필드에 설정된 시간이 끝날 때까지 기다린 다음 발생하므로, 경보 노이즈가 줄고 일시적인 데이터 가용성 문제를 허용할 수 있습니다.

### 개선된 알림 정책 보기

알림 정책 보기가 업데이트되어 다음과 같이 더 쉽게 사용하고 관리할 수 있습니다.

- 기본 정책과 중첩된 정책을 한눈에 보기
- 음소거 시간을 위한 새로운 탭
- 각 정책의 경보 인스턴스 보기
- 수신 지점과 각 정책에 설정된 통합 보기
- 중첩된 정책에 상속된 프로퍼티 보기
- 레이블 매처와 수신 지점을 검색하여 어떤 알림이 어디로 가는지 확인

[그림: 개선된 알림 정책 보기](https://grafana.com/media/docs/alerting/notification-policies-view.png)

### Alertmanager 설정 안내

Alertmanager를 설정하는 동안 추가 도움을 받을 수 있습니다. 유효하지 않은 Alertmanager 설정을 입력하면 오류 메시지가 표시되며, 이전에 작동하던 설정 중에서 선택하여 다시 시작할 수 있습니다.

## InfluxDB 플러그인의 database 필드 사용 중단

프로비저닝 파일의 `database` 필드가 사용 중단되었습니다.
이 정보는 `dbName` 프로퍼티를 사용하여 `jsonData` 필드에 저장됩니다.
InfluxDB를 다른 데이터 소스와 일관되게 만들기 위해 `database` 필드는 향후 제거될 예정입니다.
자세한 내용과 예제는 [InfluxDB 프로비저닝 문서](../../datasources/influxdb/index.md#provision-the-data-source)를 참고하세요.

## 인증: 인증 공급자에서 동기화된 조직 역할 잠그기

_모든 Grafana 에디션에서 정식 출시됩니다._

Grafana v9.4에서는 각 OAuth 공급자의 조직 역할 동기화를 설정하는 기능을 제공했습니다. 동기화가 켜져 있으면 사용자가 로그인할 때 OAuth 공급자의 조직 역할이 사용자에게 적용되었습니다. 하지만 사용자가 로그인한 뒤에도 세션 중에 사용자의 조직 역할을 변경할 수 있었습니다.

이번 릴리스에서는 `onlyExternalOrgRoleSync`라는 새로운 기능 토글을 도입하여 조직 역할 동기화 동작을 강화합니다. 이 토글을 활성화하면 Grafana에 로그인하는 사용자는 Active Directory나 Google OAuth 같은 외부 인증 공급자에서 동기화된 조직 역할을 변경할 수 없습니다. 이는 적절한 사용자가 항상 적절한 접근 수준을 유지하도록 하는 데 도움이 됩니다.

인증 공급자에서 조직 역할로의 엄격한 역할 동기화를 적용하려면 이 기능을 사용해야 합니다.

이 기능을 사용하려면 `onlyExternalOrgRoleSync` 기능 토글을 활성화하세요. Grafana Cloud를 사용 중이고 이 기능을 활성화하려면 고객 지원팀에 문의하세요. 또한 앞으로 몇 주에 걸쳐 Grafana Cloud 인스턴스에서 이 기능을 자동으로 활성화할 예정입니다.

특정 인증 공급자의 조직 역할 동기화를 *방지*할 수도 있습니다. 자세한 내용은 [조직 역할 동기화 건너뛰기](../../setup-grafana/configure-grafana/index.md#authgrafana_com-skip_org_role_sync/) 문서에서 알아보세요!

## 새로운 탐색 스타일에 맞춘 보고서 UI

_Grafana Enterprise, Cloud Pro, Cloud Advanced에서 정식 출시됩니다._

새로운 탐색 스타일에 더 잘 맞도록 보고서 UI를 업데이트하여 가로 슬라이더를 추가하고 **Preview** 및 **Send** 버튼을 페이지의 Action 섹션으로 옮겼습니다. 또한 여러 섹션의 정렬도 수정했습니다.

[그림: 새로운 Grafana 보고서 UI](https://grafana.com/media/docs/grafana/Screenshot-newUI-report.png)

## JWT를 인증 방법으로 사용하는 실험적 지원

_Grafana Open Source와 Enterprise에서 실험적 기능입니다._

이 기능은 “원격 캐싱”에 의존하는 대신 JWT 토큰을 사용하여 렌더링 키를 저장하는 지원을 추가합니다. 대부분의 렌더링 사용 사례를 다루지만 일부는 여전히 원격 캐시를 저장소로 사용합니다. `custom.ini` 설정 파일에서 기능 플래그 `renderAuthJWT`를 활성화하여 이 기능을 사용할 수 있습니다.

## 플러그인 개발자를 위한 참고 사항

Grafana 10에 도입될 주요 변경 사항 중 하나는 React 18로의 업그레이드와 새로운 React 클라이언트 렌더링 API의 사용입니다. 이를 통해 [트랜지션](https://react.dev/reference/react/useTransition)과 동시 렌더링 같은 새로운 React 기능을 사용할 수 있고 그 밖의 전반적인 성능과 보안도 개선되는 등 상당한 이점을 많이 얻습니다. 이러한 변경 사항은 이제 [PR 64428](https://github.com/grafana/grafana/pull/64428)로 핵심 `grafana` 저장소에 반영되었습니다.

모든 주요 업그레이드와 마찬가지로 플러그인의 작동 방식에 영향을 줄 가능성이 있습니다. 특히 `useEffect` 타이밍의 일관성 개선과 상태 업데이트의 자동 일괄 처리에 관한 변경 사항으로 인해 의도하지 않은 부작용이 발생할 수 있습니다.

권장 조치는 다음과 같습니다.

- React 18 [업그레이드 문서](https://react.dev/blog/2022/03/08/react-18-upgrade-guide)를 검토하세요.
- 최신 [grafana-dev 도커 이미지](https://hub.docker.com/r/grafana/grafana-dev/tags?page=1) 중 하나(예: [이 이미지](https://hub.docker.com/layers/grafana/grafana-dev/10.0.0-111404pre/images/sha256-ac78acf54b44bd2ce7e68b796b1df47030da7f35e53b02bc3eec3f4de05f780f?context=explore))로 플러그인을 테스트하세요.
- 플러그인이 어떤 식으로든 영향을 받는다면 [포럼 토론](https://community.grafana.com/t/grafana-10-is-upgrading-to-react-18/86051)에 댓글을 남기세요. 플러그인에 필요한 변경 사항을 공유하거나 직접 도움을 요청할 수 있습니다.
