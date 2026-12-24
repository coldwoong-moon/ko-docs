<!-- 원문: https://grafana.com/docs/grafana/latest/whatsnew/whats-new-in-v8-4/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana v8.4의 새로운 기능

Grafana의 사용성, 성능, 보안에 중점을 둔 다양한 개선 사항을 담은 Grafana v8.4를 발표하게 되어 기쁩니다. WeCom 수신 지점, 개선된 Alert 패널, 사용자 지정 음소거 시간 같은 Alerting 향상 사항과 함께 시각화 개선 사항, 재생 목록을 더 쉽게 공유하는 데 도움이 되는 세부 사항을 알아보세요. Grafana Enterprise에서는 대시보드를 로드할 때 시간과 비용을 절약할 수 있도록 캐싱을 더 강력하게 만들었고, Grafana 데이터베이스의 비밀 정보를 안전하게 보호하도록 데이터베이스 암호화를 강화했으며, 시간에 따른 모든 데이터 포인트를 추적할 수 있는 기록된 쿼리의 사용성을 개선했습니다.

여기에는 이번 릴리스의 새로운 기능을 요약했지만, 발표 블로그 게시물에도 관심이 있을 수 있습니다. 모든 세부 사항을 보려면 전체 [변경 로그](https://github.com/grafana/grafana/blob/main/CHANGELOG.md)를 확인하세요.

## OSS

### 사용 편의성

#### 재생 목록 공유하기

이제 대시보드와 같은 방식으로 재생 목록 링크를 공유하여 여러 기기나 키오스크에 같은 재생 목록을 쉽게 설정할 수 있습니다.

[그림: 재생 목록 공유](https://grafana.com/static/img/docs/dashboards/share-playlists-8-4.png)

#### 패널 제목의 `$__interval`과 `$__interval_ms`

기존의 인기 있는 이 기능을 확장했습니다. 이제 패널 제목에 `$__interval`과 `$__interval_ms`를 사용할 수 있습니다. 이 새로운 기능은 편집 모드로 들어가지 않아도 특정 패널에서 사용하는 간격을 표시합니다.

[그림: 시간 간격](https://grafana.com/static/img/docs/panels/interval-8-4.png)

#### 접근성 개선

특히 키보드 탐색과 스크린 리더에 중점을 두고 Grafana 전반의 접근성을 계속 개선하고 있습니다.

- 탐색: 기본 탐색 모음의 키보드 탐색 지원을 개선하고, 포커스 상태를 추가하고, 키보드 트랩을 제거했습니다.
- 일반 컴포넌트(툴팁, 색 선택기, 모달, 드롭다운 등): 키보드로 탐색할 수 있게 하고, 포커스 트래핑을 개선하고, 스크린 리더 지원을 개선했습니다.
- 시계열 패널: 차트는 접근성이 제한적인 주요 영역 중 하나입니다. 8.4부터는 키보드를 사용하여 패널을 이동하고 범위를 선택할 수도 있습니다. - 커서를 이리저리 움직이려면 화살표 키를 누릅니다. - 커서 속도를 높이려면 Shift를 누르고 있습니다. - 범위 선택을 시작하려면 스페이스를 누르고 있습니다.
    접근성 선언문은 [여기](https://grafana.com/accessibility/)에서 읽을 수 있으며, 접근성 문제가 있으면 커뮤니티 Slack이나 커뮤니티 포럼을 통해 연락해 주세요.

#### OpenTelemetry를 설정하는 새로운 옵션

Grafana는 트레이스와 메트릭을 시각화하는 데 사용하지만 Grafana 자체도 추적할 수 있습니다. 예를 들어 Grafana 인스턴스를 실행하는 사용자는 엔드포인트와 데이터베이스 요청의 모든 트레이스를 Jaeger로 내보낼 수 있으며, 이를 통해 모든 Grafana 트래픽을 볼 수 있습니다.

현재 이를 위해 OpenTracing을 사용하고 있지만, 해당 저장소가 사용 중단될 예정이므로 OpenTelemetry로 마이그레이션하고 OpenTracing을 제거하는 작업을 시작했습니다. 이번 릴리스는 이 목표를 향한 첫 단계입니다. 또한 OpenTracing 대신 OpenTelemetry를 설정하는 옵션을 추가합니다.

#### 암호화 키 교체하기

Grafana 8.3에서는 암호화 과정에 간접 계층을 추가하는 봉투 암호화를 사용하도록 Grafana를 업그레이드했습니다. 데이터베이스의 모든 비밀 정보를 단일 키로 암호화하는 대신, Grafana는 데이터 암호화 키(DEK)라는 키 집합을 사용하여 암호화합니다. 이 데이터 암호화 키 자체는 단일 키 암호화 키(KEK)로 암호화됩니다.

8.4부터는 키가 유출된 경우 KEK를 교체하고 DEK를 빠르게 다시 암호화할 수 있습니다.

봉투 암호화는 버전 8.4에서 기본적으로 활성화되어 있지 않습니다. [Grafana 설정](../setup-grafana/configure-grafana/index.md#feature_toggles?mdm=email)의 기능 토글 목록에 `envelopeEncryption`이라는 용어를 추가하거나, Grafana Cloud를 사용하는 경우 지원 팀에 요청을 보내 활성화할 수 있습니다.

[그림: 암호화 키 교체](https://grafana.com/static/img/docs/encryption/rotate-encryption-8-4.png)

### Alerting

#### 음소거 시간 지원

[음소거 시간](../alerting/configure-notifications/mute-timings.md)은 커뮤니티에서 요청이 많았던 기능입니다. 새로운 경보 기능 모음에 추가된 강력한 기능으로, 사일런스와 [달리](../alerting/configure-notifications/mute-timings.md#mute-timings-vs-silences) 반복되는 간격이나 일정에 따라 특정 경보를 억제할 수 있습니다.

기존 사일런스와 함께 사용하면 경보를 보내고 수신 지점에 알리는 시점을 더욱 세밀하게 제어할 수 있습니다.

#### Alert 패널의 사용자 지정 그룹화

새로운 Alert 패널은 경보와 연결된 경보 인스턴스를 표시하며, 하나 이상의 사용자 지정 레이블로 그룹화하는 기능을 지원합니다. 레이블을 설정하지 않고 사용자 지정 그룹화 모드를 선택하면 모든 경보 인스턴스를 그룹화되지 않은 목록으로 표시할 수도 있습니다.

기존에는 Alert 패널의 경보가 경보를 생성한 경보 규칙별로 그룹화되었습니다. 산업용 펌프 같은 복잡한 리소스를 모니터링할 때는 일반적으로 서로 다른 메트릭을 관찰하기 위해 해당 리소스에 여러 경보를 정의합니다. 새로운 사용자 지정 그룹화 기능을 사용하면 “펌프 식별자” 같은 레이블을 지정하여 개별 리소스의 모든 경보 인스턴스를 볼 수 있습니다.

[그림: 경보의 사용자 지정 그룹화](https://grafana.com/static/img/docs/alerting/unified/custom-grouping-8-4.png)

#### WeCom 수신 지점

Grafana 8.4부터 [WeCom 수신 지점](../alerting/configure-notifications/manage-contact-points/index.md)을 설정하여 WeCom으로 경보 알림을 보낼 수 있습니다.

### 새로운 패널 옵션

#### 막대 차트

막대 차트를 확장하여 다음을 할 수 있게 했습니다.

- x축에 시간을 사용합니다.
- 필드 프로퍼티(예: 빌드 성공)를 사용하여 막대에 색을 지정합니다.
- 레이블을 효과적으로 사용합니다.
    - 레이블이 너무 많으면 값을 건너뜁니다.
    - 레이블을 회전합니다.

[그림: 업데이트된 막대 차트](https://grafana.com/static/img/docs/bar-chart-panel/bar-chart-8-4.png)

#### Geomap

이제 Geomap은 여러 레이어에 걸쳐 데이터 링크가 있는 툴팁을 지원합니다.

[그림: SAML 사용자 역할 할당](https://grafana.com/static/img/docs/geomap-panel/geomap-tooltips-multiple-layers-8-4.png)

### OpenAPI v2 명세

이제 HTTP API의 세부 사항이 OpenAPI v2를 사용하여 [명세](https://editor.swagger.io/?url=https://raw.githubusercontent.com/grafana/grafana/papagian/api-spec/public/api-merged.json)되어 있습니다.

Grafana 서버는 /swagger-ui 엔드포인트를 통해 [SwaggerUI](https://swagger.io/tools/swagger-ui/) 편집기를 제공하며, 사용자는 이를 통해 브라우저에서 HTTP API에 요청을 보낼 수 있습니다. 이 기능은 기본적으로 비활성화되어 있으며 `swaggerUi` 기능 토글을 설정하면 활성화됩니다.

## Grafana Enterprise

### 보안 개선

#### 팀에서 작동하는 역할 기반 접근 제어

때로는 Viewer, Editor, Admin 역할이 특정 사용자가 Grafana에서 해야 하는 일에 맞지 않습니다. 이제 사용자에게 역할 기반 역할을 직접 할당하여 보고서 만들기, Explore 모드 사용, 데이터 소스 만들기, 그 밖의 특정 작업을 Grafana에서 수행하게 할 수 있습니다. 역할 기반 접근 제어는 현재 베타입니다.

Grafana 8.4에서는 팀에 역할을 할당할 수 있으며, 이 역할은 해당 팀의 모든 구성원에게 적용됩니다. 이는 사용자 그룹에 특정 권한을 한꺼번에 부여하는 편리한 방법입니다. 또한 Google OAuth나 Okta 같은 SSO 공급자의 그룹을 Grafana의 팀에 동기화할 때 권한을 더 쉽게 관리할 수 있습니다.

8.4에서는 API 키 보기나 편집, 특정 팀에 구성원 추가와 같은 팀 및 API 키 기능 자체에 대한 접근도 제어할 수 있습니다.

[Grafana 설정](../setup-grafana/configure-grafana/index.md#feature_toggles?mdm=email)의 기능 토글 목록에 `accesscontrol`이라는 용어를 추가하거나, Grafana Cloud를 사용하는 경우 지원 팀에 요청을 보내 역할 기반 접근 제어를 활성화하세요. 역할 기반 접근 제어에 대한 자세한 내용은 [문서의 역할 기반 접근 제어 섹션](../administration/roles-and-permissions/access-control/index.md)을 참고하세요.

[그림: SAML 사용자 역할 할당](https://grafana.com/static/img/docs/enterprise/8-4-fine-grain-access-control.png)

#### SAML 사용자에게 조직마다 다른 역할 할당하기

Grafana SAML 통합을 사용하여 SAML 서비스의 조직을 Grafana의 [조직](../setup-grafana/configure-access/configure-authentication/saml/index.md#configure-organization-mapping)에 매핑하면 SAML로 인증하는 사용자가 올바른 권한을 갖게 할 수 있습니다. 이전에는 사용자에게 단일 역할(Viewer, Editor 또는 Admin)만 선택할 수 있었으며, 이 역할이 사용자의 모든 조직에 적용되었습니다. 이제 특정 SAML 사용자나 조직을 조직마다 다른 역할에 매핑할 수 있으므로, 예를 들어 한 조직에서는 Viewer이고 다른 조직에서는 Admin일 수 있습니다.

또한 이제 `allowed_organizations` 어트리뷰트를 사용하여 여러 SAML 조직에 Grafana 접근 권한을 부여할 수 있습니다. 이전에는 하나만 매핑할 수 있었습니다.

[그림: SAML 사용자 역할 할당](https://grafana.com/static/img/docs/enterprise/8-4-SAML-auth.png)

자세한 내용은 [SAML 문서](../setup-grafana/configure-access/configure-authentication/saml/index.md)를 참고하세요.

### 성능 개선

#### 더 안정적이고 사용하기 쉬워진 기록된 쿼리

기록된 쿼리의 안정성과 사용성을 개선하고 기능 플래그를 제거하여, 별도 설정 없이 바로 기록된 쿼리를 시작할 수 있게 했습니다.

#### 쿼리 캐시 적중률 측정 및 캐시 지우기

[쿼리 캐싱](https://grafana.com/blog/2021/09/02/reduce-costs-and-increase-performance-with-query-caching-in-grafana-cloud/)은 쿼리 결과를 캐시에 임시로 저장하여 Grafana 대시보드의 로드 시간과 비용을 크게 줄입니다. 이제 쿼리 캐시의 적중률을 측정하여 얼마나 많은 쿼리(즉, 얼마나 많은 시간과 비용)를 절약하는지 확인할 수 있습니다. 또한 이 측정값을 사용하여 캐시 TTL(time to live)을 조정함으로써 성능과 데이터의 최신성 사이에서 균형을 맞출 수 있습니다.

이제 데이터가 오래된 경우 특정 데이터 소스의 캐시를 수동으로 지울 수도 있으며, 그러면 다음 쿼리들은 데이터 소스 자체에 대해 실행됩니다.

자세히 알아보려면 [Grafana Enterprise 문서의 쿼리 캐싱](../administration/data-source-management/index.md)을 참고하세요.

[그림: Grafana Enterprise 쿼리 캐싱](https://grafana.com/static/img/docs/enterprise/8-4-query-caching.png)
