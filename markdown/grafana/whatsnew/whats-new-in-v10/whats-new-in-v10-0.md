<!-- 원문: https://grafana.com/docs/grafana/latest/whatsnew/whats-new-in-v10/whats-new-in-v10-0/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana v10.0의 새로운 기능

Grafana 10.0을 소개합니다! 검색과 탐색, 대시보드와 시각화, 보안과 인증의 변경 사항을 알아보려면 계속 읽어 보세요.

이번 릴리스의 모든 변경 사항에 대한 더 자세한 내용은 [변경 로그](https://github.com/grafana/grafana/blob/main/CHANGELOG.md)를 참고하세요. v10.0으로 업그레이드할 때 권장하는 구체적인 단계는 [업그레이드 가이드](https://archive.grafana.com/docs/grafana/v10.0/upgrade-guide/upgrade-v10.0/)를 확인하세요.

## 호환성을 깨는 변경 사항

Grafana v10.0에서는 더 확신을 가지고 업그레이드할 수 있도록 [호환성을 깨는 변경 사항](https://archive.grafana.com/docs/grafana/v10.0/breaking-changes/breaking-changes-v10-0/) 목록도 제공합니다. 이러한 변경 사항에 대한 정보와 진행 방법에 대한 안내는 [Grafana v10.0의 호환성을 깨는 변경 사항](https://archive.grafana.com/docs/grafana/v10.0/breaking-changes/breaking-changes-v10-0/)을 참고하세요.

## 상관관계

*Grafana의 모든 에디션에서 공개 프리뷰로 제공됩니다.*

이제 여러 데이터 소스의 컨텍스트를 Explore 환경으로 가져올 수 있습니다. 상관관계(Correlations)는 기존 데이터 링크 기능을 확장한 것으로, 이제 어떤 데이터 소스에서든 다른 어떤 데이터 소스로든 연결할 수 있습니다.

상관관계를 사용하면 한 데이터 소스에서 다른 데이터 소스로 매끄럽게 이동할 수 있습니다. 서로 다른 데이터 소스 간의 관계를 정의해 두면, Explore를 사용할 때 한 데이터 소스의 관련 필드 옆에 있는 버튼을 클릭하기만 하면 Grafana가 다른 데이터 소스에서 해당하는 쿼리를 실행합니다.

상관관계는 현재 프리뷰 상태입니다. 따라서 프로덕션 환경이 아닌 테스트 또는 개발 인스턴스에서만 활성화하는 것을 권장합니다.

상관관계를 사용해 보려면 `correlations` 기능 토글을 활성화하세요. Grafana Cloud를 사용 중이고 이 기능을 활성화하려면 고객 지원에 문의하세요.

이후 릴리스에서는 더 간소화된 사용자 환경을 제공하기 위해 상관관계의 사용자 인터페이스를 다듬고 개선할 예정입니다.

## Scenes

*Grafana의 모든 에디션에서 공개 프리뷰로 제공됩니다.*

Scenes는 Grafana 플러그인 개발자가 Grafana 앱 플러그인에 멋진 대시보드형 환경을 손쉽게 구축할 수 있게 해 주는 Grafana의 새로운 프런트엔드 라이브러리입니다. Scenes를 사용하면 템플릿 변수 지원, 유연한 레이아웃, 동적 패널 렌더링 등을 모두 갖추고 Grafana 대시보드 환경을 그대로 재현하는 앱을 쉽게 만들 수 있습니다.

사용해 보려면 [@grafana/scenes](https://github.com/grafana/scenes) 저장소로 이동하세요.

자세히 알아보려면 [Scenes 문서](https://grafana.github.io/scenes/)를 참고하세요.

## 하위 폴더

*Grafana의 모든 에디션에서 공개 프리뷰로 제공됩니다.*

이제 Grafana에서 대시보드와 경보를 정리하기 위한 하위 폴더를 만들어 볼 수 있습니다. 개발 환경에서 이 새로운 기능을 활성화하여 하위 폴더를 만들고, 읽고, 업데이트하고, 삭제할 수 있으며, 이를 통해 사업부, 부서, 팀별로 리소스를 더 쉽게 분류할 수 있습니다.

역할 기반 접근 제어(RBAC)를 사용하여 권한을 설정할 수도 있습니다. 폴더 권한은 상위 폴더에서 상속되어 아래로 전파되므로 접근 관리가 간소화됩니다.

하위 폴더를 추가하는 기능은 현재 프리뷰 상태이며, 이후 릴리스에서 더 많은 기능이 제공될 예정입니다. 여기에는 Terraform을 사용한 하위 폴더 만들기와, Grafana UI를 통해 리소스를 만들고 이동할 때 전체 폴더 트리를 표시하는 기능이 포함됩니다. 이 기능은 프로덕션 환경이 아닌 테스트 또는 개발 인스턴스에서만 활성화하는 것을 권장합니다.

하위 폴더 만들기를 시작하려면 `nestedFolders` 기능 토글을 활성화하세요. Grafana Cloud를 사용 중이고 이 기능을 활성화하려면 고객 지원에 문의하세요.

[그림: Grafana의 하위 폴더](https://grafana.com/media/docs/grafana/screenshot-grafana-10.0-nested-folders-2.png)

## 대시보드와 시각화

### Canvas 패널 정식 출시(GA)

*Grafana의 모든 에디션에서 정식 출시됩니다.*

Canvas 패널을 공개 프리뷰에서 정식 출시로 전환합니다. 지난 몇 달 동안 요소 간에 연결선을 그리는 기능, 데이터에 따라 연결선의 색상과 크기를 지정하는 기능, 데이터 링크를 추가하는 기능 등 패널에 여러 개선 사항을 도입했습니다. Canvas를 Grafana 핵심 패널 라이브러리의 정식 구성원으로 포함하게 되어 기쁩니다. 패널에 대해 자세히 알아보려면 [Canvas 문서](../../visualizations/panels-visualizations/visualizations/canvas/index.md)를 참고하세요. [Canvas에 대한 최신 블로그 게시물](https://grafana.com/blog/2023/05/11/use-canvas-panels-to-customize-visualizations-in-grafana/)도 확인해 보세요.

[그림: Canvas 서비스 그래프](https://grafana.com/media/docs/grafana/screenshot-grafana-10-0-canvas-service-graph.png)

### 새로운 Trend 패널

*Grafana의 모든 에디션에서 실험적 기능으로 제공*

Trend 패널을 사용하면 x축이 시간이 아닌 숫자인 추세를 표시할 수 있습니다. 이 실험적 패널은 Time series 패널이나 XY Chart 패널로 해결되지 않던 부족한 부분을 채워 줍니다. 예를 들어 함수 그래프, rpm/토크 곡선, 수요/공급 관계 등을 그릴 수 있습니다. Trend 패널에 대해 자세히 알아보려면 [Trend 문서](../../visualizations/panels-visualizations/visualizations/trend/index.md)를 참고하세요.

[그림: Trend 엔진 출력 및 토크 곡선](https://grafana.com/media/docs/grafana/screenshot-grafana-10-0-trend-panel-new-colors.png)

### 새로운 Datagrid 패널

*Grafana의 모든 에디션에서 실험적 기능으로 제공*

Datagrid는 Grafana 대시보드 안에서 데이터를 편집할 수 있는 새로운 패널입니다. 데이터 소스에서 가져온 데이터를 세밀하게 조정하거나 처음부터 자신만의 데이터셋을 만들고, 이를 대시보드에서 사용하여 패널을 실시간으로 업데이트할 수 있는 스프레드시트 같은 뷰가 있다고 상상해 보세요. Datagrid가 바로 그런 기능을 제공합니다. Datagrid 패널을 다른 패널이 다른 데이터를 보강하는 데 사용하는 데이터 소스로 활용할 수도 있습니다.

현재 Grafana 버전 10.0의 Datagrid 패널은 다음 기능을 지원합니다.

- 행과 열 만들기 및 삭제
- 데이터와 열 머리글 편집 또는 삭제
- 검색 기능
- 열 고정
- 그리드 선택 작업(복사/붙여넣기/삭제)
- 드래그할 수 있는 열과 행
- 데이터 소스에서 데이터를 가져올 때 시리즈 선택

이후 릴리스에서도 사용자 환경을 더욱 개선하기 위해 Datagrid 패널에 기능을 계속 추가할 예정입니다.

### 스프레드시트를 Grafana로 드래그 앤드 드롭하기

*Grafana의 모든 에디션에서 실험적 기능으로 제공*

Grafana에서 로컬 데이터를 보는 일이 그 어느 때보다 쉬워졌습니다. 드래그 앤드 드롭을 소개합니다.
드래그 앤드 드롭 기능을 사용하면 csv, Excel 또는 numbers 파일을 Grafana 데이터 소스의 쿼리 편집기로 끌어다 놓기만 하면 업로드할 수 있습니다.

드래그 앤드 드롭을 사용해 보려면 `editPanelCSVDragAndDrop` 기능 토글을 활성화하세요.

Grafana 버전 10.0부터 드래그 앤드 드롭은 다음 시나리오를 지원합니다.

- 패널 편집기로 파일 드래그 앤드 드롭
- 패널 편집기의 파일 교체
- 기본 테이블 패널 생성

드래그 앤드 드롭한 파일의 데이터는 대시보드 JSON에 저장되며 파일 크기는 1MB로 제한됩니다. 드래그 앤드 드롭 기능에 대해 자세히 알아보려면 공식 문서를 참고하세요.

### 더 쉬워진 데이터 소스 선택

*Grafana의 모든 에디션에서 정식 출시됩니다.*

데이터 소스와 대시보드 패널 같은 개념은 이해하기 어렵고, Grafana의 "빈 상태"에서 데이터를 표시하는 작동하는 대시보드까지 가는 것이 힘들 수 있습니다. 최신 개선 사항은 최근 사용한 항목을 우선하고 레이블과 보충 설명을 제공하여 Grafana에서 이상적인 데이터 소스를 선택하는 과정을 간소화합니다.

이 흐름을 통해 데이터 소스 선택이 크게 간소화되어, 사용 가능한 데이터 소스를 명확하게 한눈에 볼 수 있고 필요할 때 새로운 데이터 소스에 빠르게 연결할 수 있습니다.

[동영상](https://grafana.com/media/docs/grafana/screen-recording-ds-picker-whats-new-10-final.mp4)

### Time series의 시간 영역 지원

*Grafana의 모든 에디션에서 정식 출시됩니다.*

Time series 패널에 시간 영역을 추가하는 기능을 구현했습니다. 시간 영역은 더 풍부한 맥락을 제공하여, 근무 주간을 표시하기 위한 월요일부터 금요일까지처럼 특정 요일을 데이터와 나란히 강조 표시할 수 있게 합니다. 시간 영역은 밤, 근무 시간 또는 매일에 대해 정의하려는 무엇이든 하루의 특정 부분을 강조 표시하는 데에도 유용합니다. 이를 통해 하루 중 어느 시간대인지 빠르게 파악하거나 시계열에서 강조 표시된 부분을 무시할 수 있습니다.

자세히 알아보려면 [시간 영역 문서](../../visualizations/dashboards/build-dashboards/annotate-visualizations/index.md#add-time-regions)를 참고하세요.

[그림: 시간 영역](https://grafana.com/media/docs/grafana/screenshot-grafana-10-0-time-regions.png)

### 주석 필터링

*Grafana의 모든 에디션에서 정식 출시됩니다.*

이제 대시보드 주석을 필터링하여 모든 패널 또는 선택한 패널에 주석을 적용하거나, 선택한 패널을 제외할 수 있습니다.

자세히 알아보려면 [주석 쿼리 추가에 대한 문서](../../visualizations/dashboards/build-dashboards/annotate-visualizations/index.md#add-new-annotation-queries)를 참고하세요.

[그림: 주석 필터링](https://grafana.com/media/docs/grafana/screenshot-grafana-10-0-annotation-filtering.png)

### 새롭게 디자인하고 개선한 로그 컨텍스트

*Grafana의 모든 에디션에서 정식 출시됩니다.*

Grafana의 로그 컨텍스트 기능을 개선하여 더 매끄럽고 일관된 사용자 환경을 제공합니다. 업데이트된 사용자 인터페이스 덕분에 로그 컨텍스트에서도 다른 로그 패널과 같은 수준의 기능과 사용성을 기대할 수 있습니다.

특히 로그 컨텍스트 환경을 간소화하는 다음과 같은 새로운 기능을 추가했습니다.

- 작업이 포함된 로그 세부 정보. 줄을 쉽게 복사할 수 있는 **Copy** 버튼과 선택한 레이블만 표시하는 눈 아이콘이 포함되어 있어, 로그 컨텍스트 섹션을 벗어나지 않고 특정 정보에 집중할 수 있습니다.
- 긴 텍스트 줄을 자동으로 줄바꿈하여 로그 컨텍스트에서 바로 로그 항목의 컨텍스트를 더 쉽게 읽고 분석할 수 있는 **Wrap Lines** 토글.
- Explore의 분할 화면에서 로그 항목의 컨텍스트 쿼리를 실행하는 **Open in split view** 버튼.
- Loki 전용: 레이블을 선택하고 제거하여 컨텍스트 쿼리를 쉽게 다듬을 수 있는 빠른 필터 메뉴.

[그림: Grafana 로그 컨텍스트](https://grafana.com/media/docs/grafana/log-context-loki-2-whats-new-10-0-.png)

이러한 개선으로 Grafana에서 로그 컨텍스트를 사용하는 작업이 더 직관적이고 효율적으로 바뀌어, 궁극적으로 전반적인 사용자 환경이 향상됩니다.

### Explore에서 여러 데이터 소스 쿼리하기

*Grafana의 모든 에디션에서 정식 출시됩니다.*

이제 Explore에서 여러 데이터 소스를 동시에 쿼리할 수 있습니다. 데이터 소스 선택기에서 "Mixed"를 선택하고 각 쿼리의 데이터 소스를 지정하세요.

Grafana Open Source 또는 Enterprise를 사용하는 경우 `exploreMixedDatasource` 기능 토글을 사용하여 이 기능을 비활성화할 수 있습니다.

## 공개 대시보드

*Grafana의 모든 에디션에서 공개 프리뷰로 제공됩니다.*

공개 대시보드를 사용하면 상대방이 Grafana에 로그인하지 않아도 누구와든 Grafana 대시보드를 공유할 수 있습니다. 이는 대시보드를 전 세계에 공개하려는 경우에 유용합니다.

이번 업데이트에서는 다음과 같이 개선했습니다.

- 공개 대시보드 설정에서 시간 선택기와 주석을 켜거나 끌 수 있습니다.
- **Dashboards > Public dashboards**에서 모든 공개 대시보드의 목록을 볼 수 있습니다.
- 새로운 모달 디자인과 일시 중지 페이지 및 찾을 수 없음 페이지로 사용자 인터페이스가 개선되었습니다.
- 접힌 행, 숨겨진 쿼리, 패널 확대에 대한 지원을 추가했습니다.

사용해 보려면 `publicDashboards` 기능 토글을 활성화하세요. Grafana Cloud를 사용 중이고 이 기능을 활성화하려면 고객 지원에 문의하세요.

자세히 알아보려면 [공개 대시보드 문서](../../visualizations/dashboards/share-dashboards-panels/shared-dashboards.md)를 참고하세요.

### 공개 대시보드 인사이트

*Grafana Enterprise, Cloud Pro, Cloud Advanced에서 공개 프리뷰로 제공됩니다.*

공개 대시보드 인사이트는 공개 대시보드 사용에 대한 유용한 정보를 제공합니다. 일일 쿼리 수, 최근 30일간의 조회 수, 최근 30일간의 오류 수 같은 중요한 메트릭에 쉽게 접근하여 볼 수 있습니다.

사용해 보려면 `publicDashboards` 기능 토글을 활성화하세요. Grafana Cloud를 사용 중이고 이 기능을 활성화하려면 고객 지원에 문의하세요.

### 공개 대시보드의 이메일 공유

*Cloud Pro와 Cloud Advanced에서 공개 프리뷰로 제공됩니다.*

이메일 공유 기능을 사용하면 공개 대시보드를 쉽게 공유하면서 특정 개인에게만 보이도록 할 수 있습니다. 이메일 주소를 추가하면 해당 사용자는 대시보드에 접근할 수 있는 일회용 링크를 받습니다. 이를 통해 공개 대시보드를 볼 수 있는 사람을 더 잘 제어할 수 있습니다.

또한 **Administration > Users**에 **Public dashboard users** 탭을 추가하여, 이메일 공유를 통해 공개 대시보드에 접근한 사용자 목록을 볼 수 있습니다.

사용해 보려면 고객 지원에 문의하세요.

!!! note

    이 기능은 정식 출시로 전환된 후 활성 사용자 수에 따라 비용이 부과됩니다.

자세히 알아보려면 [공개 대시보드 문서](../../visualizations/dashboards/share-dashboards-panels/shared-dashboards.md)를 참고하세요.

## 인증과 권한 부여

### Grafana UI에서 SAML 공급자 설정하기

*Grafana Enterprise, Cloud Pro, Cloud Advanced에서 정식 출시됩니다.*

이제 새로운 사용자 인터페이스를 사용하여 SAML을 설정할 수 있어 그 과정이 그 어느 때보다 쉽고 편리해졌습니다.
새로운 사용자 인터페이스(UI)를 사용하면 Grafana를 다시 시작하지 않고도 SAML을 설정할 수 있고, [역할 기반 접근 제어(RBAC)](../../administration/roles-and-permissions/access-control/index.md)를 사용하여 설정 UI에 대한 접근을 제어할 수 있으므로 과정이 훨씬 빠르고 효율적입니다.

SAML UI는 Grafana Enterprise, Cloud Pro, Advanced에서 사용할 수 있습니다. 명확한 지침과 유용한 안내 메시지로 과정을 이끌어 주므로 사용하기 쉽습니다.

Grafana UI를 사용하여 SAML을 설정하는 방법에 대한 자세한 내용은 [Grafana 사용자 인터페이스를 사용하여 SAML 인증 설정하기](../../setup-grafana/configure-access/configure-authentication/saml/saml-ui/index.md)를 참고하세요.

### 대소문자를 구분하지 않는 사용자 이름과 이메일 주소

*Grafana의 모든 에디션에서 정식 출시됩니다.*

이제 사용자 이름과 이메일 주소의 대소문자를 구분하지 않으므로, 로그인하거나 계정을 만들 때 더 이상 대소문자에 신경 쓸 필요가 없습니다.

앞으로는 사용자 이름이나 이메일 주소를 대문자로 입력하든, 소문자로 입력하든, 둘을 섞어 입력하든 Grafana가 동일하게 취급합니다. 이를 통해 로그인 과정이 간소화되고, 인증 공급자를 변경할 때 오타와 ID 충돌이 발생할 위험이 줄어듭니다.

잠재적인 사용자 ID 충돌을 처리하는 데 도움이 되도록 [Grafana CLI 사용자 ID 충돌 해결 도구](https://grafana.com/blog/2022/12/12/guide-to-using-the-new-grafana-cli-user-identity-conflict-tool-in-grafana-9.3/)를 만들었으며, 이 도구는 Grafana 버전 9.3부터 사용할 수 있습니다.

!!! note

    MySQL을 데이터베이스로 사용하여 Grafana를 실행하는 경우, MySQL 사용자는 이미 대소문자를 구분하지 않고 처리되었으므로 이 변경의 영향을 받지 않습니다.

## 트레이싱

### 트레이스의 스팬 필터링

*Grafana Cloud Free, Cloud Pro, Cloud Advanced에서 공개 프리뷰로 제공됩니다.*

이제 스팬 필터링을 사용하여 많은 수의 스팬으로 구성된 트레이스를 훨씬 더 효율적으로 다룰 수 있습니다.

스팬 필터는 트레이스 뷰 위에 있으며, 트레이스 뷰에 표시되는 스팬을 필터링할 수 있게 합니다. 필터를 더 많이 추가할수록 스팬이 더 구체적으로 필터링됩니다.

현재 다음 필터를 하나 이상 추가할 수 있습니다.

- 서비스 이름
- 스팬 이름
- 지속 시간
- 태그(태그, 프로세스 태그, 로그 필드 포함)

스팬 필터링은 현재 프리뷰 상태입니다. 따라서 프로덕션 환경이 아닌 테스트 또는 개발 인스턴스에서만 활성화하는 것을 권장합니다.

사용해 보려면 `newTraceViewHeader` 기능 토글을 활성화하세요. 이 기능은 Grafana Cloud에서 기본적으로 활성화되어 있습니다.

### OpenTracing을 대체하는 OpenTelemetry

*Grafana의 모든 에디션에서 정식 출시됩니다.*

Grafana 버전 8.4에서 OpenTelemetry로 마이그레이션하는 작업을 시작했습니다. 이제 OpenTracing을 제거하고, 아직 OpenTracing을 설정해 둔 사용자를 위해 내부적으로 OpenTelemetry로 대체합니다. 이 변경은 이전 버전과 호환되므로 아무것도 변경할 필요가 없으며 기능은 이전과 같이 계속 작동합니다.

## 데이터 소스

### Azure Monitor 데이터 소스

*Grafana의 모든 에디션에서 정식 출시됩니다.*

이제 Azure Monitor 데이터 소스가 Application Insights 트레이스의 시각화를 지원합니다. 새로운 쿼리 유형인 `Traces`가 서비스 목록에 추가되었습니다. 이를 Application Insights 리소스에 사용하여 테이블 형식과 내장 Traces 시각화 모두로 트레이스를 쿼리하고 시각화할 수 있습니다.

여기에는 데이터 소스에 설정된 주체가 접근할 수 있는 모든 Application Insights 리소스에서 트레이스 ID를 상호 연관시키는 새로운 Azure API에 대한 지원도 포함됩니다. 이 기능을 지원하기 위해, `Operation ID`를 사용하여 Application Insights 리소스를 쿼리하거나 이벤트 유형과 트레이스에서 사용할 수 있는 프로퍼티의 일부를 기준으로 데이터를 시각화하고 필터링할 수 있는 새로운 쿼리 빌더가 추가되었습니다.

### Prometheus 대시보드 성능 개선

*Grafana Open Source에서 실험적 기능으로 제공됩니다.*

이제 Prometheus 데이터 소스가 델타(증분) 쿼리를 지원합니다. 이 방식에서는 데이터 프레임의 값을 캐시하고 이를 활용해 이후 요청을 수정함으로써, 현재 시각 기준 상대(즉, "now"까지 쿼리하는 모든 대시보드) 쿼리를 사용하는 대시보드에서 중복된 값을 요청하지 않도록 합니다. 이 기능은 아직 실험적이므로 기본적으로 비활성화되어 있지만, Prometheus 데이터 소스 설정에서 활성화하고 설정할 수 있습니다.

이 업데이트는 네트워크 부하를 줄이고 현재 시각 기준 상대 대시보드의 속도를 높이며, 특히 많은 데이터를 반환하는 대시보드에서 효과가 큽니다.

### Phlare의 이름을 Grafana Pyroscope로 변경

*Grafana의 모든 에디션에서 정식 출시됩니다.*

Phlare 프로젝트와 Pyroscope 프로젝트를 통합하는 작업의 일환으로 Phlare 데이터 소스의 이름을 *Grafana Pyroscope* 데이터 소스로 변경했습니다. 이 데이터 소스는 Phlare와 Pyroscope 백엔드를 모두 지원합니다. 데이터 소스의 기존 인스턴스는 영향을 받지 않습니다. 데이터 소스의 새 인스턴스를 만들 때 설정 페이지에서 백엔드 유형이 자동으로 감지되며, 수동으로 선택할 수도 있습니다.

### 데이터 플레인

*Grafana의 모든 에디션에서 정식 출시됩니다.*

이제 데이터의 생산자와 소비자 사이에 데이터 플레인 계층을 만들기 위해 데이터 유형을 정의하고 있습니다. 데이터 유형을 Grafana 플랫폼의 일부로 정의함으로써, 플러그인 및 애플리케이션 개발자는 이러한 데이터 유형을 사용하여 플랫폼 전반에서 더 안정적인 상호 운용성을 확보할 수 있습니다.

자세히 알아보기:

- [데이터 플레인 계약 - 기술 사양](https://grafana.com/developers/dataplane/)
- [유형이 지정된 데이터 프레임 예시와 이를 테스트에서 사용하기 위한 Go 라이브러리](https://github.com/grafana/dataplane/tree/main/examples)
- [데이터 플레인 데이터를 읽고 쓰기 위한 Go 라이브러리](https://github.com/grafana/dataplane/tree/main/sdata)

## Alerting

*모든 Alerting 기능은 Grafana의 모든 에디션에서 정식 출시됩니다.*

### 상태 기록 뷰

개선된 상태 기록 뷰를 사용하여 시간에 따라 경보 인스턴스가 어떻게 동작하는지 파악하세요. 상태 변경이 발생한 시점, 이전 상태, 현재 상태, 같은 시점에 상태가 변경된 다른 경보 인스턴스, 변경을 트리거한 쿼리 값에 대한 정보를 볼 수 있습니다.

[그림: 상태 기록 뷰](https://grafana.com/media/docs/alerting/state-history.png)

### 알림 템플릿 미리 보기

수신 지점에서 알림 템플릿을 사용하기 전에 어떻게 보일지 미리 확인하세요.

[그림: 알림 템플릿 미리 보기](https://grafana.com/media/docs/alerting/template-preview.png)

## 보안

### Trusted Types 지원

*Grafana의 모든 에디션에서 실험적 기능으로 제공됩니다.*

[trusted types](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Security-Policy/trusted-types)를 사용하면 명시적으로 새니타이즈를 수행하지 않은 서드파티 라이브러리나 플러그인의 새니타이즈를 포함하여 XSS 취약점의 위험을 줄일 수 있습니다.

이 기능을 보고 전용 모드로 사용하려면 다음과 같이 합니다.

- 설정에서 `content_security_policy_report_only`를 활성화합니다.
- `content_security_policy_report_only_template`에 `require-trusted-types-for 'script';`를 추가합니다.

강제 적용 모드로 사용하려면 다음과 같이 합니다.

- 설정에서 `content_security_policy`를 활성화합니다.
- `content_security_policy_template`에 `require-trusted-types-for 'script';`를 추가합니다.

이는 브라우저 지원이 제한적인 실험적 웹 기술입니다.

### 프라이빗 데이터 소스 연결

*Grafana Cloud Pro와 Advanced에서 공개 프리뷰로 제공됩니다.*

MySQL 데이터베이스, Prometheus 인스턴스, Elasticsearch 클러스터 같은 일부 데이터 소스는 온프레미스 네트워크나 AWS, GCP, Azure에서 실행되는 가상 프라이빗 클라우드(VPC) 같은 프라이빗 네트워크에서 실행됩니다.

Grafana Cloud에서 이러한 데이터 소스를 쿼리하려면 프라이빗 네트워크를 일정 범위의 IP 주소에 열어야 했으며, 이는 많은 IT 보안 팀에서 애초에 받아들일 수 없는 방법이었습니다. 문제는 네트워크를 노출하지 않고 Grafana Cloud에서 프라이빗 데이터에 어떻게 연결하느냐입니다.

그 답은 이제 Grafana Cloud Pro와 Advanced에서 공개 프리뷰로 제공되는 프라이빗 데이터 소스 연결(Private Data Source Connect, PDC)입니다. PDC는 SOCKS over SSH를 사용하여 네트워크에 배포하는 경량 PDC 에이전트와 Grafana Cloud 스택 간에 안전한 연결을 설정합니다. PDC는 네트워크 연결을 전적으로 사용자가 제어할 수 있게 합니다. 설정과 관리가 쉽고, 업계 표준 보안 프로토콜을 사용하며, 여러 퍼블릭 클라우드 공급업체와 다양한 보안 네트워크에서 작동합니다. 자세한 내용은 [프라이빗 데이터 소스 연결 문서](https://grafana.com/docs/grafana-cloud/data-configuration/configure-private-datasource-connect)에서 알아보세요.

## 플러그인

### 앱 플러그인에서 react-router v6 사용 가능

앱 플러그인에서 `react-router` v6을 사용할 수 있도록 지원을 추가했습니다. 다만 v10보다 이전의 최소 Grafana 버전을 지원해야 하는 플러그인을 위해 `react-router` v5 사용도 계속 지원합니다. 자세한 내용은 [react-router 마이그레이션 가이드](https://grafana.com/developers/plugin-tools/migration-guides/update-from-grafana-versions/migrate-9_x-to-10_x#update-to-react-router-v6)를 참고하세요.
