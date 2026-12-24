<!-- 원문: https://grafana.com/docs/grafana/latest/whatsnew/whats-new-in-v8-1/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana v8.1의 새로운 기능

> **참고:** 이 주제는 지금부터 최종 릴리스까지 자주 업데이트됩니다.

Grafana 8.1은 구성 가능한 개방형 관측 가능성 플랫폼이라는 약속을 토대로 새로운 패널을 추가하고 Grafana 8.0에서 출시된 기능을 확장합니다. 새로운 Geomap 패널과 Annotations 패널이 추가되었고, Time Series 패널이 크게 업데이트되었습니다. 새로운 변환과 데이터 소스 업데이트도 있습니다. Enterprise 고객을 위해서는 세분화된 접근 제어에 대한 추가 사항, 보고서 일정과 쿼리 캐싱에 대한 업데이트 등이 있습니다. 자세히 알아보려면 계속 읽어 보세요.

여기에 요약된 내용 외에 발표 블로그 게시물도 관심이 있을 수 있습니다. 모든 기술적 세부 사항은 전체 [CHANGELOG.md](https://github.com/grafana/grafana/blob/main/CHANGELOG.md)를 확인하세요.

## Grafana OSS 기능

다음 기능은 Grafana 오픈 소스 에디션에 포함되어 있습니다.

## Geomap 패널

Grafana 8.1은 새로운 지도 패널의 토대를 도입합니다. 이 새로운 패널은 [OpenLayers](https://openlayers.org/)를 활용하며, 앞으로 새로운 Geomap 패널의 사용 방식을 확장할 수 있는 유연한 솔루션을 제공합니다. 새로운 Geomap 패널에는 여러 기본 레이어 스타일(지도 레이어 옵션)과 더 개방적인 데이터 레이어가 포함되어 있습니다. 데이터 레이어는 조회 테이블뿐만 아니라 좌표와 지오해시 데이터도 사용할 수 있습니다.

Geomap 패널은 같은 대시보드의 여러 Geomap 패널 간에 뷰를 공유할 수도 있으므로, 동일한 지도 확대/축소 및 초점 설정을 사용하여 여러 유형의 지리 공간 데이터를 간단하게 시각화하고 탐색할 수 있습니다. 자세한 내용은 [Geomap 패널](../visualizations/panels-visualizations/visualizations/geomap/index.md)을 참고하세요.

[그림: Geomap 패널: 히트맵](https://grafana.com/static/img/docs/geomap-panel/geomap_with_heatmap.png)

## Annotation 패널

새로운 Annotations 패널은 사용 가능한 주석 목록을 표시하며, 이를 사용하여 조직 내에서 사용할 수 있는 주석이 달린 데이터의 목록을 만들 수 있습니다. 태그와 현재 대시보드를 기준으로 목록을 필터링하는 다양한 옵션을 사용할 수 있습니다. 이 패널을 사용하면 하나의 대시보드 안에서, 그리고 여러 대시보드에 걸쳐 주석이 달린 데이터를 쉽게 찾고 필터링할 수 있습니다.

[그림: Annotations 패널](https://grafana.com/static/img/docs/annotations-panel/annolist.png)

### Time series 패널 업데이트

Time series 패널이 업데이트되어 임곗값이나 그라데이션 색상 스케일에 따라 시리즈와 선의 색상을 지정할 수 있습니다. 이를 통해 사용자는 임곗값에 따라, 또는 그라데이션 색상 스케일을 사용하여 선 색상이 동적으로 바뀌는 패널을 만들 수 있습니다. 데이터의 가시성이 한층 높아져 임곗값을 넘나드는 변화를 한눈에 빠르게 파악하기 쉬워집니다.

색상 구성표 **From thresholds**:

[그림: 색상 구성표: From thresholds](https://grafana.com/static/img/docs/time-series-panel/gradient_mode_scheme_thresholds_line.png)

색상 구성표: **Green-Yellow-Red (by value)**

[그림: 색상 구성표: Green-Yellow-Red](https://grafana.com/static/img/docs/time-series-panel/gradient_mode_scheme_line.png)

값 기준 색상 구성표로 그래프를 설정하는 방법에 대한 자세한 내용은 [그래프와 색상 구성표](../visualizations/panels-visualizations/visualizations/time-series/index.md)를 읽어 보세요.

새로운 Time series 패널에서 주석을 만들 수도 있어 기존 Graph 패널과 기능이 더 비슷해졌습니다. 자세한 내용은 [Time series 패널](../visualizations/panels-visualizations/visualizations/time-series/index.md)을 참고하세요.

### 변환 개선

Grafana 8.1에는 패널과 시각화에 동적 설정을 제공하도록 설계된 두 가지 새로운 변환을 포함하여 변환 기능에 대한 몇 가지 중요한 개선 사항이 있습니다.

#### 쿼리에서 설정 가져오기(Config from query)(베타)

이 변환을 사용하면 쿼리 결과에서 패널 설정(Threshold, Min, Max 등)을 도출할 수 있습니다. 자세한 내용은 [쿼리 결과에서 설정 가져오기](../visualizations/panels-visualizations/query-transform-data/transform-data/index.md#config-from-query-results)를 참고하세요.

#### 행을 필드로(Rows to fields)(베타)

이 변환을 사용하면 반환된 데이터의 행을 별도의 필드로 변환할 수 있습니다. 이 개선 전에는 필드의 스타일을 개별적으로 지정하고 설정할 수 있었지만 행은 그럴 수 없었습니다. 자세한 내용은 [Rows to fields transform]을 참고하세요.

예시, 입력:

| Name    | Value | Max |
| ------- | ----- | --- |
| ServerA | 10    | 100 |
| ServerB | 20    | 200 |
| ServerC | 30    | 300 |

출력:

| ServerA (config: max=100) | ServerB (config: max=200) | ServerC (config: max=300) |
| ------------------------- | ------------------------- | ------------------------- |
| 10                        | 20                        | 30                        |

보시다시피 원본 데이터의 각 행이 별도의 필드가 됩니다. 이제 각 필드에는 최댓값(max) 설정 옵션도 지정되어 있습니다. **Min**, **Max**, **Unit**, **Thresholds** 같은 옵션은 모두 필드 설정의 일부이며, 이렇게 지정하면 패널 편집기의 옵션 창에서 수동으로 설정한 옵션 대신 시각화에 사용됩니다.

이 변환을 사용하는 방법에 대한 자세한 내용은 [행을 필드로 변환](../visualizations/panels-visualizations/query-transform-data/transform-data/index.md#rows-to-fields)을 참고하세요.

#### 상황별 도움말과 인라인 도움말

변환에 대한 추가 인라인 도움말이 제공됩니다. 이제 특정 변환의 사용 방법에 대한 예시를 공유하고, 더 자세한 정보를 얻을 수 있는 문서의 적절한 위치로 사용자를 직접 안내할 수 있습니다.

### 데이터 소스 업데이트

이번 Grafana 릴리스에는 다음 데이터 소스 업데이트가 포함되어 있습니다.

#### MySQL 데이터 소스

시간대 지원을 추가했습니다. 따라서 이제 데이터베이스 세션에서 사용하는 시간대를 `Europe/Berlin` 또는 `+02:00`과 같이 지정할 수 있습니다.

### 트레이스에서 로그로 이동 기능 개선

기본 동작을 1시간 범위의 Loki 쿼리를 만드는 방식에서, 트레이스 스팬이 시작된 정확한 시각부터 그 지속 시간 동안만 쿼리하는 방식으로 변경했습니다. 이를 더 세밀하게 제어하려면 트레이싱 데이터 소스 설정에서 이 시간을 이동할 수 있습니다. 또한 이제 Loki 쿼리의 시작 시간과 종료 시간을 지정한 만큼 이동할 수 있습니다. 자세한 내용은 [트레이스에서 로그로 이동](../datasources/tempo/index.md#trace-to-logs)을 참고하세요.

### Explore에서 로그의 JSON 정리하여 표시

JSON 형식 로그에서 관련 데이터를 더 쉽게 보고, 검토하고, 찾을 수 있도록 JSON의 형식을 정리하는 기능을 추가했습니다. 다음은 일반 JSON 로그입니다.

[그림: 일반 로그 줄](https://grafana.com/static/img/docs/panels/pretty-json/regular-log-line.png)

다음은 보기 좋게 정리된 JSON 로그입니다.

[그림: 보기 좋게 정리된 JSON](https://grafana.com/static/img/docs/panels/pretty-json/prettified-json.png)

JSON 로그를 보기 좋게 정리하는 방법에 대한 자세한 내용은 [시각화](../visualizations/panels-visualizations/visualizations/index.md)와 [표시](../visualizations/panels-visualizations/visualizations/logs/index.md) 옵션을 참고하세요.

### 플러그인 카탈로그 - 업데이트된 UX와 확장된 기능

플러그인을 더 쉽게 찾고 관리할 수 있도록 플러그인 UI를 일부 변경했습니다. 이제 Enterprise 사용자는 카탈로그 안에서 Enterprise 플러그인도 관리할 수 있습니다.

#### 문서 업데이트

사용자가 특정 시각화를 더 쉽게 선택하거나 알아볼 수 있도록 최상위 [시각화](../visualizations/panels-visualizations/visualizations/index.md) 페이지에 새로운 패널 요약과 미리 보기를 추가했습니다.

### 예정된 Select 컴포넌트 변경 사항

`@grafana/ui`는 `Select` 컴포넌트와 그 변형인 `MultiSelect`, `AsyncSelect`, `AsyncMultiSelect`를 노출합니다. 모든 시나리오에서 동작과 위치 지정이 더 일관되도록 이 컴포넌트들의 내부를 일부 변경했습니다.

변경 사항을 테스트하려면 `menuShouldPortal` 프로퍼티를 사용할 수 있습니다.

```jsx
<Select menuShouldPortal {...otherProps} />
```

영향을 받을 가능성이 가장 큰 것은 테스트입니다. 테스트를 수정하기 위한 몇 가지 팁이 원래 풀 리퀘스트인 [https://github.com/grafana/grafana/pull/36398](https://github.com/grafana/grafana/pull/36398)에 있습니다.

향후 Grafana 릴리스에서 이를 기본 동작으로 만드는 것을 고려하고 있으므로, 이 변경에 대한 피드백을 최대한 많이 보내 주시기 바랍니다.

### Grafana Live의 고가용성 설정 지원

Redis를 사용하는 Grafana Live의 실험적 HA 설정 지원을 추가했습니다. 이로써 클라이언트가 서로 다른 Grafana 인스턴스에 연결되어 있고 해당 인스턴스들이 상태를 공유하지 않을 때의 제한이 해결됩니다. 추가 정보는 [Grafana Live HA 설정 구성](../setup-grafana/set-up-grafana-live.md#configure-grafana-live-ha-setup)을 참고하세요.

## Enterprise 기능

다음 기능은 Grafana Enterprise 에디션에 포함되어 있습니다.

### 역할 기반 접근 제어의 새로운 권한

역할 기반 접근 제어는 계속 베타 상태입니다. 이제 Viewer, Editor, Admin에게 Explore 모드 사용, LDAP 또는 SAML 설정 구성, 관리자/통계 페이지 보기 권한을 부여하거나 취소할 수 있습니다. 이러한 새로운 권한은 사용자 지정할 수 있는 기존 권한, 즉 Grafana의 사용자, 조직, LDAP 설정, 보고서에 접근하는 권한을 보강합니다.

세분화된 접근 제어를 사용하면 기본 제공되는 Viewer, Editor, Admin 역할을 넘어 Grafana의 역할과 권한을 사용자 지정할 수 있습니다. 8.1부터는 이러한 기본 제공 역할의 권한 중 일부를 수정할 수 있습니다. 이는 특정 역할이 기본적으로 허용하는 것보다 더 많거나 적은 접근 권한을 사용자에게 주고 싶을 때 유용합니다. 역할 기반 접근 제어의 개요와 사용 가능한 권한의 전체 목록은 [세분화된 접근 제어](../administration/roles-and-permissions/access-control/index.md) 문서를 참고하세요.

### 새롭게 개선된 보고서 스케줄러

보고서를 꼭 알맞은 시간에 보낼 수 있도록 보고서 스케줄러를 더 유연하게 개선했습니다. 이제 보고서 일정을 예약할 때 4시간마다 또는 2주마다와 같은 사용자 지정 간격으로 보고서를 보내도록 선택할 수 있습니다. 시작 날짜와 종료 날짜를 지정하여 제한된 기간 동안만 보고서를 보내거나, 평일에만 또는 매월 마지막 날에 보고서를 보낼 수도 있습니다. 이 변경은 보고서의 템플릿 변수를 선택하는 기능과 보고서 작성 UX 개선 등 최근의 다른 보고 기능 개선과 함께 이루어졌습니다. 자세한 내용은 [보고](../visualizations/dashboards/create-reports/index.md) 문서를 참고하세요.

### 쿼리 캐시의 데이터 암호화

쿼리 캐싱은 Grafana 8.0에서 출시되었으며, 데이터 소스 쿼리의 결과를 캐시에 임시로 저장하여 Grafana가 반복되는 쿼리를 데이터 소스 자체가 아닌 캐시에서 읽도록 합니다. 이를 통해 데이터 소스의 부하가 줄고, 대시보드 로드 시간이 개선되며, 쿼리당 요금을 부과하는 데이터 소스의 비용을 절약할 수 있습니다. 쿼리 캐싱에 대해 자세히 알아보려면 [개요](../administration/data-source-management/index.md#query-and-resource-caching) 페이지를 참고하세요. 암호화를 켜는 방법은 [캐싱 설정](../setup-grafana/configure-grafana/enterprise-configuration/index.md#caching) 문서를 참고하세요.

이제 Grafana가 캐시한 쿼리 데이터를 암호화할 수 있습니다. 이는 특히 캐시(Redis 등)를 다른 서비스와 공유할 때 쿼리 데이터의 보안을 향상합니다.

### Grafana 로딩 로고의 화이트 라벨링

이제 사용자의 브라우저에서 Grafana가 로드되는 동안 표시되는 Grafana의 로딩 로고를 사용자 지정할 수 있습니다. Grafana Enterprise의 화이트 라벨링을 사용하면 제품이나 회사의 브랜드에 맞게 Grafana의 모양과 느낌을 사용자 지정할 수 있습니다. 이를 통해 Grafana를 관측 가능성 스택에 더 긴밀하게 통합하고, 공개적으로 표시되는 다른 시각화와 일관성을 유지할 수 있습니다.

모서리 로고와 애플리케이션 바닥글 같은 다른 Grafana UI 요소와 함께 이를 설정하는 방법은 Grafana Enterprise 문서의 [화이트 라벨링](../setup-grafana/configure-grafana/configure-custom-branding/index.md) 주제를 참고하세요.

### Oauth2 - 팀 동기화의 그룹 매핑

팀 동기화를 사용하면 Generic OAuth 그룹을 Grafana의 팀에 매핑하여 사용자가 올바른 팀에 자동으로 추가되도록 할 수 있습니다.
