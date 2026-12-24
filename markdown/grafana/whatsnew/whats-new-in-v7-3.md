<!-- 원문: https://grafana.com/docs/grafana/latest/whatsnew/whats-new-in-v7-3/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana v7.3의 새로운 기능

이 항목에는 Grafana v7.3의 릴리스 노트가 포함되어 있습니다. 모든 세부 사항은 전체 [CHANGELOG.md](https://github.com/grafana/grafana/blob/main/CHANGELOG.md) 또는 [패치 릴리스 노트](#patch-release-notes)를 읽어 보세요.

주요 내용은 다음과 같습니다.

- [**Google Cloud Monitoring:** 즉시 사용할 수 있는 대시보드](#cloud-monitoring-out-of-the-box-dashboards)
- [**대시보드와 Explore의 URL 단축**](#shorten-url-for-dashboards-and-explore)
- [**테이블 개선과 새로운 이미지 셀 모드**](#table-improvements-and-new-image-cell-mode)
- [**새로운 색 구성표 옵션**](#new-color-scheme-option)
- [**Amazon Elasticsearch Service를 위한 SigV4 인증**](#sigv4-authentication-for-aws-users)
- [**Excel용 CSV 내보내기**](#csv-exports-for-excel)

## 테이블 개선과 새로운 이미지 셀 모드

현재 열 너비에 맞지 않을 만큼 내용이 긴 셀의 호버 동작을 개선하여 테이블을 업데이트했습니다. 아래 애니메이션 GIF에서 볼 수 있듯이 셀이 자동으로 확장되어 셀의 전체 내용을 보여 줍니다.

[그림: 테이블 호버](https://grafana.com/static/img/docs/v73/table_hover.gif)

위 그림에서 볼 수 있는 또 다른 새로운 기능은 새로운 이미지 셀 표시 모드입니다. 필드 값이 이미지 URL이거나 base64로 인코딩된 이미지인 경우 이를 이미지로 표시하도록 테이블을 설정할 수 있습니다.

## 새로운 색 구성표 옵션

[그림: 색 구성표](https://grafana.com/static/img/docs/v73/color_scheme_dropdown.png)

새로운 표준 필드 색 구성표 옵션을 추가했습니다. 이 새로운 옵션은 모든 새 패널에서 색을 할당하는 방법을 지정하는 통일된 방식을 제공합니다. 자세한 정보는 [시리즈와 필드에 색 적용하기](../visualizations/panels-visualizations/configure-standard-options/index.md#color-scheme)를 참고하세요.

- **Single color**: 단일 색을 지정합니다. 재정의 규칙에서 유용합니다.
- **From thresholds**: 일치하는 임계값에서 색을 가져오도록 Grafana에 알립니다.
- **Classic palette**: 시리즈 인덱스를 기준으로 팔레트에서 색을 찾아 할당합니다. 그래프와 파이 차트, 그 밖의 Grafana 범주형 데이터 시각화에 유용합니다.
- **Green-Yellow-Red (by value)**: Grafana가 녹색, 노란색, 빨간색 구성 요소에 할당된 값을 기준으로 색을 보간하는 연속 색 구성표입니다. 값은 최소 및 최대 한도 안에 있어야 합니다.
- **Blue-Yellow-Red (by value)**: 위와 같지만 색이 다릅니다.
- **Blues (by value)**: 위와 같지만 색 구성표가 패널 배경색에서 파란색으로 이어집니다.

<div class="clearfix"></div>

보시다시피 이는 Grafana가 색을 보간하는 새로운 연속 색 구성표를 추가합니다. 이 새로운 색 구성표를 활용하기 좋은 곳은 테이블 패널로, 배경에 색을 지정하여 히트맵과 같은 효과를 얻을 수 있습니다.

[그림: 테이블 색 구성표](https://grafana.com/static/img/docs/v73/table_color_scheme.png)

또 하나 강조할 점은 이 새로운 색 구성표가 모두 테마를 인식하며 현재 테마에 맞게 조정된다는 것입니다. 예를 들어 밝은 테마에서 새로운 단색 색 구성표는 다음과 같이 보입니다.

[그림: 테이블 단색 색 구성표](https://grafana.com/static/img/docs/v73/table_color_scheme_mono_light.png)

이 새로운 옵션은 표준 필드 옵션이므로 모든 패널에서 동작합니다. 다음은 [막대 게이지](../visualizations/panels-visualizations/visualizations/bar-gauge/index.md) 패널의 또 다른 예입니다.

[그림: 막대 게이지 색 구성표](https://grafana.com/static/img/docs/v73/bar_gauge_gradient_color_scheme.png)

## Excel용 CSV 내보내기

v7.0에서는 새로운 테이블 패널과 Download CSV가 활성화된 검사 모드를 도입했습니다. 그러나 Excel로 CSV를 내보내는 기능은 제거되었습니다. 많은 문의와 요청에 따라 [tomdaly의 커뮤니티 기여](https://github.com/grafana/grafana/pull/27284)로 이 기능이 다시 돌아왔습니다.

자세한 정보는 [원시 쿼리 결과 다운로드하기](../visualizations/panels-visualizations/panel-inspector/index.md#download-raw-query-results)를 참고하세요.

## 즉시 사용할 수 있는 Google Cloud Monitoring 대시보드

업데이트된 Google Cloud Monitoring 데이터 소스에는 가장 인기 있는 Google Cloud Platform(GCP) 서비스 다섯 가지에 대해 미리 설정된 대시보드가 함께 제공됩니다.

- BigQuery
- Cloud Load Balancing
- Cloud SQL
- Google Compute Engine `GCE`
- Google Kubernetes Engine `GKE`

미리 설정된 대시보드를 가져오려면 Google Cloud Monitoring 데이터 소스의 설정 페이지로 이동하여 `Dashboards` 탭을 클릭하세요. 사용하려는 대시보드의 `Import`를 클릭합니다. 대시보드를 사용자 지정하려면 다른 이름으로 저장할 것을 권장합니다. 그렇지 않으면 대시보드의 새 버전이 릴리스될 때 덮어쓰이기 때문입니다.

자세한 내용은 [Google Cloud Monitoring 문서](../datasources/google-cloud-monitoring/index.md#out-of-the-box-dashboards)를 참고하세요.

## 대시보드와 Explore의 URL 단축

이는 커뮤니티 구성원 한 분과 협력하여 만든 놀라운 새 기능입니다. 새로운 단축 링크 공유 기능을 사용하면 복잡한 쿼리 매개변수가 포함될 수 있는 긴 URL 대신 `/goto/:uid` 형식의 더 짧고 간단한 URL을 만들 수 있습니다. Explore에서는 Explore 도구 모음의 공유 버튼을 클릭하여 단축 링크를 만들 수 있습니다. 대시보드에서는 패널 공유 또는 대시보드 공유 버튼을 통해 단축 URL 옵션을 사용할 수 있습니다.

## AWS 사용자를 위한 SigV4 인증

이제 Grafana에서 Amazon Elasticsearch Service 도메인에 직접 접근하도록 Elasticsearch 데이터 소스를 설정할 수 있습니다.

자세한 내용은 [Elasticsearch 문서](../datasources/elasticsearch/index.md#aws-signature-version-4-authentication)를 참고하세요.

## Elasticsearch의 파이프라인 집계 연결

커뮤니티 구성원의 기여 덕분에 이제 여러 파이프라인 집계를 서로 연결하고 한 파이프라인 집계의 결과를 다른 파이프라인 집계의 입력으로 사용할 수 있습니다. 이를 통해 Grafana에서 Elasticsearch 파이프라인 집계의 모든 능력을 활용할 수 있으며, 사용자는 고차 도함수를 계산하거나 파이프라인 집계 결과를 Bucket Script Aggregation의 변수로 사용할 수 있습니다.

## Grafana Enterprise 기능

이 기능들은 Grafana Enterprise 에디션 소프트웨어에 포함되어 있습니다.

### 감사

감사는 Grafana 인스턴스의 중요한 변경 사항을 추적하여 의심스러운 활동을 관리하고 완화하며 규정 준수 요구 사항을 충족하는 데 도움을 줍니다. Grafana는 이벤트를 (JSON으로) 파일에 기록하거나 [loki](https://grafana.com/oss/loki/)에 직접 기록합니다.

로그인 이벤트의 예는 다음과 같습니다.

```json
{
  "timestamp": "2020-10-22T10:18:00.838094347Z",
  "user": {
    "userId": 1,
    "orgId": 1,
    "isAnonymous": false
  },
  "action": "login-grafana",
  "result": {
    "statusType": "success",
    "statusCode": 200
  },
  "requestUri": "/login",
  "ipAddress": "127.0.0.1:41324",
  "userAgent": "Chrome/86.0.4240.111",
  "grafanaVersion": "7.3.0"
}
```

자세한 내용은 [감사 문서](../setup-grafana/configure-security/audit-grafana.md)를 참고하세요.

### 데이터 소스 사용량 인사이트

데이터 소스 사용량 인사이트를 사용하면 데이터 소스가 어떻게 사용되고 있으며 얼마나 잘 동작하는지에 대한 인사이트를 얻을 수 있습니다. 데이터 소스 설정 페이지에 insights라는 새로운 탭이 있으며, 이 탭은 지난 30일 동안 데이터 소스가 어떻게 사용되었는지에 대한 정보를 보여 줍니다.

인사이트는 다음과 같습니다.

- 일일 쿼리 수
- 일일 오류 수
- 일일 평균 로드 시간(ms)

### SAML 단일 로그아웃

SAML의 단일 로그아웃(SLO) 기능을 사용하면 사용자는 SAML SSO로 설정된 현재 ID 공급자(IdP) 세션과 연결된 모든 애플리케이션에서 로그아웃할 수 있습니다. 자세한 정보는 [문서](../setup-grafana/configure-access/configure-authentication/saml/index.md#single-logout)를 참고하세요.

### SAML IdP 시작 싱글 사인온

IdP 시작 싱글 사인온(SSO)을 사용하면 사용자가 SAML ID 공급자(IdP)에서 직접 로그인할 수 있습니다. 보안상의 이유로 기본적으로 비활성화되어 있습니다. 자세한 정보는 [문서](../setup-grafana/configure-access/configure-authentication/saml/index.md#idp-initiated-single-sign-on-sso)를 참고하세요.

## 변경 로그

새로운 기능, 변경 사항, 버그 수정의 전체 목록은 [CHANGELOG.md](https://github.com/grafana/grafana/blob/main/CHANGELOG.md)를 확인하세요.

## 패치 릴리스 노트

- [Grafana 7.3.0 릴리스 노트](index.md)
- [Grafana 7.3.1 릴리스 노트](index.md)
- [Grafana 7.3.2 릴리스 노트](index.md)
- [Grafana 7.3.3 릴리스 노트](index.md)
- [Grafana 7.3.4 릴리스 노트](index.md)
- [Grafana 7.3.5 릴리스 노트](https://grafana.com/docs/grafana/latest/release-notes/release-notes-7-3-5/)
- [Grafana 7.3.6 릴리스 노트](index.md)
- [Grafana 7.3.7 릴리스 노트](index.md)
