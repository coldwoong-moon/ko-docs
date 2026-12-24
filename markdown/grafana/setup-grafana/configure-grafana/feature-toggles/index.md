<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/feature-toggles/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 기능 토글 설정하기

기능 플래그라고도 하는 기능 토글을 사용하여 Grafana의 기능을 활성화하거나 비활성화합니다. 개발 또는 테스트 환경에서 새 기능을 사용해 보려면 기능 토글을 켤 수 있습니다.

이 페이지에는 사용 가능한 기능 토글 목록이 있습니다. 기능 토글을 켜는 방법을 알아보려면 [Grafana 설정하기 문서](../index.md#feature_toggles)를 참고하세요. Grafana Cloud Advanced 고객도 기능 토글을 사용할 수 있습니다. Grafana Cloud Advanced를 사용한다면 지원 티켓을 열고 활성화하려는 기능 토글과 스택을 지정할 수 있습니다.

실험적 기능 토글은 해당 기능의 문서에만 나열되어 있습니다.

기능 릴리스 단계에 대한 자세한 내용은 [Grafana Labs의 릴리스 수명 주기](https://grafana.com/docs/release-life-cycle/)와 [기능 토글 관리하기](#manage-feature-toggles)를 참고하세요.

## 정식 출시 기능 토글

대부분의 [정식 출시](https://grafana.com/docs/release-life-cycle/#general-availability) 기능은 기본적으로 활성화되어 있습니다. 설정에서 기능 플래그를 "false"로 설정하여 이러한 기능을 비활성화할 수 있습니다.

| 기능 토글 이름 | 설명 | 기본 활성화 |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ------------------ |
| `cloudWatchCrossAccountQuerying` | CloudWatch 데이터 소스에서 계정 간 쿼리를 활성화합니다 | 예 |
| `lokiQuerySplitting` | 큰 간격의 쿼리를 더 작은 시간 간격의 하위 쿼리로 분할합니다 | 예 |
| `renderAuthJWT` | 원격 캐시에 의존하는 대신 렌더링에 JWT 기반 인증을 사용합니다 | 예 |
| `awsDatasourcesTempCredentials` | Grafana Cloud 고객을 위해 AWS 플러그인에서 임시 보안 자격 증명을 지원합니다 | 예 |
| `awsAsyncQueryCaching` | Redshift와 Athena의 비동기 쿼리에 대한 캐싱을 활성화합니다. 데이터 소스에 캐싱과 비동기 쿼리 지원이 활성화되어 있어야 합니다 | 예 |
| `reportingHeaderSettings` | PDF 보고서 설정을 구성할 수 있게 합니다 | |
| `reportingFooterSettings` | PDF 보고서의 구성 가능한 바닥글 설정을 활성화합니다 | |
| `grafana.newPanelQueryErrorsUI` | 쿼리 오류와 알림을 위한 새 UI를 활성화합니다 | 예 |
| `useKubernetesShortURLsAPI` | 프런트엔드에서 짧은 URL 요청을 /api에서 /apis 엔드포인트로 라우팅합니다. kubernetesShortURLs에 의존합니다 | 예 |
| `cloudWatchBatchQueries` | CloudWatch 메트릭 쿼리를 별도의 배치로 실행합니다 | |
| `annotationPermissionUpdate` | 어노테이션 권한의 범위를 폴더와 대시보드로 지정하여 어노테이션 권한의 작동 방식을 변경합니다. | 예 |
| `dashboardNewLayouts` | 새 대시보드 레이아웃을 활성화합니다 | 예 |
| `grafana.mobileEditDeprecation` | 모바일/작은 화면 뷰포트에서 대시보드 편집 모드(수동 및 어시스턴트 기반)를 비활성화합니다 | 예 |
| `dashboardUndoRedo` | 동적 대시보드에서 실행 취소/다시 실행을 활성화합니다 | 예 |
| `alertingQueryOptimization` | 데이터 소스의 부하를 줄이기 위해 조건에 맞는 쿼리를 최적화합니다 | |
| `sqlExpressions` | 데이터 소스 결과에 대해 SQL 쿼리를 실행할 수 있는 SQL 표현식을 활성화합니다. | 예 |
| `grafana.filterablePanels` | 상태 타임라인, 상태 기록, 히스토그램 패널의 툴팁에서 그룹화된 레이블을 대화형으로 필터링할 수 있게 합니다 | 예 |
| `cloudWatchNewLabelParsing` | CloudWatch 레이블 구문 분석이 더 정확하도록 업데이트합니다 | 예 |
| `playlistsRBAC` | 재생 목록에 RBAC를 활성화합니다 | |
| `alertingListViewV2` | 새로운 경보 목록 보기 디자인을 활성화합니다 | 예 |
| `alertingNavigationV2` | 메뉴 그룹화를 개선한 새로운 Alerting 내비게이션 구조를 활성화합니다 | 예 |
| `pluginProxyPreserveTrailingSlash` | 플러그인 프록시의 끝에 있는 슬래시를 유지합니다. | |
| `azureMonitorPrometheusExemplars` | Prometheus exemplar를 제공할 수 있는 데이터 소스로 Azure Monitor를 설정할 수 있게 합니다 | 예 |
| `cloudWatchRoundUpEndTime` | 데이터 누락을 방지하기 위해 메트릭 쿼리의 종료 시간을 다음 분으로 올림합니다 | 예 |
| `useSessionStorageForRedirection` | 로그인 후 리디렉션을 처리하는 데 세션 스토리지를 사용합니다 | 예 |
| `azureMonitorDisableLogLimit` | true이면 Azure Monitor의 로그 제한을 비활성화합니다. 이 제한은 기본적으로 활성화되어 있습니다. | |
| `enableSCIM` | 사용자 및 그룹 관리를 위한 SCIM 지원을 활성화합니다 | 예 |
| `azureMonitorEnableUserAuth` | Azure Monitor 데이터 소스에만 사용자 인증을 활성화합니다 | 예 |
| `lokiLabelNamesQueryApi` | 기본적으로 `/series` 대신 Loki `/labels` API를 사용합니다 | 예 |
| `unifiedNavbars` | 통합 내비게이션 바를 활성화합니다 | |
| `grafanaAssistantInProfilesDrilldown` | Profiles Drilldown에서 Grafana Assistant와의 통합을 활성화합니다 | 예 |
| `alertingImportAlertmanagerAPI` | Alertmanager 설정을 가져오는 API를 활성화합니다 | |
| `otelLogsFormatting` | 표시되는 로그에 OTel 서식 템플릿을 적용합니다 | 예 |
| `alertingNotificationHistory` | 알림 기록 기능을 활성화합니다 | 예 |
| `newClickhouseConfigPageDesign` | Clickhouse 데이터 소스 설정 페이지의 새 디자인을 활성화합니다 | 예 |
| `azureResourcePickerUpdates` | 업데이트된 Azure Monitor 리소스 선택기를 활성화합니다 | 예 |
| `grafana.dashboardGlobalVariables` | dashboard.grafana.app을 통해 전역 및 폴더 범위 대시보드 변수를 활성화합니다 | 예 |
| `queryEditorNext` | 차세대 쿼리 편집기 경험을 활성화합니다 | 예 |
| `inlineLogDetailsNoScrolls` | 새 스크롤을 만들지 않는 인라인 버전의 로그 세부 정보를 활성화합니다 | 예 |
| `lokiAlignedQuerySplitting` | 쿼리 분할 청크를 UTC 자정에 맞춥니다 | 예 |
| `profilesHeatmap` | Pyroscope 프로파일의 히트맵 시각화 지원을 활성화합니다 | 예 |
| `datasources.useNewStackInfoToSettingsCache` | datasource.StackInfoToSettings에 새 캐시를 사용합니다. 백엔드 플래그입니다 | |
| `alerting.syncExternalAlertmanager` | 가져온 알림 설정을 Mimir 또는 Cortex Alertmanager 데이터 소스와 함께 자동으로 최신 상태로 유지합니다 | |
| `grafana.dashboardSettingsRedesign` | 대시보드 설정 페이지를 모달 창의 고급 설정으로 다시 디자인합니다 | 예 |
| `grafana.thresholdsInterpolation` | 패널 임계값에 대시보드 변수를 사용할 수 있게 합니다 | 예 |
| `grafana.dashboardAutoGridDefault` | 새 대시보드의 기본 레이아웃으로 자동 그리드를 사용합니다 | 예 |

## 공개 미리 보기 기능 토글

[공개 미리 보기](https://grafana.com/docs/release-life-cycle/#public-preview) 기능은 지원팀에서 지원하지만, 활성화, 설정, 일부 문제 해결로 지원이 제한될 수 있습니다.

| 기능 토글 이름 | 설명 |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| `panelTitleSearch` | 패널 제목을 사용하여 대시보드를 검색합니다 |
| `faroDatasourceSelector` | Frontend Observability의 Frontend Apps 섹션에서 데이터 소스 선택기를 활성화합니다 |
| `externalServiceAccounts` | 플러그인의 서비스 계정과 토큰을 자동으로 설정합니다 |
| `dashboard.notebooks` | 텍스트 셀, 코드 셀, 시각화 패널을 함께 사용하기 위한 대시보드 API 그룹의 리소스인 노트북을 활성화합니다 |
| `feedbackButton` | 대시보드 편집 사이드바의 피드백 버튼을 활성화합니다 |
| `pdfTables` | 보고 기능에서 테이블 데이터를 PDF로 생성할 수 있게 합니다 |
| `canvasPanelPanZoom` | 캔버스 패널에서 이동 및 확대/축소를 허용합니다 |
| `secretsManagementAppPlatformUI` | 비밀 관리 앱 플랫폼 UI를 활성화합니다 |
| `secretsKeeperUI` | 외부 비밀 저장소를 설정하기 위한 Secrets Keeper 관리 UI를 활성화합니다 |
| `grafana.secretsReferenceValueUI` | 보안 값을 만들 때 활성 keeper의 기존 비밀을 참조할 수 있게 합니다 |
| `dashboardTemplates` | 템플릿으로 새 대시보드를 시작하는 흐름을 활성화합니다 |
| `grafana.customDashboardTemplates` | Enterprise용 사용자 지정 대시보드 템플릿을 활성화합니다 |
| `alertRuleRestore` | 경보 규칙 복원 기능을 활성화합니다 |
| `alertingMigrationWizardUI` | 외부 소스의 경보 규칙과 알림 리소스를 Grafana Alerting으로 마이그레이션하는 마이그레이션 마법사 UI를 활성화합니다 |
| `azureMonitorLogsBuilderEditor` | Azure Monitor 데이터 소스의 로그 빌더 모드를 활성화합니다 |
| `datasources.azureMonitorBatchAPI` | Azure Monitor 데이터 소스의 Metrics Batch API를 활성화하여 단일 요청으로 최대 50개의 리소스를 쿼리할 수 있게 합니다 |
| `alertingListViewV2PreviewToggle` | 경보 목록 보기 v2 미리 보기 토글을 활성화합니다 |
| `grafana.newTextPanel` | 새 텍스트 패널을 활성화합니다 |
| `interactiveLearning` | 대화형 학습 앱을 활성화합니다 |
| `transformationsEmptyPlaceholder` | 변환이 비어 있는 상태에서 변환 빠른 시작 카드를 표시합니다 |
| `pyroscopeUTF8LabelNames` | Pyroscope 레이블 선택기에서 UTF-8 레이블 이름 지원을 활성화합니다 |
| `grafana.viewPanelPane` | 패널 보기 모드에서 새 토글과 옵션이 있는 사이드바 창을 활성화합니다 |
| `splashScreen` | 첫 세션에서 새 Grafana 기능을 소개하는 스플래시 화면 모달을 활성화합니다 |
| `table.refresh` | 열 머리글과 열 상호 작용을 개편한 새로운 테이블 경험을 활성화합니다 |
| `dataviz.tabularNums` | 시각화 범례 값에 고정 폭 숫자를 활성화합니다 |
| `grafana.dynamicTraceToLogs` | 트레이스 보기에서 링크할 때 로그가 있는지 확인합니다 |
| `grafana.dashboardsAutoHeightPanels` | 대시보드 패널의 자동 높이 기능을 활성화합니다 |

## 개발 기능 토글

다음 토글을 활성화하려면 먼저 Grafana의 [앱 모드](../index.md#app_mode)를 'development'로 명시적으로 설정해야 합니다. 이러한 기능은 실험적인 경우가 많습니다.

| 기능 토글 이름 | 설명 |
| -------------------------------------- | ----------------------------------------------------------------------------- |
| `grafanaAPIServerWithExperimentalAPIs` | 모든 데이터 소스를 포함한 실험적 API를 k8s API 서버에 등록합니다 |
