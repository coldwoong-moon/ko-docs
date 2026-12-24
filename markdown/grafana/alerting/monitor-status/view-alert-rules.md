<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/monitor-status/view-alert-rules/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 경보 규칙 보기

Alert rules 목록 뷰 페이지에는 기존의 모든 기록 규칙과 경보 규칙이 나열됩니다. 규칙은 폴더 -> 규칙 그룹 -> 규칙의 계층 구조로 구성됩니다.

Alert rules 페이지에 접근하려면 **Alerts & IRM** -> **Alerting** -> **Alert rules**를 클릭합니다.

그룹을 선택하여 펼치면 해당 그룹 안의 경보 규칙 목록을 볼 수 있습니다.

목록 뷰에는 많은 양의 경보를 간편하게 관리할 수 있는 여러 필터가 있습니다.

## 필터링하고 검색 저장하기

**Filter** 버튼을 클릭하여 필터 팝업을 엽니다. 팝업 메뉴에서 이름, 레이블, 폴더/네임스페이스, 평가 그룹, 데이터 소스, 수신 지점, 규칙 소스, 규칙 상태, 규칙 유형, 경보 규칙의 상태 점검으로 필터링할 수 있습니다. 검색할 때 필터를 적용하려면 필터 팝업 아래쪽의 **Apply**를 클릭합니다.

**Saved searches** 버튼을 클릭하여 이전에 저장한 검색 목록을 열거나, **+ Save current search**를 클릭하여 현재 검색을 저장된 검색 목록에 추가합니다. 저장된 검색의 이름을 바꾸거나 기본 검색으로 설정할 수도 있습니다. 저장된 검색을 기본 검색으로 설정하면 Alert rules 페이지가 해당 검색이 적용된 상태로 열립니다.

[그림: 경보 규칙 필터 옵션](https://grafana.com/media/docs/alerting/alerting-saved-searches.png)

### 검색 구문

검색 입력은 구조화된 `key:value` 구문을 받습니다. 콜론 왼쪽의 키는 필터 유형이고 오른쪽의 값은 일치시킬 대상입니다. 공백이 포함된 값은 따옴표로 묶습니다. 예: `rule:"High CPU usage"`.

다음 필터 유형이 지원됩니다.

- `datasource`
- `namespace`
- `label`
- `group`
- `rule`
- `state`
- `type`
- `health`

예를 들면 다음과 같습니다.

- `label:severity`는 `severity` 레이블로 규칙을 필터링합니다.
- `health:error`는 상태 점검이 오류 상태인 규칙을 필터링합니다.
- `rule:"High CPU usage"`는 이름으로 규칙을 필터링합니다.

단일 검색에서 여러 필터를 결합할 수 있습니다. `key:` 접두사 없이 입력한 텍스트는 이름으로 경보 규칙을 필터링하는 쿼리로 처리됩니다.

#### 정규 표현식으로 레이블 일치시키기

`label` 필터는 Prometheus 방식의 매처를 받으므로 정확한 문자열 대신 정규 표현식으로 레이블 값을 일치시킬 수 있습니다. 다른 필터 유형은 정규 표현식을 지원하지 않습니다.

레이블 매처는 `label:<KEY><OPERATOR><VALUE>` 형식을 사용합니다. 다음 연산자가 지원됩니다.

- `=`: 레이블 값이 지정한 값과 정확히 같은 규칙과 일치합니다.
- `!=`: 레이블 값이 지정한 값과 같지 않은 규칙과 일치합니다.
- `=~`: 레이블 값이 정규 표현식과 일치하는 규칙과 일치합니다.
- `!~`: 레이블 값이 정규 표현식과 일치하지 않는 규칙과 일치합니다.

예를 들면 다음과 같습니다.

- `label:severity=~crit.*`는 `severity` 레이블이 정규 표현식과 일치하는 규칙(예: `critical` 또는 `crit-high`)과 일치합니다.
- `label:team!~fe.*`는 `team` 레이블이 `fe`로 시작하지 않는 규칙과 일치합니다.

키나 값에 공백이나 특수 문자가 포함된 경우 매처를 따옴표로 묶습니다. 예: `label:"team=~fe.*devs"`.

정규 표현식은 [RE2 구문](https://github.com/google/re2/wiki/Syntax)을 사용하며 양 끝이 완전히 고정되므로 패턴이 레이블 값 전체와 일치해야 합니다. 값의 일부와 일치시키려면 `.*`나 `.+`를 사용하세요. 예: `label:severity=~.*crit.*`. 일치 여부는 기본적으로 대소문자를 구분합니다. 대소문자를 구분하지 않고 일치시키려면 `(?i)` 인라인 플래그를 추가하세요. 예: `label:severity=~(?i)critical`.

레이블 매처는 경보 규칙의 레이블과 해당 경보 인스턴스의 레이블 모두에 적용되므로, 두 레이블 집합 중 하나라도 매처를 충족하면 규칙이 일치합니다. 값이 Go 템플릿으로 설정되는 레이블의 경우 매처는 템플릿 표현식이 아니라 렌더링된 정적 값에 대해 실행되므로 템플릿 쿼리를 사용하여 일치 항목을 찾을 수 없습니다.

검색 입력과 **Filter** 팝업은 동기화되므로 한쪽에서 변경한 내용이 다른 쪽에도 반영됩니다.

## 경보 규칙 목록 뷰 변경하기

**View as** 옵션을 사용하여 규칙 목록이 표시되는 방식을 변경할 수도 있습니다.

- **Grouped**: 폴더/네임스페이스, 평가 그룹, 개별 규칙의 순서로 계층 구조로 그룹화된 규칙을 표시합니다. 기본 뷰입니다.

- **List**: 모든 규칙을 페이지로 나누지 않은 평면 목록으로 표시합니다.

[그림: Grafana 경보에서 경보 규칙 상태와 경보 규칙 상태 점검 보기](https://grafana.com/media/docs/alerting/view-alert-rule-list-with-actions-2.png)

규칙 상태와 경보 인스턴스 상태가 표시되는 방식에 대한 자세한 내용은 [경보 상태 보기](view-alert-state.md)를 참고하세요.

## 경보 규칙 버전 보기, 비교하기, 복원하기

경보 규칙의 이전 버전을 보거나 비교하거나 복원하려면 다음 단계를 완료하세요.

1. **Alerts & IRM** -> **Alerting** -> **Alert rules**로 이동합니다.
1. 경보 규칙을 선택하고 **View**를 클릭합니다.
1. **Versions** 탭을 클릭합니다.  
    페이지에 이전 규칙 버전 목록이 표시됩니다.

경보 규칙의 Versions 페이지에서 이전 규칙 버전을 보고 비교하고 복원할 수 있습니다.

[그림: 이전 경보 규칙을 비교하고 복원하기 위해 경보 규칙 기록을 봅니다.](https://grafana.com/media/docs/alerting/screenshot-grafana-alerting-version-history-v3.png)

!!! note

    - 경보 규칙은 버전이 순차적으로 증가함을 보장하지 않습니다.

    - Grafana OSS와 Enterprise에서는 [`rule_version_record_limit` 옵션](../../setup-grafana/configure-grafana/index.md#rule_version_record_limit)을 사용하여 경보 규칙 버전 수를 제한할 수 있습니다. Grafana Cloud에서 무료 사용자는 경보 규칙 버전을 최대 10개까지, 유료 사용자는 최대 100개까지 저장할 수 있습니다.

## 폴더 안의 경보 규칙 평가를 일괄 일시 중지하거나 재개하기

관리자 사용자는 폴더 안의 모든 경보 규칙 평가를 일시 중지하거나 재개할 수 있습니다. 폴더의 모든 경보 규칙 평가를 일시 중지하거나 재개하려면 메뉴 아이콘을 클릭하고 **Pause all rule evaluation** 또는 **Resume all rule evaluation**을 선택합니다.

## 폴더 안의 모든 경보 규칙 일괄 삭제하기

관리자 사용자는 폴더 안의 모든 경보 규칙을 삭제할 수 있습니다. 폴더의 모든 경보 규칙을 삭제하려면 메뉴 아이콘을 클릭하고 **Delete**를 선택합니다. 그런 다음 필드에 "Delete"를 입력하고 **Delete**를 클릭하여 일괄 삭제를 확인합니다.

## 삭제된 경보 규칙을 영구 삭제하거나 복원하기

Admin 역할이 있는 사용자만 삭제된 Grafana 관리형 경보 규칙을 복원할 수 있습니다. 경보 규칙은 이전과 다른 새 UID로 복원됩니다.

1. **Alerts & IRM** -> **Alerting** -> **Alert rules**로 이동한 다음 **Recently deleted** 탭을 클릭합니다.
1. **Restore** 버튼을 클릭하여 경보 규칙을 복원하거나 **Delete permanently**를 클릭하여 경보 규칙을 삭제합니다.

!!! note

    삭제된 경보 규칙은 30일 동안 저장됩니다. Grafana Enterprise와 OSS 사용자는 Grafana 설정 파일의 `[unified_alerting].deleted_rule_retention` 필드에서 규칙이 저장되는 기간을 조정할 수 있습니다. Grafana 설정 파일을 수정하는 방법의 예는 [이 문서의 예제](../set-up/configure-alert-state-history/index.md#configuring-grafana)를 참고하세요.
