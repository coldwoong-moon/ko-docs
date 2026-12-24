<!-- 원문: https://grafana.com/docs/grafana/latest/whatsnew/whats-new-in-v7-0/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana v7.0의 새로운 기능

이 주제에는 Grafana v7.0의 릴리스 노트가 담겨 있습니다. 모든 세부 사항은 전체 [CHANGELOG.md](https://github.com/grafana/grafana/blob/main/CHANGELOG.md)를 읽어 보세요.

이번 Grafana 메이저 릴리스는 Grafana 관측 가능성(Observability) 이야기의 다음 단계입니다. 데이터를 조작하고 변환하고 데이터로 수학 연산을 하는 강력한 새 기능이 포함되어 있습니다. Grafana Enterprise에는 사용 분석(Usage analytics)의 첫 번째 버전이 들어 있어, Grafana 관리자가 대규모 기업용 Grafana 환경을 더 잘 관리하는 데 도움이 됩니다.

Grafana 7.0 안정 릴리스는 5월 18일로 예정되어 있습니다. 그동안 저희가 무엇을 해 왔고 앞으로 무엇이 나올지 더 알고 싶다면 온라인 GrafanaCon 콘퍼런스에 등록하세요.

[그림: GrafanaCONline 5월 13~29일](https://grafana.com/assets/img/blog/GrafanaCONline.jpg) ([링크](https://grafana.com/about/events/grafanacon/2020/?source=blog))

주요 사항은 다음과 같습니다.

- [**새 패널 편집기** 커뮤니티 피드백을 바탕으로 다시 설계했습니다.](#new-panel-editor-and-unified-data-model)
- [**Explore** 새로운 트레이싱 UI와 Jaeger 및 Zipkin 트레이스 시각화를 지원합니다.](#new-tracing-ui)
- [**Enterprise** 사용 인사이트, 접속 상태 표시기, 인증 개선.](#grafana-enterprise)
- [**변환** 모든 데이터 소스를 위한 변환과 간단한 수학 연산.](#transformations)
- [**필드 재정의** 쿼리의 데이터로 패널을 자동으로 설정합니다.](#field-options-and-overrides)
- [**테이블** 새로운 테이블 패널.](#table-panel)
- [**플러그인** 새로운 플러그인 플랫폼.](#plugins-platform)
- [**튜토리얼** 새로운 튜토리얼 섹션.](#new-tutorials)
- [**Cloudwatch** Explore와 로그 패널에서 Cloudwatch Logs를 지원합니다.](#cloudwatch-logs)
- [**호환성을 깨는 변경** PhantomJS를 제거했습니다.](#breaking-change---phantomjs-removed)
- [**시간대** 시간대 지원](#time-zone-support)

## 새 패널 편집기와 통합 데이터 모델

패널 편집 UI를 다시 설계했습니다. 가장 먼저 눈에 띄는 변화는 패널 표시 설정을 오른쪽 창으로 분리한 것입니다. 이 창은 무엇에 집중하는지에 따라 접거나 펼칠 수 있습니다. 이 변경과 함께 데이터 설정과 표시 옵션을 정의하기 위한 새로운 통합 옵션 모델과 UI도 도입합니다. 이 통합 데이터 설정 시스템은 여러 시각화에서 데이터 옵션을 설정하는 일관된 UI를 제공할 뿐 아니라, 모든 데이터 표시 설정을 데이터 기반으로 만들고 재정의할 수 있게 합니다.

이 새로운 옵션 아키텍처와 UI를 통해 모든 패널은 단위, 최솟값, 최댓값, 임계값, 링크, 소수 자릿수 같은 어트리뷰트에 대해 일관된 옵션과 동작을 갖게 됩니다. 그뿐 아니라 이 모든 옵션은 재정의 규칙을 지정하는 일관된 UI를 공유하며, 패널별 사용자 지정 옵션을 위해 확장할 수도 있습니다.

이전 버전의 Grafana에서는 시각화마다 옵션을 정의하는 방법이 조금씩 달랐습니다. 바로 얻을 수 있는 이점 하나는 패널에서 단위나 임계값 같은 옵션을 설정한 뒤 시각화 유형을 매끄럽게 전환하면서도 그 옵션을 유지할 수 있다는 것입니다. 이로써 사용자와 플러그인 개발자 모두에게 사용 편의성과 일관성이 높아집니다.

아직 모든 핵심 패널을 이 새로운 아키텍처로 마이그레이션하지는 못했으므로, 7.0에서는 패널 사이의 UI에 일부 일관되지 않은 부분이 있습니다. 모든 핵심 패널을 업데이트하고 커뮤니티가 커뮤니티 패널 플러그인을 업데이트하도록 도우면서 앞으로의 릴리스에서 곧 수정할 예정입니다.

이 기능에 대한 자세한 내용은 [패널 편집기](../visualizations/panels-visualizations/panel-editor-overview/index.md)를 참고하세요.

## 새로운 트레이싱 UI

이번 릴리스에서는 분산 트레이싱에 대한 본격적인 지원을 추가하며, 기존의 메트릭과 로그 지원을 보완하는 텔레메트리 모드도 포함합니다. 트레이스를 사용하면 단일 요청이 분산 시스템을 어떻게 통과하는지 따라갈 수 있습니다. 통합 트레이스 뷰어와 두 가지 새로운 내장 데이터 소스인 Jaeger와 Zipkin으로 시작합니다.

Explore에서 새 트레이스 뷰를 직접 사용해 특정 트레이스를 검색할 수도 있고, Loki가 로그 줄에서 트레이스 ID를 감지하도록 설정하여 Jaeger나 Zipkin 데이터 소스에서 가져온 트레이스 타임라인으로 바로 연결할 수도 있습니다.

앞으로 메트릭, 로그, 트레이스를 더욱 쉽게 연관시킬 수 있도록 더 많은 워크플로와 통합을 추가할 예정입니다.

[그림: 트레이싱 UI](https://grafana.com/static/img/docs/v70/tracing_ui.png)

## 변환

시각화하려는 데이터는 여러 곳에서 올 수 있으며, 대개 정확히 알맞은 형태로 되어 있지 않습니다. 이제 사용자는 시계열이 아닌 데이터(예: JSON 파일이나 간단한 조회 테이블)를 맞춤 설정이나 추가 부담 없이 몇 초 만에 테이블로 변환할 수 있습니다. 그런 다음 시계열이 아닌 데이터를 Grafana의 다른 데이터, 즉 외부 데이터베이스의 데이터나 현재 대시보드 중 하나에 이미 있는 패널의 데이터와 결합할 수 있습니다.

클릭만으로 사용할 수 있는 간단한 [변환](../visualizations/panels-visualizations/query-transform-data/transform-data/index.md#transformation-functions)을 연결하여 조인, 피벗, 필터링, 이름 바꾸기, 계산을 수행해 필요한 결과를 얻을 수 있습니다. 여러 쿼리에 걸친 연산이나 필수적인 데이터 변환 기능이 없는 데이터 소스에 안성맞춤입니다.

[변환](../visualizations/panels-visualizations/query-transform-data/transform-data/index.md)은 여러 쿼리에 걸쳐 수학 연산을 하는 기능도 추가합니다. 이를 기본적으로 지원하지 않는 데이터 소스가 많으므로, Grafana에서 할 수 있다는 것은 강력한 기능입니다.

대시보드가 크거나 쿼리가 무거운 사용자의 경우, 한 패널의 쿼리 결과를 다른 패널에서 재사용할 수 있으면 느린 쿼리(예: 로그 쿼리나 SQL 쿼리)의 성능이 크게 향상될 수 있습니다. 쿼리 편집기의 데이터 소스 메뉴에서 `--dashboard--` 옵션을 선택한 다음 같은 대시보드에 있는 다른 패널의 쿼리 결과를 선택할 수 있습니다.

몇 주 전에 공개된 [Google Sheets 데이터 소스](https://grafana.com/grafana/plugins/grafana-googlesheets-datasource)는 변환 기능과 함께 사용하면 매우 잘 작동합니다.

또한 시계열 데이터와 테이블 데이터 모두를 위한 새로운 공유 데이터 모델인 [DataFrame](https://grafana.com/developers/plugin-tools/key-concepts/data-frames#data-frames-as-time-series)을 도입합니다. DataFrame은 열이 있는 테이블과 비슷하지만, 여기서는 열을 필드라고 부릅니다. 시계열은 두 개의 필드(시간과 값)를 가진 DataFrame입니다.

**7.0에서 제공되는 변환**

- **Reduce:** max, min, mean, last 같은 함수를 사용하여 모든 행이나 데이터 포인트를 하나의 값으로 줄입니다.
- **Filter by name:** 정규식 패턴을 사용하여 쿼리 결과의 일부를 제거합니다. 패턴은 포함 방식이거나 제외 방식일 수 있습니다.
- **Filter data by query** 쿼리별로 데이터를 필터링합니다. 쿼리가 많은 다른 패널의 결과를 공유하면서 이 패널에서는 그중 일부만 시각화하려는 경우에 유용합니다.
- **Organize fields:** 사용자가 필드/열의 순서를 바꾸거나 숨기거나 이름을 바꿀 수 있습니다. 데이터 소스가 데이터 시각화를 위한 재정의를 허용하지 않을 때 유용합니다.
- **Labels to fields:** 시계열을 시간별로 그룹화하고 레이블이나 태그를 필드로 반환합니다. 레이블이 있는 시계열을 테이블에 표시할 때 유용하며, 이때 각 레이블 키는 별도의 열이 됩니다.
- **Outer join:** 여러 시계열/테이블을 하나의 필드로 조인합니다. 여러 시계열을 *time* 필드로 외부 조인하여 하나의 테이블에 많은 시계열을 표시하는 데 사용할 수 있습니다.
- **Add field from calculation:** 다양한 유형의 수학 연산을 수행하고 그 결과를 새 필드로 추가할 수 있는 강력한 변환입니다. 두 시계열이나 필드의 차이를 계산하여 결과를 새 필드에 추가하는 데 사용할 수 있습니다. 또는 한 필드에 다른 필드를 곱하여 결과를 새 필드에 추가할 수도 있습니다.

이 기능에 대한 자세한 내용은 [변환](../visualizations/panels-visualizations/query-transform-data/transform-data/index.md#transformation-functions)을 참고하세요.

## 필드 옵션과 재정의

Grafana 7.0에서는 새로운 통합 데이터 설정 시스템을 도입합니다. 이 시스템은 여러 시각화에서 데이터 옵션을 설정하는 일관된 UI를 제공할 뿐 아니라, 모든 데이터 표시 설정을 데이터 기반으로 만들고 재정의할 수 있게 합니다. 이 새로운 옵션 아키텍처와 UI를 통해 모든 패널은 `unit`, `min`, `max`, `thresholds`, `links`, `decimals`, `value mappings` 같은 어트리뷰트에 대해 일관된 옵션과 동작을 갖게 됩니다. 그뿐 아니라 이 모든 옵션은 재정의 규칙을 지정하는 일관된 UI를 공유하며, 패널별 사용자 지정 옵션을 위해 확장할 수도 있습니다.

지금까지 재정의는 그래프 패널과 테이블 패널(Column Styles를 통해)에서만 사용할 수 있었지만, 7.0부터는 모든 시각화 유형과 플러그인에서 일관되게 작동합니다.

이 기능을 사용하면 더욱 강력한 시각화를 만들고 데이터가 표시되는 방식을 세밀하게 제어할 수 있습니다.

이 기능에 대한 자세한 내용은 [필드 재정의](../visualizations/panels-visualizations/configure-overrides/index.md)를 참고하세요.

## 패널 검사와 CSV로 데이터 내보내기

[그림: 패널 편집 - 원시 데이터를 CSV로 내보내기](https://grafana.com/static/img/docs/v70/panel_edit_export_raw_data.png)

Grafana 7.0의 또 다른 새 기능은 패널 검사기입니다. 검사 기능을 사용하면 모든 Grafana 패널의 원시 데이터를 보고 그 데이터를 CSV 파일로 내보낼 수 있습니다. 패널 검사로 조인 같은 간단한 원시 데이터 변환을 수행하거나 쿼리 통계 또는 자세한 실행 데이터를 볼 수도 있습니다.

이 기능에 대한 자세한 내용은 [패널 검사기](../visualizations/panels-visualizations/panel-inspector/index.md#inspect-query-request-and-response-data)를 참고하세요.

<div class="clearfix"></div>

## 테이블 패널

Grafana 7.0에는 새로운 테이블 패널이 포함되며 기존 테이블 패널은 사용 중단됩니다. 새 테이블 패널은 가로 스크롤과 열 크기 조절을 지원합니다. 위에서 설명한 새로운 `Organize fields` 변환과 함께 사용하면 열의 순서를 바꾸고, 숨기고, 이름을 바꿀 수 있습니다. 이 새 패널은 셀 안에 막대 게이지를 표시하는 것과 같은 새로운 셀 표시 모드도 지원합니다.

[동영상](https://www.youtube.com/watch?v=J29wILRh3QQ)

<br />

## Stat 패널과 게이지의 자동 그리드 모드

이 새로운 7.0 기능은 게이지 패널과 stat 패널을 위한 것입니다. 이전에는 stat과 게이지가 가로 또는 세로 쌓기만 지원했습니다. 자동 레이아웃 모드는 패널 크기(가장 큰 쪽)에 따라 세로 또는 가로 쌓기를 선택할 뿐이었습니다. 하지만 7.0에서는 이 두 패널의 자동 레이아웃이 동적 그리드 레이아웃을 허용하여, Grafana가 공간 사용을 최적화하면서 각 하위 시각화를 그리드로 배치하려고 합니다.

[동영상](https://www.youtube.com/watch?v=noq1rLGvsrU)

<br />

## Cloudwatch Logs

Grafana 7.0은 가장 인기 있는 클라우드 공급자 데이터 소스 중 하나에 로깅 지원을 추가합니다. 생산성을 높일 수 있도록 Cloudwatch Logs 쿼리의 자동 완성 지원이 포함되어 있습니다. Cloudwatch 메트릭의 딥 링크 기능과 비슷하게, 로그 쿼리에 대해 CloudWatch Logs Insights 콘솔로 연결되는 딥 링크를 지원합니다. CloudWatch Logs 쿼리는 예를 들어 `stats` 명령을 사용하여 시계열 데이터를 반환할 수 있으므로 경보도 지원됩니다.

## 플러그인 플랫폼

[플러그인 플랫폼](https://grafana.com/developers/plugin-tools/)을 완전히 새롭게 구상했으며, 경험이 적은 개발자와 숙련된 개발자 모두가 더 빠르게 시작할 수 있도록 바로 사용할 수 있는 컴포넌트와 도구를 제공합니다. 도구, 문서, 새로운 컴포넌트는 플러그인 품질을 높이고 장기적인 유지 관리 부담을 줄여 줍니다. Grafana의 모양과 느낌을 갖춘 고품질 플러그인을 이전보다 훨씬 적은 코드로 작성할 수 있다는 것을 이미 확인하고 있습니다.

새 프레임워크에서 플러그인을 개발하는 방법에 대한 자세한 내용은 [플러그인 도구](https://grafana.com/developers/plugin-tools/)를 참고하세요.

### 프런트엔드 플러그인 플랫폼

Grafana 7.0에서는 패널 및 프런트엔드 데이터 소스 플러그인 플랫폼을 한층 성숙시키고 있습니다.

플러그인은 Grafana 팀이 Grafana를 만들 때 사용하는 것과 같은 React 컴포넌트를 사용할 수 있습니다. 이 컴포넌트를 사용하면 Grafana 팀이 지속적으로 지원하고 개선하므로, 플러그인을 Grafana UI의 나머지 부분만큼 다듬어진 모습으로 만들 수 있습니다. 새로운 [`@grafana/ui` 컴포넌트 라이브러리](https://developers.grafana.com/ui)는 Storybook(시각적 문서)으로 문서화되어 있으며 NPM에서 사용할 수 있습니다.

`@grafana/data`, `@grafana/runtime`, `@grafana/e2e packages`(역시 NPM으로 제공)는 플러그인 개발 방식을 단순화하는 것을 목표로 합니다. 플러그인 개발자에게 [신뢰할 수 있는 API](https://grafana.com/docs/grafana/latest/packages_api/)를 제공하고자 합니다.

[@grafana/toolkit](https://www.npmjs.com/package/@grafana/toolkit)으로는 플러그인 작성자가 설정 세부 사항을 걱정하지 않고 플러그인의 뼈대를 빠르게 만들고 개발하고 테스트할 수 있도록 돕는 간단한 CLI를 제공합니다. 플러그인 작성자는 더 이상 플러그인을 빌드하기 위해 grunt나 webpack 전문가가 될 필요가 없습니다.

### 백엔드 플러그인 지원

Grafana는 이제 [백엔드 플러그인](https://grafana.com/developers/plugin-tools/key-concepts/backend-plugins/)을 공식적으로 지원하며, 처음 도입되는 플러그인 유형은 데이터 소스 플러그인을 위한 백엔드 컴포넌트입니다. 데이터 소스 플러그인에 선택적으로 백엔드 컴포넌트를 추가하고 거기에 쿼리 로직을 구현하면 Grafana에서 해당 플러그인의 경보가 자동으로 활성화됩니다. 7.0 릴리스에서는 [Go](https://golang.org/)로 백엔드 플러그인을 만들 수 있게 하고 그 과정을 단순하게 해 주는 [Grafana Plugin SDK for Go](https://grafana.com/developers/plugin-tools/key-concepts/backend-plugins/grafana-plugin-sdk-for-go)를 도입합니다.

새로운 메트릭 및 상태 확인 기능으로 플러그인을 모니터링할 수 있습니다. 새로운 리소스(Resources) 기능을 사용하면 백엔드 컴포넌트가 JSON 같은 시계열이 아닌 데이터나 이미지 같은 정적 리소스를 반환할 수 있어, Grafana를 새로운 용도로 활용할 길이 열립니다.

이번 릴리스에서는 백엔드 플러그인의 비공식 첫 번째 버전을 사용 중단하며, 이 버전은 향후 릴리스에서 제거될 예정입니다.

자세히 알아보려면 [개요](https://grafana.com/developers/plugin-tools/key-concepts/backend-plugins/)부터 시작하세요. 그런 다음 이 [튜토리얼](https://grafana.com/developers/plugin-tools/tutorials/build-a-data-source-backend-plugin)에서 데이터 소스 플러그인의 백엔드를 만들고 [Grafana 경보](../alerting/index.md)와 함께 사용하도록 활성화하는 방법을 배울 수 있습니다. Grafana v7.0 릴리스 이후 공개될 추가 문서와 튜토리얼도 계속 지켜봐 주세요.

## 새로운 튜토리얼

Grafana를 시작하는 데 도움이 되도록 완전히 새로운 튜토리얼 플랫폼을 출시했습니다. 앞으로 더 많은 튜토리얼로 플랫폼을 계속 확장할 예정이며, 지금 바로 사용해 볼 수 있는 튜토리얼 몇 가지는 다음과 같습니다.

- [Grafana 기초](https://grafana.com/tutorials/grafana-fundamentals/)
- [사용자와 팀 만들기](https://grafana.com/tutorials/create-users-and-teams/)
- [패널 플러그인 만들기](https://grafana.com/tutorials/build-a-panel-plugin/)
- [데이터 소스 플러그인 만들기](https://grafana.com/tutorials/build-a-data-source-plugin/)

## Metrictank 쿼리의 롤업 표시기

[그림: Metrictank 롤업 메타데이터](https://grafana.com/static/img/docs/v70/metrictank_rollup_metadata.png)

데이터의 카디널리티와 시간 범위에 따라 MetricTank는 롤업된(집계된) 데이터를 반환할 수 있습니다. 아홉 개의 그래프 중 한두 개만 롤업되는 것처럼 알아차리기 어려울 수도 있습니다. 새로운 롤업 표시기는 패널 제목에 표시되며, Metrictank 쿼리 결과와 그 롤업에 대한 광범위한 메타데이터와 통계를 검사할 수도 있습니다.

<div class="clearfix"></div>

## 호환성을 깨는 변경 - PhantomJS 제거

[PhantomJS](https://phantomjs.org/)는 대시보드와 패널의 이미지를 렌더링하는 데 사용되어 왔으며 Grafana v2.0부터 Grafana에 포함되어 있었습니다. 그 이후로 관련 버그와 보안 문제가 많았는데, 주된 이유는 PhantomJS가 최신 웹 기술을 지원하는 데 어려움을 겪었기 때문입니다. 여러 해 동안 Grafana에서 PhantomJS 지원을 유지하는 일은 악몽과 같았습니다. PhantomJS 지원 제거는 Grafana 프로젝트에서 우선순위가 높은 일이었으며, 2018년 3월 PhantomJS 관리자가 프로젝트의 종료를 [발표](https://github.com/ariya/phantomjs/issues/15344)하면서 더욱 절실해졌습니다.

그 이후로 PhantomJS를 제거하기 위해 노력해 왔습니다. Grafana v6.4가 출시된 2019년 10월에 PhantomJS의 사용 중단을 [발표](https://grafana.com/blog/2019/10/02/grafana-v6.4-released/#phantomjs-deprecation)했습니다. Grafana v7.0은 모든 PhantomJS 지원을 제거하므로, Grafana 배포판에는 더 이상 내장 이미지 렌더러가 포함되지 않습니다.

PhantomJS를 대체하기 위해 [Grafana Image Renderer 플러그인](https://grafana.com/grafana/plugins/grafana-image-renderer)을 개발했습니다. 이 플러그인은 백엔드에서 실행되며 헤드리스 Chromium/Chrome을 사용하여 패널과 대시보드를 PNG 이미지로 렌더링합니다. [Grafana Image Renderer 플러그인](https://grafana.com/grafana/plugins/grafana-image-renderer)은 Grafana와 나란히 자체 프로세스에서 실행되는 Grafana 플러그인으로 설치하거나, Docker를 사용하거나 독립 실행형 애플리케이션으로 호스팅되는 외부 HTTP 서비스로 실행할 수 있습니다.

추가 안내는 문서의 [이미지 렌더링](https://grafana.com/docs/grafana/latest/setup-grafana/image-rendering/)을 읽어 보세요.

## Explore의 쿼리 기록, 베타 종료

쿼리 기록 기능을 사용하면 이전에 Explore에서 실행한 쿼리를 보고 상호작용할 수 있습니다. 쿼리를 Explore 쿼리 편집기에 추가하고, 댓글을 작성하고, URL 링크를 만들어 공유하고, 자주 쓰는 쿼리에 별표를 표시하는 등 많은 작업을 할 수 있습니다. 별표 표시한 쿼리는 Starred 탭에 표시되므로, 자주 실행하는 쿼리를 처음부터 입력하지 않고 더 쉽게 재사용할 수 있습니다.

이 기능은 Grafana 6.7에서 베타 기능으로 출시되었습니다. 피드백이 매우 긍정적이었으며, 7.0 릴리스에서는 베타를 벗어났습니다. 쿼리 기록에 대한 자세한 내용은 [Explore](../visualizations/explore/index.md)를 참고하세요.

## Stackdriver 데이터 소스의 Service Monitoring 지원

Google Cloud Platform(GCP)의 [Service monitoring](https://cloud.google.com/service-monitoring)을 사용하면 GCP 서비스의 서비스 수준 목표(SLO)를 기준으로 모니터링할 수 있습니다. Stackdriver 데이터 소스의 새로운 SLO 쿼리 빌더를 사용하면 Grafana에 SLO 데이터를 표시할 수 있습니다. 자세한 내용은 [Stackdriver 데이터 소스 문서](../datasources/google-cloud-monitoring/index.md#slo-service-level-objective-queries)를 읽어 보세요.

## 시간대 지원

이제 대시보드에서 날짜와 시간 값을 표시하는 데 사용하는 [시간대](../visualizations/dashboards/manage-dashboards/index.md#dashboard-time-settings)를 재정의할 수 있습니다. 이 기능의 이점 하나는 모니터링하는 서비스나 시스템의 현지 시간대를 지정할 수 있다는 것으로, 여러 시간대에 걸쳐 운영되는 시스템이나 서비스를 모니터링할 때 도움이 됩니다.

## Azure Log Analytics의 경보와 딥 링크

Azure Monitor 데이터 소스는 여러 Azure 서비스를 지원합니다. 이제 이 데이터 소스의 Log Analytics 쿼리도 경보를 지원합니다(Azure Monitor와 Application Insights는 이미 경보를 지원했습니다).

새로운 기능은 [그래프 패널에서 Azure Portal의 Log Analytics 쿼리 편집기로 연결되는 딥 링크](../datasources/azure-monitor/index.md#deep-link-from-grafana-panels-to-the-log-analytics-query-editor-in-azure-portal)입니다. 패널에서 시계열을 클릭하면 View in Azure Portal 링크가 있는 컨텍스트 메뉴가 표시됩니다. 이 링크를 클릭하면 Azure Portal에서 Azure Log Analytics 쿼리 편집기가 열리고 Grafana 패널의 쿼리가 실행됩니다.

## Grafana Enterprise

Grafana Enterprise는 대기업과 대규모 Grafana 설치 환경의 문제를 해결하는 데 중점을 둡니다. 그리고 Grafana 7.0에서는 Grafana를 대규모로 사용할 때 가장 흔한 문제 중 하나를 드디어 해결합니다.

여기에는 다음과 같은 문제가 포함됩니다.

- 대시보드가 너무 많은데, 알맞은 대시보드를 어떻게 찾나요?
- 인기 있는 대시보드를 찾는 방법
- 오류가 있는 대시보드를 찾는 방법
- 사용되지 않는 대시보드를 식별하는 방법
- 이 대시보드를 만든 사람이나 마지막으로 본 사람은 누구인가요?

[그림: 대시보드 인사이트 사용자](https://grafana.com/static/img/docs/v70/dashboard_insights_users.png)

### 사용 인사이트와 접속 상태 표시기

이번 릴리스에는 새로운 사용 분석 엔진을 기반으로 하는 일련의 기능이 포함되어 있습니다. 이 'Grafana에 관한 Grafana' 기능은 대규모 고객이 사용자, 대시보드, 데이터 소스의 동작과 활용도를 더 잘 파악하는 데 도움이 됩니다. 개선된 [대시보드 검색](../visualizations/dashboards/assess-dashboard-usage/index.md#sort-dashboards-by-using-insights-data)을 사용하면 대시보드를 사용량과 오류로 정렬할 수 있습니다. 사용자가 대시보드를 열면 같은 대시보드를 보고 있는 다른 사람을 알려 주는 [접속 상태 표시기](../visualizations/dashboards/assess-dashboard-usage/index.md#presence-indicator)가 보입니다. 마지막으로 [대시보드 인사이트](../visualizations/dashboards/assess-dashboard-usage/index.md#dashboard-insights)를 사용하면 최근 대시보드 사용 현황을 볼 수 있습니다.

[그림: Grafana Enterprise - 접속 상태 표시기](https://grafana.com/static/img/docs/v70/presence_indicator.jpg)

### SAML 역할 및 팀 동기화

역할 동기화와 팀 동기화를 추가하여 Grafana Enterprise의 SAML 지원을 개선했습니다. 이 기능을 사용하는 방법에 대한 자세한 내용은 [SAML 팀 동기화 문서](../setup-grafana/configure-access/configure-authentication/saml/index.md#configure-team-sync)를 읽어 보세요.

### Okta OAuth 팀 동기화

Okta에 팀 동기화를 지원하는 자체 공급자가 생겼습니다. 자세한 내용은 [Okta 문서](../setup-grafana/configure-access/configure-authentication/okta/index.md)를 읽어 보세요.

## 변경 이력

새 기능, 변경 사항, 버그 수정의 전체 목록은 [CHANGELOG.md](https://github.com/grafana/grafana/blob/main/CHANGELOG.md)를 확인하세요.
