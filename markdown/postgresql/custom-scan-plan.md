<!-- 원문: https://www.postgresql.org/docs/19/custom-scan-plan.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 60.2. 사용자 정의 스캔 플랜 만들기 {#CUSTOM-SCAN-PLAN}

완성된 플랜 트리에서 사용자 정의 스캔은 다음 구조체를 사용하여 표현됩니다.

```text
typedef struct CustomScan
{
    Scan      scan;
    uint32    flags;
    List     *custom_plans;
    List     *custom_exprs;
    List     *custom_private;
    List     *custom_scan_tlist;
    Bitmapset *custom_relids;
    const CustomScanMethods *methods;
} CustomScan;
```

`scan`은 다른 스캔과 마찬가지로 추정 비용, 대상 목록, 조건 등을 포함하여 초기화해야 합니다. `flags`는 `CustomPath`에서와 같은 의미를 가진 비트 마스크입니다. `custom_plans`는 자식 `Plan` 노드를 저장하는 데 사용할 수 있습니다. `custom_exprs`는 `setrefs.c`와 `subselect.c`가 수정해야 하는 표현식 트리를 저장하는 데 사용해야 하고, `custom_private`는 사용자 정의 스캔 제공자 자신만 사용하는 다른 비공개 데이터를 저장하는 데 사용해야 합니다. `custom_scan_tlist`는 기본 릴레이션을 스캔할 때 NIL일 수 있으며, 이는 사용자 정의 스캔이 기본 릴레이션의 행 타입과 일치하는 스캔 튜플을 반환함을 나타냅니다. 그렇지 않으면 실제 스캔 튜플을 설명하는 대상 목록입니다. 조인의 경우에는 `custom_scan_tlist`를 반드시 제공해야 하며, 사용자 정의 스캔 제공자가 Var가 아닌 표현식을 계산할 수 있으면 스캔의 경우에도 제공할 수 있습니다. `custom_relids`는 코어 코드가 이 스캔 노드가 처리하는 릴레이션(범위 테이블 인덱스)의 집합으로 설정합니다. 이 스캔이 조인을 대체하는 경우를 제외하면 멤버가 하나뿐입니다. `methods`는 필요한 사용자 정의 스캔 메서드를 구현하는 (보통 정적으로 할당된) 객체를 가리켜야 하며, 이 메서드들은 아래에서 더 자세히 설명합니다.

`CustomScan`이 단일 릴레이션을 스캔할 때 `scan.scanrelid`는 스캔할 테이블의 범위 테이블 인덱스여야 합니다. 조인을 대체할 때 `scan.scanrelid`는 0이어야 합니다.

플랜 트리는 `copyObject`를 사용하여 복제할 수 있어야 하므로, "custom" 필드 안에 저장된 모든 데이터는 그 함수가 처리할 수 있는 노드로 구성되어야 합니다. 또한 사용자 정의 스캔 제공자는 `CustomPath`나 `CustomScanState`에서 가능한 것과 달리, 구조체 자체 대신 `CustomScan`을 내장하는 더 큰 구조체를 사용할 수 없습니다.

## 60.2.1. 사용자 정의 스캔 플랜 콜백 {#CUSTOM-SCAN-PLAN-CALLBACKS}

```text
Node *(*CreateCustomScanState) (CustomScan *cscan);
```

이 `CustomScan`에 대한 `CustomScanState`를 할당합니다. 많은 제공자가 이 구조체를 더 큰 구조체의 첫 번째 필드로 내장하고자 하므로, 실제 할당은 일반 `CustomScanState`에 필요한 것보다 큰 경우가 많습니다. 반환되는 값에는 노드 태그와 `methods`가 적절히 설정되어 있어야 하지만, 다른 필드는 이 단계에서 0으로 남겨 두어야 합니다. `ExecInitCustomScan`이 기본 초기화를 수행한 뒤 `BeginCustomScan` 콜백이 호출되어 사용자 정의 스캔 제공자가 그 밖에 필요한 일을 할 기회를 얻습니다.
